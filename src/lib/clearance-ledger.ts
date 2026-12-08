// ExitFlow - Self-Healing Clearance Ledger Engine v7
// BlueCrest University College Ghana

export type ClearanceDeskKey = 'finance' | 'registry' | 'affairs' | 'alumni';

export interface ClearanceRecord {
  status: 'pending' | 'approved' | 'rejected';
  clearedBy?: string;
  clearedAt?: string;
  remarks?: string;
}

export interface StudentProfile {
  id: string;
  indexNumber: string;
  fullName: string;
  institutionalEmail: string;
  programme: string;
  academicStanding: string;
  gpa: number;
  classOf: string;
  clearanceStatus: Record<ClearanceDeskKey, ClearanceRecord>;
}

export const DESK_METADATA: Record<ClearanceDeskKey, { name: string; icon: string; officerName: string; officerTitle: string }> = {
  finance: {
    name: 'Finance & Accounts',
    icon: '💳',
    officerName: 'Mrs. Linda Mensah',
    officerTitle: 'Chief Financial Officer (Bursar)',
  },
  registry: {
    name: 'Academic Registry',
    icon: '📜',
    officerName: 'Mr. Godson',
    officerTitle: 'Head of Academic Registry',
  },
  affairs: {
    name: 'Student Affairs',
    icon: '🏛️',
    officerName: 'Dr. Samuel Quaye',
    officerTitle: 'Dean of Student Affairs',
  },
  alumni: {
    name: 'Alumni Relations & Careers',
    icon: '🎓',
    officerName: 'Prof. Kwame Boateng',
    officerTitle: 'Director of Alumni Relations',
  },
};

export const DEFAULT_CANDIDATES: StudentProfile[] = [
  {
    id: 'bcuc-cand-001',
    indexNumber: '300622032480',
    fullName: 'Ayornu Derrick Otu',
    institutionalEmail: 'ayornu.derrick@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    academicStanding: 'First Class Honours (Distinction)',
    gpa: 3.88,
    classOf: 'Class of 2025',
    clearanceStatus: {
      finance: {
        status: 'approved',
        clearedBy: 'Mrs. Linda Mensah (CFO)',
        clearedAt: '2025-05-10T10:15:00.000Z',
        remarks: 'Tuition and laboratory accounts audited and settled in full.',
      },
      registry: {
        status: 'approved',
        clearedBy: 'Mr. Godson (Head of Registry)',
        clearedAt: '2025-05-12T14:30:00.000Z',
        remarks: 'All 138 academic credits satisfied with distinction.',
      },
      affairs: {
        status: 'approved',
        clearedBy: 'Dr. Samuel Quaye (Dean)',
        clearedAt: '2025-05-14T09:00:00.000Z',
        remarks: 'Campus conduct cleared. Zero disciplinary encumbrances.',
      },
      alumni: {
        status: 'approved',
        clearedBy: 'Prof. Kwame Boateng (Alumni Director)',
        clearedAt: '2025-05-15T16:45:00.000Z',
        remarks: 'Graduate portfolio verified and matched with career radar.',
      },
    },
  },
  {
    id: 'bcuc-cand-002',
    indexNumber: '400622019451',
    fullName: 'Beatrice Naa Korkoi Abbey',
    institutionalEmail: 'beatrice.abbey@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    academicStanding: 'First Class Honours',
    gpa: 3.75,
    classOf: 'Class of 2025',
    clearanceStatus: {
      finance: {
        status: 'approved',
        clearedBy: 'Mrs. Linda Mensah (CFO)',
        clearedAt: '2025-05-11T11:00:00.000Z',
        remarks: 'Tuition cleared.',
      },
      registry: { status: 'pending', remarks: 'Transcript audit in progress.' },
      affairs: {
        status: 'approved',
        clearedBy: 'Dr. Samuel Quaye (Dean)',
        clearedAt: '2025-05-13T10:00:00.000Z',
        remarks: 'Disciplinary review passed.',
      },
      alumni: { status: 'pending', remarks: 'Alumni registration in progress.' },
    },
  },
  {
    id: 'bcuc-cand-003',
    indexNumber: '300622041289',
    fullName: 'Emmanuel Kwesi Boateng',
    institutionalEmail: 'emmanuel.boateng@bluecrest.edu.gh',
    programme: 'BSc Business Administration',
    academicStanding: 'Second Class Upper',
    gpa: 3.62,
    classOf: 'Class of 2025',
    clearanceStatus: {
      finance: { status: 'pending', remarks: 'Semester surcharge under review.' },
      registry: { status: 'pending', remarks: 'Audit pending.' },
      affairs: {
        status: 'approved',
        clearedBy: 'Dr. Samuel Quaye (Dean)',
        clearedAt: '2025-05-12T08:30:00.000Z',
        remarks: 'Conduct cleared.',
      },
      alumni: { status: 'pending', remarks: 'Pending portfolio.' },
    },
  },
];

const MASTER_KEY = 'bcuc_exitflow_master_v7';
const ACTIVE_KEY = 'bcuc_exitflow_active_v7';
const SYNC_CHANNEL_NAME = 'bcuc_exitflow_sync';

