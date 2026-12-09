// ExitFlow clearance ledger (v8)
// BlueCrest University College Ghana. Browser-only demo store backed by localStorage,
// synced across tabs with BroadcastChannel.

export type ClearanceDeskKey = 'finance' | 'registry' | 'affairs' | 'library' | 'alumni';

/** Every office that must clear a student, in the order students see them. */
export const DESK_ORDER: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'library', 'alumni'];

/** Short office names for stamps and compact layouts. */
export const DESK_SHORT: Record<ClearanceDeskKey, string> = {
  finance: 'Finance',
  registry: 'Registry',
  affairs: 'Student Affairs',
  library: 'Library',
  alumni: 'Alumni',
};

// Office emails, rooms and officer names are placeholders until BlueCrest confirms them.
export const DESK_EMAIL: Record<ClearanceDeskKey, string> = {
  finance: 'finance@bluecrest.edu.gh',
  registry: 'registry@bluecrest.edu.gh',
  affairs: 'studentaffairs@bluecrest.edu.gh',
  library: 'library@bluecrest.edu.gh',
  alumni: 'careers@bluecrest.edu.gh',
};

export const DESK_LOCATION: Record<ClearanceDeskKey, string> = {
  finance: 'Accounts office, Main Block',
  registry: 'Registry, Admin Block',
  affairs: 'Student Affairs front desk',
  library: 'Ground floor, Main Block',
  alumni: 'Careers office, Admin Block',
};

export const DESK_METADATA: Record<ClearanceDeskKey, { name: string; officerName: string; officerTitle: string }> = {
  finance: { name: 'Finance & Accounts', officerName: 'Mrs. Linda Mensah', officerTitle: 'Bursar' },
  registry: { name: 'Academic Registry', officerName: 'Mr. Michael Godson', officerTitle: 'Head of Registry' },
  affairs: { name: 'Student Affairs', officerName: 'Dr. Samuel Quaye', officerTitle: 'Dean of Students' },
  library: { name: 'Library', officerName: 'Mrs. Abena Asante', officerTitle: 'Head Librarian' },
  alumni: { name: 'Alumni Relations & Careers', officerName: 'Prof. Kwame Boateng', officerTitle: 'Director of Alumni Relations' },
};

export interface HoldItem {
  label: string;
  ref?: string;
  detail?: string;
  due?: string;
  feeGhs?: number;
}

export interface ClearanceMessage {
  from: 'office' | 'student';
  name: string;
  text: string;
  at: string;
}

export type SubmissionKind = 'paid' | 'returned' | 'lost' | 'other';

export interface Submission {
  kind: SubmissionKind;
  fileName?: string;
  fileSize?: number;
  message?: string;
  at: string;
}

export interface ClearanceRecord {
  status: 'pending' | 'approved' | 'rejected';
  clearedBy?: string;
  clearedAt?: string;
  remarks?: string;
  heldAt?: string;
  items?: HoldItem[];
  submission?: Submission;
  messages?: ClearanceMessage[];
}

export interface StudentProfile {
  id: string;
  indexNumber: string;
  fullName: string;
  institutionalEmail: string;
  phone?: string;
  programme: string;
  academicStanding: string;
  gpa: number;
  classOf: string;
  openedAt: string;
  clearanceStatus: Record<ClearanceDeskKey, ClearanceRecord>;
  /** Set once all five offices have cleared the student. */
  certificateCode?: string;
  certificateIssuedAt?: string;
}

/* ------------------------------------------------------------------ */
/* Demo cohort. Dates are relative to the moment the demo data is made. */
/* ------------------------------------------------------------------ */

