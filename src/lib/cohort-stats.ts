import { DESK_ORDER, calculateClearanceProgress, clearedOn, waitingDays, type ClearanceDeskKey, type StudentProfile } from './clearance-ledger';

const DAY = 86400000;

function median(xs: number[]) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export interface OfficeStat {
  desk: ClearanceDeskKey;
  cleared: number;
  hold: number;
  waiting: number;
  medianDays: number;
}

/** Everything the coordinator overview shows, computed from the live cohort. */
export function cohortStats(students: StudentProfile[], now = Date.now()) {
  const total = students.length;
  const fully = students.filter((s) => calculateClearanceProgress(s).isFullyCleared);
  const withHold = students.filter((s) => DESK_ORDER.some((d) => s.clearanceStatus[d].status === 'rejected'));

  const offices: OfficeStat[] = DESK_ORDER.map((desk) => {
    const recs = students.map((s) => ({ s, r: s.clearanceStatus[desk] }));
    // Days from clearance opening to the office's stamp, or days waiting so far.
    const days = recs.map(({ s, r }) =>
      r.status === 'approved' && r.clearedAt ? Math.max(0, (new Date(r.clearedAt).getTime() - new Date(s.openedAt).getTime()) / DAY) : waitingDays(s, desk)
    );
    return {
      desk,
      cleared: recs.filter(({ r }) => r.status === 'approved').length,
      hold: recs.filter(({ r }) => r.status === 'rejected').length,
      waiting: recs.filter(({ r }) => r.status === 'pending').length,
      medianDays: Math.round(median(days) * 10) / 10,
    };
  });
  const slowest = [...offices].sort((a, b) => b.medianDays - a.medianDays)[0];

  // Fully cleared per week, last six weeks, oldest first.
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const end = now - (5 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    return fully.filter((s) => {
      const t = new Date(clearedOn(s) || 0).getTime();
      return t > start && t <= end;
    }).length;
  });

  const longest = students
    .flatMap((s) => DESK_ORDER.filter((d) => s.clearanceStatus[d].status !== 'approved').map((d) => ({ s, desk: d, days: waitingDays(s, d), hold: s.clearanceStatus[d].status === 'rejected' })))
    .sort((a, b) => b.days - a.days);
  const seen = new Set<string>();
  const waitingLongest = longest.filter((x) => (seen.has(x.s.id) ? false : (seen.add(x.s.id), true))).slice(0, 5);

  return { total, fully: fully.length, withHold: withHold.length, offices, slowest, weeks, waitingLongest };
}
