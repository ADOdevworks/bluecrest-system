'use client';

export type ClearanceDeskKey = 'finance' | 'registry' | 'affairs' | 'alumni';

export interface DeskStatus {
  status: 'pending' | 'approved' | 'rejected';
  notes: string;
  updatedAt: string;
  officerName: string;
  officerRole: string;
}

export interface StudentProfile {
  id: string; // Exactly 12 digits (e.g. 300622032480)
  fullName: string;
  email: string; // @bluecrest.edu.gh
  programme: string;
  department: string;
  academicYear: string;
  standing: string;
  gpa: number;
  clearanceStatus: Record<ClearanceDeskKey, DeskStatus>;
  registeredAt: string;
}

export const DESK_METADATA: Record<
  ClearanceDeskKey,
  { title: string; department: string; officerName: string; officerRole: string }
> = {
  finance: {
    title: 'Finance & Student Accounts',
    department: 'Finance Directorate',
    officerName: 'Mrs. Linda Mensah',
    officerRole: 'Chief Financial Officer',
  },
  registry: {
    title: 'Academic Registry & Records',
    department: 'Office of the Registrar',
    officerName: 'Mr. Godson',
    officerRole: 'Head of Academic Records',
  },
  affairs: {
    title: 'Student Affairs & Conduct',
    department: 'Dean of Students Office',
    officerName: 'Dr. Samuel Quaye',
    officerRole: 'Dean of Student Affairs',
  },
  alumni: {
    title: 'Alumni Relations & Careers',
    department: 'Advancement & Alumni Network',
    officerName: 'Prof. Kwame Boateng',
    officerRole: 'Director of Alumni Relations',
  },
};

export const PRE_ENROLLED_STUDENTS: StudentProfile[] = [
  {
    id: '300622032480',
    fullName: 'Ayornu Derrick Otu',
    email: 'ayornu.derrick@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    department: 'Faculty of Technology',
    academicYear: '2024/2025',
    standing: 'First Class Honours (Distinction)',
    gpa: 3.88,
    clearanceStatus: {
      finance: {
        status: 'approved',
        notes: 'Tuition fees, lab fees, and graduation congregation dues certified fully paid.',
        updatedAt: '2025-05-10 09:15',
        officerName: 'Mrs. Linda Mensah',
        officerRole: 'Chief Financial Officer',
      },
      registry: {
        status: 'approved',
        notes: 'All 132 credit units completed. Transcripts certified under GTEC standards.',
        updatedAt: '2025-05-11 11:30',
        officerName: 'Mr. Godson',
        officerRole: 'Head of Academic Records',
      },
      affairs: {
        status: 'approved',
        notes: 'Conduct in full standing; library assets and campus equipment returned.',
        updatedAt: '2025-05-12 14:00',
        officerName: 'Dr. Samuel Quaye',
        officerRole: 'Dean of Student Affairs',
      },
      alumni: {
        status: 'approved',
        notes: 'Graduate tracer survey completed; registered with BCUC Alumni Network.',
        updatedAt: '2025-05-13 16:45',
        officerName: 'Prof. Kwame Boateng',
        officerRole: 'Director of Alumni Relations',
      },
    },
    registeredAt: '2025-05-01',
  },
  {
    id: '400622019451',
    fullName: 'Beatrice Naa Korkoi Abbey',
    email: 'beatrice.abbey@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    department: 'Faculty of Technology',
    academicYear: '2024/2025',
    standing: 'Second Class Upper Division',
    gpa: 3.42,
    clearanceStatus: {
      finance: {
        status: 'approved',
        notes: 'Account cleared in full.',
        updatedAt: '2025-05-09 10:00',
        officerName: 'Mrs. Linda Mensah',
        officerRole: 'Chief Financial Officer',
      },
      registry: {
        status: 'approved',
        notes: 'Degree audit passed.',
        updatedAt: '2025-05-10 12:00',
        officerName: 'Mr. Godson',
        officerRole: 'Head of Academic Records',
      },
      affairs: {
        status: 'pending',
        notes: 'Awaiting locker key handover.',
        updatedAt: '2025-05-12 09:00',
        officerName: 'Dr. Samuel Quaye',
        officerRole: 'Dean of Student Affairs',
      },
      alumni: {
        status: 'pending',
        notes: 'Exit questionnaire pending submission.',
        updatedAt: '2025-05-12 10:00',
        officerName: 'Prof. Kwame Boateng',
        officerRole: 'Director of Alumni Relations',
      },
    },
    registeredAt: '2025-05-02',
  },
  {
    id: '300622041289',
    fullName: 'Emmanuel Kwesi Boateng',
    email: 'emmanuel.boateng@bluecrest.edu.gh',
    programme: 'BSc Business Administration',
    department: 'Faculty of Business',
    academicYear: '2024/2025',
    standing: 'Second Class Upper Division',
    gpa: 3.35,
    clearanceStatus: {
      finance: {
        status: 'rejected',
        notes: 'Outstanding graduation fee balance of GHS 450.00.',
        updatedAt: '2025-05-11 15:20',
        officerName: 'Mrs. Linda Mensah',
        officerRole: 'Chief Financial Officer',
      },
      registry: {
        status: 'pending',
        notes: 'Financial hold flagged.',
        updatedAt: '2025-05-11 16:00',
        officerName: 'Mr. Godson',
        officerRole: 'Head of Academic Records',
      },
      affairs: {
        status: 'approved',
        notes: 'Hostel and disciplinary clearance verified.',
        updatedAt: '2025-05-12 11:00',
        officerName: 'Dr. Samuel Quaye',
        officerRole: 'Dean of Student Affairs',
      },
      alumni: {
        status: 'pending',
        notes: 'Awaiting registry confirmation.',
        updatedAt: '2025-05-12 11:30',
        officerName: 'Prof. Kwame Boateng',
        officerRole: 'Director of Alumni Relations',
      },
    },
    registeredAt: '2025-05-03',
  },
];