function ago(days: number, hour = 10, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function officerLabel(desk: ClearanceDeskKey) {
  const m = DESK_METADATA[desk];
  return `${m.officerName} (${m.officerTitle})`;
}

function plainName(name: string) {
  return name.replace(/^(Mrs|Mr|Ms|Dr|Prof)\.?\s+/, '');
}

const CLEARED_NOTE: Record<ClearanceDeskKey, string> = {
  finance: 'Fees settled in full.',
  registry: 'All credits confirmed.',
  affairs: 'No disciplinary record.',
  library: 'No books on loan.',
  alumni: 'Portfolio published and checked.',
};

const HOLD_TEMPLATE: Record<ClearanceDeskKey, { remarks: string; items: HoldItem[] }> = {
  finance: {
    remarks: 'Semester 2 balance of GHS 450.00 is unpaid. Pay at Accounts or by MoMo and send the receipt.',
    items: [{ label: 'Semester 2 tuition balance', ref: 'INV-2025-0412', detail: 'Level 400', feeGhs: 450 }],
  },
  registry: {
    remarks: 'One course result is missing from your transcript. Bring your result slip for CSC 402 to the Registry.',
    items: [{ label: 'CSC 402 result missing', ref: 'CSC 402', detail: 'Semester 1, Level 400' }],
  },
  affairs: {
    remarks: 'Your hostel key has not been returned. Return it at the Student Affairs front desk.',
    items: [{ label: 'Hostel key, Block B room 14', ref: 'KEY-B14' }],
  },
  library: {
    remarks: 'One book is 6 days overdue. Return it or pay the GHS 12.00 late fee.',
    items: [{ label: 'Fundamentals of Database Systems', ref: 'BCL-004812', detail: 'Elmasri & Navathe, 7th ed.', due: ago(6), feeGhs: 12 }],
  },
  alumni: {
    remarks: 'Your graduate portfolio is not published yet. Add at least one project and publish it.',
    items: [{ label: 'Graduate portfolio not published' }],
  },
};

type Code = 'C' | 'P' | 'H' | 'R';

function rec(desk: ClearanceDeskKey, code: Code, day: number): ClearanceRecord {
  if (code === 'C') {
    return { status: 'approved', clearedBy: officerLabel(desk), clearedAt: ago(day, 9 + (day % 6), 5 * day), remarks: CLEARED_NOTE[desk] };
  }
  if (code === 'P') return { status: 'pending', remarks: `Waiting for ${DESK_METADATA[desk].name} to review.` };
  const t = HOLD_TEMPLATE[desk];
  const officer = plainName(DESK_METADATA[desk].officerName);
  const r: ClearanceRecord = {
    status: 'rejected',
    clearedBy: officerLabel(desk),
    heldAt: ago(day, 10, 17),
    remarks: t.remarks,
    items: t.items.map((i) => ({ ...i })),
    messages: [{ from: 'office', name: officer, text: t.remarks, at: ago(day, 10, 17) }],
  };
  if (code === 'R') {
    r.submission = { kind: 'paid', fileName: 'momo-receipt.jpg', fileSize: 284000, message: 'Paid the fee by MoMo this morning. Please clear me.', at: ago(0, 9, 48) };
    r.messages!.push({ from: 'student', name: 'Student', text: r.submission.message!, at: r.submission.at });
  }
  return r;
}

function make(
  n: number,
  fullName: string,
  indexNumber: string,
  programme: string,
  codes: string,
  extra: Partial<StudentProfile> = {}
): StudentProfile {
  const email = fullName.toLowerCase().replace(/[^a-z ]/g, '').split(' ').filter(Boolean);
  const status = {} as Record<ClearanceDeskKey, ClearanceRecord>;
  DESK_ORDER.forEach((k, i) => {
    status[k] = rec(k, codes[i] as Code, 14 - i * 2 - (n % 3));
  });
  return {
    id: `bcuc-cand-${String(n).padStart(3, '0')}`,
    indexNumber,
    fullName,
    institutionalEmail: `${email[0]}.${email[1]}@bluecrest.edu.gh`,
    phone: '024 000 4417',
    programme,
    academicStanding: 'Second Class Upper',
    gpa: 3.4,
    classOf: 'Class of 2025',
    openedAt: ago(16, 8, 0),
    clearanceStatus: status,
    ...extra,
  };
}

function buildDefaults(): StudentProfile[] {
  const derrick = make(1, 'Ayornu Derrick Otu', '300622032480', 'BSc Information Technology', 'CCCHC', {
    institutionalEmail: 'ayornu.derrick@bluecrest.edu.gh',
    academicStanding: 'First Class Honours',
    gpa: 3.88,
  });
  derrick.clearanceStatus.library.messages!.push({
    from: 'student',
    name: 'Ayornu Derrick Otu',
    text: 'I lent it to a friend. I am getting it back, or I will pay the fee tomorrow.',
    at: ago(5, 16, 2),
  });
  return [
    derrick,
    make(2, 'Beatrice Naa Korkoi Abbey', '400622019451', 'BSc Information Technology', 'CPCPP', { academicStanding: 'First Class Honours', gpa: 3.75 }),
    make(3, 'Emmanuel Kwesi Boateng', '300622041289', 'BBA Accounting', 'PPCCP', { gpa: 3.62 }),
    make(4, 'Efua Mensah-Bonsu', '300622031177', 'BSc Computer Science', 'CCCPC'),
    make(5, 'Kofi Agyeman', '300622030942', 'BBA Accounting', 'CCCPP'),
    make(6, 'Nana Akua Owusu', '300622032015', 'BSc Information Technology', 'CCPHC'),
    make(7, 'Yaw Darko', '300622031560', 'Diploma in Fashion Design', 'CCCRC'),
    make(8, 'Abigail Tetteh', '300622030311', 'BSc Computer Science', 'CCCCC', { academicStanding: 'First Class Honours', gpa: 3.81 }),
    make(9, 'Selorm Kpodo', '300622031888', 'BA Communication Studies', 'CPCPC'),
    make(10, 'Ruth Amankwah', '300622032239', 'BBA Marketing', 'HCCHP'),
    make(11, 'Ibrahim Sulemana', '300622030777', 'BSc Information Technology', 'CCCPC'),
    make(12, 'Gifty Asamoah', '300622031402', 'BSc Computer Science', 'PPPPP'),
  ];
}

export const DEFAULT_CANDIDATES: StudentProfile[] = buildDefaults();

const MASTER_KEY = 'bcuc_exitflow_master_v8';
const ACTIVE_KEY = 'bcuc_exitflow_active_v8';
const STAFF_DESK_KEY = 'bcuc_exitflow_active_staff_desk';
const CHECKS_KEY = 'bcuc_exitflow_checks_v8';
const READ_KEY = 'bcuc_exitflow_read_v8';
const SYNC_CHANNEL_NAME = 'bcuc_exitflow_sync';

const isBrowser = () => typeof window !== 'undefined';

export function sanitizeCandidate(raw: any): StudentProfile {
  const fallback = (): ClearanceRecord => ({ status: 'pending', remarks: 'Waiting for the office to review.' });
  const s = raw && typeof raw.clearanceStatus === 'object' ? raw.clearanceStatus : {};
  const status = {} as Record<ClearanceDeskKey, ClearanceRecord>;
  DESK_ORDER.forEach((k) => {
    status[k] = s[k]?.status ? s[k] : fallback();
  });
  return {
    id: String(raw?.id || `bcuc-cand-${Date.now()}`),
    indexNumber: String(raw?.indexNumber || ''),
    fullName: String(raw?.fullName || 'Unnamed student'),
    institutionalEmail: String(raw?.institutionalEmail || ''),
    phone: raw?.phone ? String(raw.phone) : undefined,
    programme: String(raw?.programme || ''),
    academicStanding: String(raw?.academicStanding || ''),
    gpa: typeof raw?.gpa === 'number' && !isNaN(raw.gpa) ? raw.gpa : 0,
    classOf: String(raw?.classOf || 'Class of 2025'),
    openedAt: String(raw?.openedAt || new Date().toISOString()),
    clearanceStatus: status,
  };
}

export function getStoredCandidates(): StudentProfile[] {
  if (!isBrowser()) return DEFAULT_CANDIDATES;
  try {
    const raw = localStorage.getItem(MASTER_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
      return DEFAULT_CANDIDATES;
    }
    return parsed.map(sanitizeCandidate);
  } catch {
    localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
    return DEFAULT_CANDIDATES;
  }
}

export function saveStoredCandidates(candidates: StudentProfile[]): void {
  if (!isBrowser()) return;
  localStorage.setItem(MASTER_KEY, JSON.stringify((candidates || []).map(sanitizeCandidate)));
  dispatchLedgerSync();
}

export function getCandidate(idOrIndex: string): StudentProfile | undefined {
  return getStoredCandidates().find((c) => c.id === idOrIndex || c.indexNumber === idOrIndex);
}

export function getActiveCandidate(): StudentProfile {
  const list = getStoredCandidates();
  if (!isBrowser()) return list[0];
  const activeId = localStorage.getItem(ACTIVE_KEY);
  const found = activeId ? list.find((c) => c.id === activeId) : undefined;
  if (found) return found;
  localStorage.setItem(ACTIVE_KEY, list[0].id);
  return list[0];
}

export function setActiveCandidate(candidateId: string): void {
  if (!isBrowser()) return;
  localStorage.setItem(ACTIVE_KEY, candidateId);
  dispatchLedgerSync();
}

export function getStaffDesk(): ClearanceDeskKey {
  if (!isBrowser()) return 'library';
  const d = localStorage.getItem(STAFF_DESK_KEY) as ClearanceDeskKey | null;
  return d && DESK_ORDER.includes(d) ? d : 'library';
}

export function setStaffDesk(desk: ClearanceDeskKey) {
  if (isBrowser()) localStorage.setItem(STAFF_DESK_KEY, desk);
}

function mutate(candidateId: string, fn: (c: StudentProfile) => StudentProfile): StudentProfile | undefined {
  const list = getStoredCandidates();
  const i = list.findIndex((c) => c.id === candidateId);
  if (i < 0) return undefined;
  list[i] = fn(structuredClone(list[i]));
  saveStoredCandidates(list);
  return list[i];
}

/** An office clears a student, or places/keeps a hold with a reason. */
export function updateCandidateClearance(
  candidateId: string,
  desk: ClearanceDeskKey,
  status: 'approved' | 'rejected',
  remarks: string,
  items?: HoldItem[]
): StudentProfile | undefined {
  const now = new Date().toISOString();
  const officer = plainName(DESK_METADATA[desk].officerName);
  return mutate(candidateId, (c) => {
    const prev = c.clearanceStatus[desk];
    const messages = [...(prev.messages || [])];
    if (status === 'rejected' && remarks) messages.push({ from: 'office', name: officer, text: remarks, at: now });
    c.clearanceStatus[desk] =
      status === 'approved'
        ? { status, clearedBy: officerLabel(desk), clearedAt: now, remarks: remarks || CLEARED_NOTE[desk], messages, items: prev.items }
        : { status, clearedBy: officerLabel(desk), heldAt: prev.status === 'rejected' && prev.heldAt ? prev.heldAt : now, remarks, items: items || prev.items, messages };
    return c;
  });
}

export function clearMany(ids: string[], desk: ClearanceDeskKey) {
  ids.forEach((id) => updateCandidateClearance(id, desk, 'approved', ''));
}

/** A student answers a hold: uploads proof and/or sends a message. */
export function submitHoldResponse(candidateId: string, desk: ClearanceDeskKey, sub: Omit<Submission, 'at'>, studentName: string) {
  const now = new Date().toISOString();
  return mutate(candidateId, (c) => {
    const r = c.clearanceStatus[desk];
    r.submission = { ...sub, at: now };
    r.messages = [...(r.messages || [])];
    const text = sub.message?.trim() || (sub.fileName ? `Sent ${sub.fileName}` : '');
    if (text) r.messages.push({ from: 'student', name: studentName, text, at: now });
    return c;
  });
}

export function addCandidates(list: StudentProfile[]) {
  const current = getStoredCandidates();
  const known = new Set(current.map((c) => c.indexNumber));
  saveStoredCandidates([...current, ...list.filter((c) => !known.has(c.indexNumber))]);
}

export function newCandidate(fullName: string, indexNumber: string, programme: string, email: string, classOf: string): StudentProfile {
  return sanitizeCandidate({
    id: `bcuc-${indexNumber}`,
    fullName,
    indexNumber,
    programme,
    institutionalEmail: email,
    classOf,
    openedAt: new Date().toISOString(),
    clearanceStatus: {},
  });
}

export function calculateClearanceProgress(candidate: StudentProfile) {
  const safe = sanitizeCandidate(candidate);
  const approvedCount = DESK_ORDER.filter((d) => safe.clearanceStatus[d].status === 'approved').length;
  const holdCount = DESK_ORDER.filter((d) => safe.clearanceStatus[d].status === 'rejected').length;
  return {
    approvedCount,
    holdCount,
    totalDesks: DESK_ORDER.length,
    percentage: Math.round((approvedCount / DESK_ORDER.length) * 100),
    isFullyCleared: approvedCount === DESK_ORDER.length,
  };
}

/** Where a desk stands with a student, as the office sees it. */
export type DeskView = 'waiting' | 'resubmitted' | 'hold' | 'cleared';

export function deskView(r: ClearanceRecord): DeskView {
  if (r.status === 'approved') return 'cleared';
  if (r.status === 'rejected') return r.submission ? 'resubmitted' : 'hold';
  return 'waiting';
}

/** Days the student has been waiting on this office (for the office queue). */
export function waitingDays(s: StudentProfile, desk: ClearanceDeskKey): number {
  const r = s.clearanceStatus[desk];
  const since = r.status === 'approved' ? r.clearedAt : r.submission?.at || r.heldAt || s.openedAt;
  const ms = Date.now() - new Date(since || s.openedAt).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

/* --------------------------- Certificates --------------------------- */

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function certificateCode(s: StudentProfile): string {
  let a = hash(`${s.id}|${s.indexNumber}`);
  let b = hash(`${s.indexNumber}|exitflow`);
  const part = (n: number) => {
    let out = '';
    for (let i = 0; i < 4; i++) {
      out += CODE_CHARS[n % CODE_CHARS.length];
      n = Math.floor(n / CODE_CHARS.length);
    }
    return out;
  };
  const year = s.classOf.match(/\d{4}/)?.[0] || '2025';
  return `EXF-${year}-${part(a)}-${part(b)}`;
}

export function findByCertificateCode(code: string): StudentProfile | undefined {
  const clean = code.trim().toUpperCase().replace(/\s+/g, '');
  return getStoredCandidates().find((c) => certificateCode(c) === clean);
}

/** The day the last office cleared the student. */
export function clearedOn(s: StudentProfile): string | undefined {
  const dates = DESK_ORDER.map((d) => s.clearanceStatus[d].clearedAt).filter(Boolean) as string[];
  if (dates.length < DESK_ORDER.length) return undefined;
  return dates.sort().at(-1);
}

export interface CertificateCheck {
  code: string;
  org: string;
  at: string;
}

export function logCertificateCheck(code: string, org: string) {
  if (!isBrowser()) return;
  const list = getAllChecks();
  list.unshift({ code, org: org.trim() || 'Unnamed visitor', at: new Date().toISOString() });
  localStorage.setItem(CHECKS_KEY, JSON.stringify(list.slice(0, 200)));
  dispatchLedgerSync();
}

function getAllChecks(): CertificateCheck[] {
  if (!isBrowser()) return [];
  try {
    return JSON.parse(localStorage.getItem(CHECKS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function getCertificateChecks(code: string): CertificateCheck[] {
  return getAllChecks().filter((c) => c.code === code);
}

/* --------------------------- Notifications -------------------------- */

export type NoteKind = 'cleared' | 'hold' | 'reply' | 'check';

export interface StudentNote {
  id: string;
  kind: NoteKind;
  title: string;
  body: string;
  at: string;
  href: string;
}

export function getNotifications(s: StudentProfile, checks: { org: string; at: string }[] = []): StudentNote[] {
  const out: StudentNote[] = [];
  DESK_ORDER.forEach((d) => {
    const r = s.clearanceStatus[d];
    const name = DESK_METADATA[d].name;
    if (r.status === 'approved' && r.clearedAt)
      out.push({ id: `${d}-c-${r.clearedAt}`, kind: 'cleared', title: `${name} cleared you`, body: `Stamped by ${plainName((r.clearedBy || '').replace(/\s*\(.*\)$/, ''))}`, at: r.clearedAt, href: '/dashboard/student' });
    if (r.heldAt)
      out.push({ id: `${d}-h-${r.heldAt}`, kind: 'hold', title: `${name} placed a hold`, body: r.remarks || '', at: r.heldAt, href: `/dashboard/student/holds/${d}` });
    (r.messages || [])
      .filter((m) => m.from === 'office' && m.at !== r.heldAt)
      .forEach((m) =>
        out.push({ id: `${d}-m-${m.at}`, kind: 'reply', title: `${name} replied about your hold`, body: `${m.name}: “${m.text}”`, at: m.at, href: `/dashboard/student/holds/${d}` })
      );
  });
  {
    checks.forEach((c) =>
      out.push({ id: `chk-${c.at}`, kind: 'check', title: 'An employer checked your certificate', body: c.org, at: c.at, href: '/dashboard/certificate' })
    );
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

export function getReadIds(): Set<string> {
  if (!isBrowser()) return new Set();
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function markRead(ids: string[]) {
  if (!isBrowser()) return;
  const set = getReadIds();
  ids.forEach((i) => set.add(i));
  localStorage.setItem(READ_KEY, JSON.stringify(Array.from(set)));
  dispatchLedgerSync();
}

/* ------------------------------ Sync -------------------------------- */

export function resetLedgerToDefault(): void {
  if (!isBrowser()) return;
  localStorage.setItem(MASTER_KEY, JSON.stringify(buildDefaults()));
  localStorage.setItem(ACTIVE_KEY, DEFAULT_CANDIDATES[0].id);
  dispatchLedgerSync();
}

const localListeners = new Set<() => void>();

export function dispatchLedgerSync(): void {
  if (!isBrowser()) return;
  localListeners.forEach((fn) => fn());
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_UPDATE', timestamp: Date.now() });
    channel.close();
  } catch {}
}

export function subscribeToLedgerSync(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.onmessage = () => callback();
  } catch {}
  const onStorage = (e: StorageEvent) => {
    if (e.key?.startsWith('bcuc_')) callback();
  };
  localListeners.add(callback);
  window.addEventListener('storage', onStorage);
  return () => {
    channel?.close();
    localListeners.delete(callback);
    window.removeEventListener('storage', onStorage);
  };
}
