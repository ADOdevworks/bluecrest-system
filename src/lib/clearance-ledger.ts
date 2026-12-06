'use client';

export interface ClearanceDeskStatus {
  status: 'PENDING' | 'APPROVED' | 'HELD';
  officer: string;
  department: string;
  remarks: string;
  updatedAt: string;
}

export interface StudentCandidate {
  id: string;
  name: string;
  indexNumber: string;
  email: string;
  personalEmail: string;
  programme: string;
  school: string;
  classYear: string;
  cgpa: string;
  honours: string;
  feeBalance: string;
  completedCredits: number;
  requiredCredits: number;
  libraryOverdue: number;
  verificationToken: string;
  desks: {
    finance: ClearanceDeskStatus;
    academic: ClearanceDeskStatus;
    affairs: ClearanceDeskStatus;
  };
  registeredAt: string;
}

export const PRE_ENROLLED_STUDENTS: StudentCandidate[] = [
  {
    id: 'bcuc-stu-001',
    name: 'Ayornu Derrick Otu',
    indexNumber: '300622032480',
    email: 'derrick@bluecrest.edu.gh',
    personalEmail: 'derrick.bluecrest@gmail.com',
    programme: 'BSc Information Technology',
    school: 'School of Technology',
    classYear: 'Class of 2025',
    cgpa: '3.88',
    honours: 'First Class Honours (Distinction)',
    feeBalance: '0.00',
    completedCredits: 132,
    requiredCredits: 132,
    libraryOverdue: 0,
    verificationToken: 'BCUC-CLR-300622032480-2025-VALID',
    desks: {
      finance: {
        status: 'APPROVED',
        officer: 'Mrs. Linda Mensah',
        department: 'Finance & Accounts',
        remarks: 'Zero fee arrears certified.',
        updatedAt: '2025-04-10T10:15:00Z',
      },
      academic: {
        status: 'APPROVED',
        officer: 'Mr. Godson',
        department: 'Academic Registry',
        remarks: '132 credits verified. Capstone passed.',
        updatedAt: '2025-04-10T11:30:00Z',
      },
      affairs: {
        status: 'APPROVED',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library',
        remarks: 'Asset & disciplinary clearance verified.',
        updatedAt: '2025-04-10T14:00:00Z',
      },
    },
    registeredAt: '2025-01-15T08:00:00Z',
  },
  {
    id: 'bcuc-stu-002',
    name: 'Beatrice Naa Korkoi Abbey',
    indexNumber: '400622019451',
    email: 'beatrice.abbey@bluecrest.edu.gh',
    personalEmail: 'beatrice.korkoi@gmail.com',
    programme: 'BSc Information Technology',
    school: 'School of Technology',
    classYear: 'Class of 2025',
    cgpa: '3.65',
    honours: 'Second Class Upper Division',
    feeBalance: '0.00',
    completedCredits: 132,
    requiredCredits: 132,
    libraryOverdue: 0,
    verificationToken: 'BCUC-CLR-400622019451-2025-VALID',
    desks: {
      finance: {
        status: 'APPROVED',
        officer: 'Mrs. Linda Mensah',
        department: 'Finance & Accounts',
        remarks: 'Tuition cleared.',
        updatedAt: '2025-04-11T09:00:00Z',
      },
      academic: {
        status: 'PENDING',
        officer: 'Mr. Godson',
        department: 'Academic Registry',
        remarks: 'Pending transcript board ratification.',
        updatedAt: '2025-04-11T09:00:00Z',
      },
      affairs: {
        status: 'PENDING',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library',
        remarks: 'Awaiting departmental asset review.',
        updatedAt: '2025-04-11T09:00:00Z',
      },
    },
    registeredAt: '2025-02-01T08:00:00Z',
  },
  {
    id: 'bcuc-stu-003',
    name: 'Emmanuel Kwesi Boateng',
    indexNumber: '300622041289',
    email: 'e.boateng@bluecrest.edu.gh',
    personalEmail: 'kwesi.boateng99@gmail.com',
    programme: 'BSc Business Administration',
    school: 'School of Business',
    classYear: 'Class of 2025',
    cgpa: '3.42',
    honours: 'Second Class Upper Division',
    feeBalance: '450.00',
    completedCredits: 128,
    requiredCredits: 132,
    libraryOverdue: 1,
    verificationToken: 'BCUC-CLR-300622041289-2025-PENDING',
    desks: {
      finance: {
        status: 'HELD',
        officer: 'Mrs. Linda Mensah',
        department: 'Finance & Accounts',
        remarks: 'Outstanding lab surcharge: GHS 450.00',
        updatedAt: '2025-04-12T08:30:00Z',
      },
      academic: {
        status: 'PENDING',
        officer: 'Mr. Godson',
        department: 'Academic Registry',
        remarks: 'Awaiting 4 outstanding elective credits.',
        updatedAt: '2025-04-12T08:30:00Z',
      },
      affairs: {
        status: 'PENDING',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library',
        remarks: '1 overdue library book flagged.',
        updatedAt: '2025-04-12T08:30:00Z',
      },
    },
    registeredAt: '2025-02-10T08:00:00Z',
  },
];