const STORAGE_KEY_STUDENTS = 'bcuc_exitflow_master_v6';
const STORAGE_KEY_ACTIVE = 'bcuc_exitflow_active_v6';
const SYNC_CHANNEL_NAME = 'bcuc_exitflow_sync';

function sanitizeStudent(s: any): StudentProfile {
  const defaultDesk = (k: ClearanceDeskKey): DeskStatus => ({
    status: 'pending',
    notes: 'Awaiting review.',
    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    officerName: DESK_METADATA[k].officerName,
    officerRole: DESK_METADATA[k].officerRole,
  });

  const clearance: Record<ClearanceDeskKey, DeskStatus> = {
    finance: s?.clearanceStatus?.finance?.status ? s.clearanceStatus.finance : defaultDesk('finance'),
    registry: s?.clearanceStatus?.registry?.status ? s.clearanceStatus.registry : defaultDesk('registry'),
    affairs: s?.clearanceStatus?.affairs?.status ? s.clearanceStatus.affairs : defaultDesk('affairs'),
    alumni: s?.clearanceStatus?.alumni?.status ? s.clearanceStatus.alumni : defaultDesk('alumni'),
  };

  return {
    id: String(s?.id || '300622032480'),
    fullName: String(s?.fullName || 'Student Candidate'),
    email: String(s?.email || `${s?.id || 'candidate'}@bluecrest.edu.gh`),
    programme: String(s?.programme || 'BSc Information Technology'),
    department: String(s?.department || 'Faculty of Technology'),
    academicYear: String(s?.academicYear || '2024/2025'),
    standing: String(s?.standing || 'First Class Honours'),
    gpa: typeof s?.gpa === 'number' ? s.gpa : 3.88,
    clearanceStatus: clearance,
    registeredAt: String(s?.registeredAt || new Date().toISOString().slice(0, 10)),
  };
}

export function getAllStudents(): StudentProfile[] {
  if (typeof window === 'undefined') {
    return PRE_ENROLLED_STUDENTS;
  }
  try {
    ['bcuc_students_db_v5', 'bcuc_students_db_v4', 'exitflow_students_ledger'].forEach((oldKey) => {
      try { localStorage.removeItem(oldKey); } catch {}
    });

    const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(PRE_ENROLLED_STUDENTS));
      return PRE_ENROLLED_STUDENTS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(PRE_ENROLLED_STUDENTS));
      return PRE_ENROLLED_STUDENTS;
    }
    return parsed.map(sanitizeStudent);
  } catch {
    return PRE_ENROLLED_STUDENTS;
  }
}