export function sanitizeCandidate(raw: any): StudentProfile {
  const fallbackDesk = (): ClearanceRecord => ({
    status: 'pending',
    remarks: 'Awaiting officer assessment.',
  });

  const rawStatus = raw && typeof raw.clearanceStatus === 'object' ? raw.clearanceStatus : {};

  return {
    id: String(raw?.id || 'bcuc-cand-001'),
    indexNumber: String(raw?.indexNumber || '300622032480'),
    fullName: String(raw?.fullName || 'Ayornu Derrick Otu'),
    institutionalEmail: String(raw?.institutionalEmail || 'ayornu.derrick@bluecrest.edu.gh'),
    programme: String(raw?.programme || 'BSc Information Technology'),
    academicStanding: String(raw?.academicStanding || 'First Class Honours'),
    gpa: typeof raw?.gpa === 'number' && !isNaN(raw.gpa) ? raw.gpa : 3.88,
    classOf: String(raw?.classOf || 'Class of 2025'),
    clearanceStatus: {
      finance: rawStatus.finance?.status ? rawStatus.finance : fallbackDesk(),
      registry: rawStatus.registry?.status ? rawStatus.registry : fallbackDesk(),
      affairs: rawStatus.affairs?.status ? rawStatus.affairs : fallbackDesk(),
      alumni: rawStatus.alumni?.status ? rawStatus.alumni : fallbackDesk(),
    },
  };
}

export function getStoredCandidates(): StudentProfile[] {
  if (typeof window === 'undefined') return DEFAULT_CANDIDATES;

  try {
    const raw = localStorage.getItem(MASTER_KEY);
    if (!raw) {
      localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
      return DEFAULT_CANDIDATES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
      return DEFAULT_CANDIDATES;
    }
    return parsed.map(sanitizeCandidate);
  } catch (err) {
    localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
    return DEFAULT_CANDIDATES;
  }
}

export function saveStoredCandidates(candidates: StudentProfile[]): void {
  if (typeof window === 'undefined') return;
  const sanitized = (candidates || []).map(sanitizeCandidate);
  localStorage.setItem(MASTER_KEY, JSON.stringify(sanitized));
  dispatchLedgerSync();
}

export function getActiveCandidate(): StudentProfile {
  if (typeof window === 'undefined') return DEFAULT_CANDIDATES[0];

  const candidates = getStoredCandidates();
  try {
    const activeId = localStorage.getItem(ACTIVE_KEY);
    if (activeId) {
      const found = candidates.find((c) => c.id === activeId || c.indexNumber === activeId);
      if (found) return sanitizeCandidate(found);
    }
  } catch (err) {
    // fallback below
  }

  const primary = candidates[0] ? sanitizeCandidate(candidates[0]) : DEFAULT_CANDIDATES[0];
  try { localStorage.setItem(ACTIVE_KEY, primary.id); } catch (e) {}
  return primary;
}

export function setActiveCandidate(candidateId: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ACTIVE_KEY, candidateId);
    dispatchLedgerSync();
  } catch (e) {}
}

export function updateCandidateClearance(
  candidateId: string,
  desk: ClearanceDeskKey,
  status: 'approved' | 'rejected',
  remarks: string
): StudentProfile {
  const candidates = getStoredCandidates();
  const index = candidates.findIndex((c) => c.id === candidateId);
  const target = index >= 0 ? candidates[index] : DEFAULT_CANDIDATES[0];
  const meta = DESK_METADATA[desk];

  const updatedStatus: ClearanceRecord = {
    status,
    remarks,
    clearedBy: `${meta.officerName} (${meta.officerTitle})`,
    clearedAt: new Date().toISOString(),
  };

  const updatedCandidate: StudentProfile = {
    ...target,
    clearanceStatus: {
      ...target.clearanceStatus,
      [desk]: updatedStatus,
    },
  };

  if (index >= 0) {
    candidates[index] = updatedCandidate;
  } else {
    candidates.push(updatedCandidate);
  }

  saveStoredCandidates(candidates);
  return updatedCandidate;
}

export function calculateClearanceProgress(candidate: StudentProfile) {
  const safe = sanitizeCandidate(candidate);
  const desks: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];
  let approvedCount = 0;

  desks.forEach((desk) => {
    if (safe.clearanceStatus?.[desk]?.status === 'approved') {
      approvedCount++;
    }
  });

  const percentage = Math.round((approvedCount / desks.length) * 100);
  return {
    approvedCount,
    totalDesks: desks.length,
    percentage,
    isFullyCleared: approvedCount === desks.length,
  };
}

export function resetLedgerToDefault(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MASTER_KEY, JSON.stringify(DEFAULT_CANDIDATES));
  localStorage.setItem(ACTIVE_KEY, DEFAULT_CANDIDATES[0].id);
  dispatchLedgerSync();
}

export function dispatchLedgerSync(): void {
  if (typeof window === 'undefined') return;
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_UPDATE', timestamp: Date.now() });
    channel.close();
  } catch (err) {
    try { window.dispatchEvent(new Event('storage')); } catch (e) {}
  }
}

export function subscribeToLedgerSync(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.onmessage = () => callback();
  } catch (err) {}

  const handleStorage = (e: StorageEvent) => {
    if (e.key === MASTER_KEY || e.key === ACTIVE_KEY) {
      callback();
    }
  };

  window.addEventListener('storage', handleStorage);
  return () => {
    if (channel) { channel.close(); }
    window.removeEventListener('storage', handleStorage);
  };
}