const STORAGE_KEYS = {
  STUDENTS_DB: 'bcuc_students_db_v5',
  ACTIVE_CANDIDATE_ID: 'bcuc_active_candidate_id_v5',
};

export function getStoredStudents(): StudentCandidate[] {
  if (typeof window === 'undefined') return PRE_ENROLLED_STUDENTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS_DB);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.STUDENTS_DB, JSON.stringify(PRE_ENROLLED_STUDENTS));
      return PRE_ENROLLED_STUDENTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return PRE_ENROLLED_STUDENTS;
  }
}

export function getActiveCandidate(): StudentCandidate {
  const students = getStoredStudents();
  if (typeof window === 'undefined') return students[0];
  try {
    const activeId = localStorage.getItem(STORAGE_KEYS.ACTIVE_CANDIDATE_ID);
    if (activeId) {
      const found = students.find((s) => s.id === activeId || s.indexNumber === activeId);
      if (found) return found;
    }
  } catch (e) {}
  return students[0];
}

export function setActiveCandidateId(idOrIndex: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CANDIDATE_ID, idOrIndex);
    broadcastSync('CANDIDATE_SWITCHED', { idOrIndex });
  }
}

export function registerCandidate(newStudent: Partial<StudentCandidate>): StudentCandidate {
  const students = getStoredStudents();
  const indexNumber = (newStudent.indexNumber || '').trim();

  const existingIndex = students.findIndex((s) => s.indexNumber === indexNumber);
  const candidateRecord: StudentCandidate = {
    id: `bcuc-stu-${Date.now()}`,
    name: newStudent.name?.trim() || 'Graduating Student',
    indexNumber: indexNumber,
    email: newStudent.email?.trim().toLowerCase() || `${indexNumber}@bluecrest.edu.gh`,
    personalEmail: newStudent.personalEmail?.trim().toLowerCase() || '',
    programme: newStudent.programme || 'BSc Information Technology',
    school: newStudent.school || 'School of Technology',
    classYear: 'Class of 2025',
    cgpa: newStudent.cgpa || '3.50',
    honours: newStudent.honours || 'Second Class Upper Division',
    feeBalance: '0.00',
    completedCredits: 132,
    requiredCredits: 132,
    libraryOverdue: 0,
    verificationToken: `BCUC-CLR-${indexNumber}-2025-VALID`,
    desks: {
      finance: {
        status: 'APPROVED',
        officer: 'Mrs. Linda Mensah',
        department: 'Finance & Accounts',
        remarks: 'Standard exit reconciliation endorsed.',
        updatedAt: new Date().toISOString(),
      },
      academic: {
        status: 'PENDING',
        officer: 'Mr. Godson',
        department: 'Academic Registry',
        remarks: 'Awaiting final registry signoff.',
        updatedAt: new Date().toISOString(),
      },
      affairs: {
        status: 'PENDING',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library',
        remarks: 'Pending exit survey verification.',
        updatedAt: new Date().toISOString(),
      },
    },
    registeredAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    students[existingIndex] = { ...students[existingIndex], ...candidateRecord };
  } else {
    students.unshift(candidateRecord);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEYS.STUDENTS_DB, JSON.stringify(students));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CANDIDATE_ID, candidateRecord.id);
    broadcastSync('STUDENT_REGISTERED', candidateRecord);
  }

  return candidateRecord;
}

export function updateCandidateDesk(
  candidateId: string,
  deskKey: 'finance' | 'academic' | 'affairs',
  status: 'PENDING' | 'APPROVED' | 'HELD',
  officer: string,
  remarks: string
): void {
  const students = getStoredStudents();
  const index = students.findIndex((s) => s.id === candidateId || s.indexNumber === candidateId);
  if (index >= 0) {
    students[index].desks[deskKey] = {
      status,
      officer,
      department:
        deskKey === 'finance'
          ? 'Finance & Accounts'
          : deskKey === 'academic'
          ? 'Academic Registry'
          : 'Student Affairs',
      remarks,
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.STUDENTS_DB, JSON.stringify(students));
      broadcastSync('CLEARANCE_STAGE_COMMITTED', { candidateId, deskKey, status, officer });
    }
  }
}

export function resetTestEnvironment(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEYS.STUDENTS_DB);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_CANDIDATE_ID);
    localStorage.setItem(STORAGE_KEYS.STUDENTS_DB, JSON.stringify(PRE_ENROLLED_STUDENTS));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_CANDIDATE_ID, PRE_ENROLLED_STUDENTS[0].id);
    broadcastSync('ENVIRONMENT_RESET', {});
  }
}

function broadcastSync(type: string, payload: any) {
  try {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const bc = new BroadcastChannel('bcuc_exitflow_sync');
      bc.postMessage({ type, payload });
      bc.close();
    }
  } catch (e) {}
}