export function getStudentById(id: string): StudentProfile | null {
  const all = getAllStudents();
  const clean = (id || '').trim().toLowerCase();
  return all.find((s) => (s.id || '').toLowerCase() === clean) || null;
}

export function getStudentByIdOrEmail(identifier: string): StudentProfile | null {
  const clean = (identifier || '').trim().toLowerCase();
  if (!clean) return null;
  const all = getAllStudents();
  return (
    all.find((s) => {
      const studentId = (s.id || '').toLowerCase();
      const studentEmail = (s.email || '').toLowerCase();
      return studentId === clean || studentEmail === clean;
    }) || null
  );
}

export function getActiveCandidateId(): string {
  if (typeof window === 'undefined') return '300622032480';
  try {
    const val = localStorage.getItem(STORAGE_KEY_ACTIVE);
    return val && val.trim() ? val.trim() : '300622032480';
  } catch {
    return '300622032480';
  }
}

export function setActiveCandidateId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE, id);
    broadcastSync();
  } catch (e) {
    console.error('Failed to set active candidate', e);
  }
}

export function getActiveCandidate(): StudentProfile {
  const id = getActiveCandidateId();
  const student = getStudentById(id);
  if (student) return student;
  const all = getAllStudents();
  return all[0] || PRE_ENROLLED_STUDENTS[0];
}

export function registerNewStudent(data: {
  id: string;
  fullName: string;
  email: string;
  programme: string;
  department: string;
  gpa: number;
  standing: string;
}): StudentProfile {
  const students = getAllStudents();
  const existing = students.find((s) => s.id === data.id);
  if (existing) {
    return existing;
  }

  const defaultDesk = (k: ClearanceDeskKey): DeskStatus => ({
    status: 'pending',
    notes: 'Awaiting departmental review.',
    updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    officerName: DESK_METADATA[k].officerName,
    officerRole: DESK_METADATA[k].officerRole,
  });

  const newStudent: StudentProfile = {
    id: data.id,
    fullName: data.fullName,
    email: data.email,
    programme: data.programme,
    department: data.department,
    academicYear: '2024/2025',
    standing: data.standing,
    gpa: data.gpa,
    clearanceStatus: {
      finance: defaultDesk('finance'),
      registry: defaultDesk('registry'),
      affairs: defaultDesk('affairs'),
      alumni: defaultDesk('alumni'),
    },
    registeredAt: new Date().toISOString().slice(0, 10),
  };

  students.unshift(newStudent);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      setActiveCandidateId(newStudent.id);
    } catch {}
  }
  return newStudent;
}

export function updateStudentDeskStatus(
  studentId: string,
  desk: ClearanceDeskKey,
  status: 'pending' | 'approved' | 'rejected',
  notes: string,
  officerName?: string
): StudentProfile | null {
  const students = getAllStudents();
  const index = students.findIndex((s) => s.id === studentId);
  if (index === -1) return null;

  const meta = DESK_METADATA[desk];
  const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

  students[index].clearanceStatus[desk] = {
    status,
    notes,
    updatedAt: now,
    officerName: officerName || meta.officerName,
    officerRole: meta.officerRole,
  };

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      broadcastSync();
    } catch {}
  }

  return students[index];
}

export function resetToDefaultDatabase(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(PRE_ENROLLED_STUDENTS));
    localStorage.setItem(STORAGE_KEY_ACTIVE, '300622032480');
    broadcastSync();
  } catch {}
}

export function calculateClearanceProgress(student: StudentProfile): {
  percent: number;
  approvedCount: number;
  totalDesks: number;
  isComplete: boolean;
} {
  const safe = sanitizeStudent(student);
  const desks: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];
  let approved = 0;
  for (const k of desks) {
    if (safe.clearanceStatus?.[k]?.status === 'approved') {
      approved++;
    }
  }
  const percent = Math.round((approved / desks.length) * 100);
  return {
    percent,
    approvedCount: approved,
    totalDesks: desks.length,
    isComplete: approved === desks.length,
  };
}

export function broadcastSync(): void {
  if (typeof window === 'undefined') return;
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_LEDGER', timestamp: Date.now() });
    channel.close();
  } catch {}
}

export function subscribeToLedgerSync(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  try {
    const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
    const handler = () => {
      callback();
    };
    channel.addEventListener('message', handler);
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  } catch {
    return () => {};
  }
}