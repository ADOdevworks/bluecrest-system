'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import CoordinatorShell, { useCoordinator } from '@/components/CoordinatorShell';
import { Icon } from '@/components/ui/Icon';
import { Panel, PanelHeader, btn, cx } from '@/components/ui/primitives';
import { DESK_EMAIL, DESK_METADATA, DESK_ORDER } from '@/lib/clearance-ledger';
import { api, type StaffMember } from '@/lib/data';
import { cohortStats } from '@/lib/cohort-stats';
import { day } from '@/lib/format';

function Big({ n, label }: { n: string; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-line px-7 sm:border-l">
      <div className="tabular font-display text-[28px] font-semibold tracking-[-0.02em] text-ink">{n}</div>
      <div className="text-sm text-ink-muted">{label}</div>
    </div>
  );
}

export default function CoordinatorOverview() {
  const { session, students, error, reload } = useCoordinator();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  useEffect(() => {
    if (session) api.staff().then(setStaff).catch(() => {});
  }, [session]);

  const st = useMemo(() => (students ? cohortStats(students) : null), [students]);
  const classOf = students?.[0]?.classOf || 'Class of 2025';
  const opened = students?.reduce((a, s) => (s.openedAt < a ? s.openedAt : a), students[0]?.openedAt || '');

  const exportReport = () => {
    if (!st) return;
    const lines = [
      ['Office', 'Cleared', 'On hold', 'Waiting', 'Median days'],
      ...st.offices.map((o) => [DESK_METADATA[o.desk].name, o.cleared, o.hold, o.waiting, o.medianDays]),
      [],
      ['Fully cleared', st.fully, 'of', st.total],
    ];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' }));
    a.download = `clearance-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const officersAt = (d: string) => staff.filter((s) => s.role === 'officer' && s.desk === d).length;
  const busiest = st ? [...st.offices].sort((a, b) => b.waiting + b.hold - (a.waiting + a.hold))[0] : null;
  const maxWeek = st ? Math.max(10, ...st.weeks) : 10;
  const scale = 150 / maxWeek;
  const pct = (n: number) => (st && st.total ? `${(n / st.total) * 100}%` : '0%');

  return (
    <CoordinatorShell
      name={session?.name}
      ready={!!students}
      error={error}
      onRetry={reload}
      title={`${classOf} clearance`}
      subtitle={opened ? `Opened ${day(opened)}. Figures update live.` : undefined}
      actions={
        <button onClick={exportReport} className={cx(btn.base, btn.sm, btn.secondary)}>
          <Icon name="download" size={18} />
          Report
        </button>
      }
    >
      {st && (
        <>
          <Panel className="flex flex-wrap gap-y-4 py-[22px]">
            <div className="flex flex-[1_1_320px] flex-col gap-2 px-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-[17px] font-semibold text-ink">Fully cleared</h2>
                <span className="tabular text-sm text-ink-muted">
                  {st.fully} of {st.total.toLocaleString('en-GB')}
                </span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-[#EEF1F5]">
                <div className="h-full rounded-full bg-cleared" style={{ width: pct(st.fully) }} />
              </div>
              <div className="text-sm text-ink-muted">{st.total ? ((st.fully / st.total) * 100).toFixed(1) : 0}% of the cohort.</div>
            </div>
            <Big n={String(st.withHold)} label="Students with a hold" />
            <Big n={`${st.slowest.medianDays} days`} label={`Slowest office: ${DESK_METADATA[st.slowest.desk].name}`} />
            <Big n={String(st.weeks[5])} label="Cleared this week" />
          </Panel>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Panel>
              <PanelHeader title="Where students are by office">
                <div className="flex flex-wrap gap-3.5 text-[13px]">
                  {[
                    ['bg-cleared', 'Cleared'],
                    ['bg-[#E0892F]', 'On hold'],
                    ['bg-[#C3CCDD]', 'Waiting'],
                  ].map(([c, l]) => (
                    <span key={l} className="flex items-center gap-1.5">
                      <span className={cx('h-2.5 w-2.5 rounded-sm', c)} />
                      {l}
                    </span>
                  ))}
                </div>
              </PanelHeader>
              <div className="flex flex-col gap-4 p-5 sm:p-[22px]">
                {st.offices.map((o) => (
                  <div key={o.desk} className="grid grid-cols-[minmax(0,1fr)_80px] items-center gap-x-3.5 gap-y-1 sm:grid-cols-[140px_minmax(0,1fr)_92px]">
                    <div className="text-sm font-semibold text-ink">{DESK_METADATA[o.desk].name}</div>
                    <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                      <div className="flex h-3.5 gap-0.5" role="img" aria-label={`${o.cleared} cleared, ${o.hold} on hold, ${o.waiting} waiting`}>
                        <span className="rounded-l bg-cleared" style={{ width: pct(o.cleared) }} />
                        <span className="bg-[#E0892F]" style={{ width: pct(o.hold) }} />
                        <span className="rounded-r bg-[#C3CCDD]" style={{ width: pct(o.waiting) }} />
                      </div>
                      <div className="tabular pt-1 text-[13px] text-ink-muted">
                        {o.cleared} cleared, {o.hold} on hold, {o.waiting} waiting
                      </div>
                    </div>
                    <div className={cx('tabular col-start-2 row-start-1 text-right text-sm sm:col-start-auto sm:row-start-auto', o.medianDays > 5 && 'font-bold text-danger')}>
                      {o.medianDays} days
                      <div className="text-[13px] font-normal text-ink-muted">median</div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Students fully cleared per week" />
              <div className="p-5 sm:p-[22px]">
                <svg viewBox="0 0 520 220" className="w-full" role="img" aria-label={`Students fully cleared per week, oldest first: ${st.weeks.join(', ')}`}>
                  {[0, 0.5, 1].map((f) => {
                    const v = Math.round(maxWeek * f);
                    const y = 190 - v * scale;
                    return (
                      <g key={f}>
                        <line x1="40" x2="510" y1={y} y2={y} stroke="#EEF1F5" />
                        <text x="32" y={y + 4} fontSize="11" fill="#5A6478" textAnchor="end">
                          {v}
                        </text>
                      </g>
                    );
                  })}
                  {st.weeks.map((v, i) => (
                    <g key={i}>
                      <rect x={58 + i * 76} y={190 - v * scale} width="44" height={Math.max(v * scale, 0.5)} rx="4" fill={i === 5 ? '#7FD3B3' : '#0E9F6E'} />
                      <text x={80 + i * 76} y={184 - v * scale} fontSize="12" fontWeight="600" fill="#0F1B3D" textAnchor="middle">
                        {v}
                      </text>
                      <text x={80 + i * 76} y="208" fontSize="11" fill="#5A6478" textAnchor="middle">
                        {i === 5 ? 'This wk' : `${5 - i} wk ago`}
                      </text>
                    </g>
                  ))}
                </svg>
                <p className="pt-1.5 text-[13px] text-ink-muted">This week is still in progress.</p>
              </div>
            </Panel>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Panel>
              <PanelHeader title="Waiting longest">
                <Link href="/dashboard/coordinator/students?status=hold" className="text-sm font-semibold text-navy">
                  All {st.withHold} with a hold
                </Link>
              </PanelHeader>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left">
                  <thead className="text-[13px] font-semibold text-ink-muted">
                    <tr>
                      <th className="px-[22px] py-2.5">Student</th>
                      <th className="px-3 py-2.5">Stuck at</th>
                      <th className="px-3 py-2.5 text-right">Days</th>
                      <th className="px-[22px] py-2.5" />
                    </tr>
                  </thead>
                  <tbody>
                    {st.waitingLongest.map(({ s, desk, days, hold }) => (
                      <tr key={s.id} className="border-t border-line-soft">
                        <td className="px-[22px] py-3 font-semibold text-ink">{s.fullName}</td>
                        <td className="px-3 py-3 text-sm">
                          {DESK_METADATA[desk].name}
                          {hold ? ', on hold' : ''}
                        </td>
                        <td className={cx('tabular px-3 py-3 text-right', days >= 7 ? 'font-bold text-danger' : days >= 5 && 'font-semibold text-hold-ink')}>{days}</td>
                        <td className="px-[22px] py-3 text-right">
                          <a
                            href={`mailto:${DESK_EMAIL[desk]}?subject=${encodeURIComponent(`Clearance: ${s.fullName} (${s.indexNumber})`)}&body=${encodeURIComponent(`${s.fullName} has been waiting ${days} days on ${DESK_METADATA[desk].name}. Could you review them today?`)}`}
                            className={cx(btn.base, btn.sm, btn.secondary)}
                          >
                            Nudge office
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Needs your attention" />
              <div className="flex flex-col gap-3.5 p-5 text-sm sm:p-[22px]">
                {busiest && busiest.waiting + busiest.hold > 0 && (
                  <div className="flex items-start gap-3">
                    <Icon name="hold" size={20} className="text-danger" />
                    <div>
                      <strong className="text-ink">
                        {DESK_METADATA[busiest.desk].name} has {busiest.waiting + busiest.hold} students not cleared
                      </strong>
                      <div className="text-ink-muted">
                        {officersAt(busiest.desk) <= 1 ? `Only ${officersAt(busiest.desk) || 'no'} officer${officersAt(busiest.desk) === 1 ? ' is' : 's are'} set up there. Add another officer?` : `${officersAt(busiest.desk)} officers are set up there.`}
                      </div>
                      <Link href="/dashboard/coordinator/setup" className="font-semibold text-navy">
                        Manage officers
                      </Link>
                    </div>
                  </div>
                )}
                {DESK_ORDER.filter((d) => officersAt(d) === 0 && staff.length > 0).map((d) => (
                  <div key={d} className="flex items-start gap-3">
                    <Icon name="users" size={20} className="text-hold-ink" />
                    <div>
                      <strong className="text-ink">{DESK_METADATA[d].name} has no officer</strong>
                      <div className="text-ink-muted">Nobody can clear students there yet.</div>
                    </div>
                  </div>
                ))}
                {st.withHold === 0 && <p className="text-ink-muted">Nothing needs you right now.</p>}
              </div>
            </Panel>
          </div>
        </>
      )}
    </CoordinatorShell>
  );
}
