export type ClearanceStatus = 'PENDING' | 'APPROVED' | 'FLAGGED';

export interface DepartmentApproval {
  code: 'FINANCE' | 'ACADEMIC' | 'AFFAIRS';
  name: string;
  officerName: string;
  officerTitle: string;
  status: ClearanceStatus;
  remarks: string;
  timestamp: string | null;
  signatureId: string | null;
}

export interface StudentClearanceRecord {
  indexNumber: string;
  studentName: string;
  programme: string;
  departmentName: string;
  academicYear: string;
  graduationCohort: string;
  gpa: number;
  academicStanding: string;
  overallStatus: 'CLEARED' | 'ACTION_REQUIRED' | 'UNDER_REVIEW';
  certificateToken: string;
  updatedAt: string;
  departments: {
    FINANCE: DepartmentApproval;
    ACADEMIC: DepartmentApproval;
    AFFAIRS: DepartmentApproval;
  };
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  studentId: string;
  departmentCode: 'FINANCE' | 'ACADEMIC' | 'AFFAIRS';
  officerName: string;
  action: ClearanceStatus | 'RESET';
  remarks: string;
  signatureId: string;
}

export interface ClearanceSyncPayload {
  type: 'CLEARANCE_UPDATED' | 'RECORD_RESET';
  studentId: string;
  updatedRecord: StudentClearanceRecord;
  auditEntry: AuditLogEntry;
}

const STORAGE_KEY_MASTER = 'bcuc_clearance_master_v3';
const STORAGE_KEY_AUDIT = 'bcuc_clearance_audit_v3';
const BROADCAST_CHANNEL_NAME = 'bcuc_exitflow_sync';

export const SEED_DATABASE: Record<string, StudentClearanceRecord> = {
  '300622032480': {
    indexNumber: '300622032480',
    studentName: 'Ayornu Derrick Otu',
    programme: 'BSc. Information Technology',
    departmentName: 'School of Technology',
    academicYear: '2021 - 2025',
    graduationCohort: 'Class of 2025',
    gpa: 3.88,
    academicStanding: 'First Class Honours (Distinction)',
    overallStatus: 'UNDER_REVIEW',
    certificateToken: 'BCUC-CLR-300622032480-2025-VALID',
    updatedAt: new Date().toISOString(),
    departments: {
      FINANCE: {
        code: 'FINANCE',
        name: 'Finance & Student Accounts',
        officerName: 'Mrs. Linda Mensah',
        officerTitle: 'Chief Finance Officer',
        status: 'PENDING',
        remarks: 'Final reconciliation of tuition ledger and graduation fee pending review.',
        timestamp: null,
        signatureId: null
      },
      ACADEMIC: {
        code: 'ACADEMIC',
        name: 'Academic Affairs & Examinations',
        officerName: 'Mr. Godson',
        officerTitle: 'Head of Academic Registry',
        status: 'PENDING',
        remarks: 'Verification of 132 credit hours and capstone defense grades pending sign-off.',
        timestamp: null,
        signatureId: null
      },
      AFFAIRS: {
        code: 'AFFAIRS',
        name: 'Student Affairs & Library Registry',
        officerName: 'Dr. Samuel Quaye',
        officerTitle: 'Dean of Student Affairs',
        status: 'PENDING',
        remarks: 'Library item return checks and institutional equipment clearance in progress.',
        timestamp: null,
        signatureId: null
      }
    }
  },
  '300622032491': {
    indexNumber: '300622032491',
    studentName: 'Sarah Afua Mensah',
    programme: 'BSc. Banking & Finance',
    departmentName: 'School of Business & Communication',
    academicYear: '2021 - 2025',
    graduationCohort: 'Class of 2025',
    gpa: 3.72,
    academicStanding: 'First Class Honours',
    overallStatus: 'UNDER_REVIEW',
    certificateToken: 'BCUC-CLR-300622032491-2025-VALID',
    updatedAt: new Date().toISOString(),
    departments: {
      FINANCE: {
        code: 'FINANCE',
        name: 'Finance & Student Accounts',
        officerName: 'Mrs. Linda Mensah',
        officerTitle: 'Chief Finance Officer',
        status: 'PENDING',
        remarks: 'Tuition clearance pending.',
        timestamp: null,
        signatureId: null
      },
      ACADEMIC: {
        code: 'ACADEMIC',
        name: 'Academic Affairs & Examinations',
        officerName: 'Mr. Godson',
        officerTitle: 'Head of Academic Registry',
        status: 'PENDING',
        remarks: 'Transcript audit queued.',
        timestamp: null,
        signatureId: null
      },
      AFFAIRS: {
        code: 'AFFAIRS',
        name: 'Student Affairs & Library Registry',
        officerName: 'Dr. Samuel Quaye',
        officerTitle: 'Dean of Student Affairs',
        status: 'PENDING',
        remarks: 'Library card return verified.',
        timestamp: null,
        signatureId: null
      }
    }
  }
};

function getStorage(): Storage | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function initializeLedger(): Record<string, StudentClearanceRecord> {
  const storage = getStorage();
  if (!storage) return SEED_DATABASE;

  const raw = storage.getItem(STORAGE_KEY_MASTER);
  if (!raw) {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(SEED_DATABASE));
    storage.setItem(STORAGE_KEY_AUDIT, JSON.stringify([]));
    return SEED_DATABASE;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed['300622032480']) {
      const merged = { ...SEED_DATABASE, ...parsed };
      storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(merged));
      return merged;
    }
    return parsed;
  } catch {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(SEED_DATABASE));
    return SEED_DATABASE;
  }
}

export function getAllClearanceRecords(): Record<string, StudentClearanceRecord> {
  return initializeLedger();
}

export function getMasterClearanceRecord(studentId: string): StudentClearanceRecord {
  const database = initializeLedger();
  if (database[studentId]) return database[studentId];
  return SEED_DATABASE[studentId] || SEED_DATABASE['300622032480'];
}

export function getAuditLogs(): AuditLogEntry[] {
  const storage = getStorage();
  if (!storage) return [];
  const raw = storage.getItem(STORAGE_KEY_AUDIT);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function generateOfficerSignature(officer: string, studentId: string, dept: string): string {
  const nonce = Math.floor(100000 + Math.random() * 900000);
  const prefix = dept.substring(0, 4).toUpperCase();
  return `BCUC-${prefix}-SIG-${studentId}-${nonce}`;
}

export function updateDepartmentStatus(
  studentId: string,
  departmentCode: 'FINANCE' | 'ACADEMIC' | 'AFFAIRS',
  newStatus: ClearanceStatus,
  remarks: string,
  officerName: string
): StudentClearanceRecord {
  const database = initializeLedger();
  const student = database[studentId] || JSON.parse(JSON.stringify(SEED_DATABASE[studentId]));

  const timestamp = new Date().toISOString();
  const signatureId = generateOfficerSignature(officerName, studentId, departmentCode);

  student.departments[departmentCode] = {
    ...student.departments[departmentCode],
    status: newStatus,
    remarks: remarks.trim() || `Status updated to ${newStatus} by ${officerName}`,
    timestamp,
    signatureId: newStatus === 'PENDING' ? null : signatureId,
    officerName
  };

  const depts = Object.values(student.departments) as DepartmentApproval[];
  const isAllApproved = depts.every((d) => d.status === 'APPROVED');
  const hasFlagged = depts.some((d) => d.status === 'FLAGGED');

  if (isAllApproved) {
    student.overallStatus = 'CLEARED';
  } else if (hasFlagged) {
    student.overallStatus = 'ACTION_REQUIRED';
  } else {
    student.overallStatus = 'UNDER_REVIEW';
  }

  student.updatedAt = timestamp;
  database[studentId] = student;

  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(database));
    const auditLogs = getAuditLogs();
    const auditEntry: AuditLogEntry = {
      id: `AUD-${Date.now()}`,
      timestamp,
      studentId,
      departmentCode,
      officerName,
      action: newStatus,
      remarks: remarks.trim() || `Clearance state: ${newStatus}`,
      signatureId
    };
    auditLogs.unshift(auditEntry);
    storage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(auditLogs.slice(0, 100)));

    broadcastUpdate({
      type: 'CLEARANCE_UPDATED',
      studentId,
      updatedRecord: student,
      auditEntry
    });
  }

  return student;
}

export function resetStudentClearance(studentId: string): StudentClearanceRecord {
  const database = initializeLedger();
  const defaultRecord = SEED_DATABASE[studentId] || SEED_DATABASE['300622032480'];
  const freshCopy: StudentClearanceRecord = JSON.parse(JSON.stringify(defaultRecord));
  freshCopy.updatedAt = new Date().toISOString();
  database[studentId] = freshCopy;

  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(database));
    const auditLogs = getAuditLogs();
    const auditEntry: AuditLogEntry = {
      id: `AUD-RST-${Date.now()}`,
      timestamp: freshCopy.updatedAt,
      studentId,
      departmentCode: 'FINANCE',
      officerName: 'System Administrator',
      action: 'RESET',
      remarks: 'Clearance progress reset to baseline state.',
      signatureId: `BCUC-SYS-RESET-${studentId}`
    };
    auditLogs.unshift(auditEntry);
    storage.setItem(STORAGE_KEY_AUDIT, JSON.stringify(auditLogs.slice(0, 100)));

    broadcastUpdate({
      type: 'RECORD_RESET',
      studentId,
      updatedRecord: freshCopy,
      auditEntry
    });
  }

  return freshCopy;
}

function broadcastUpdate(payload: ClearanceSyncPayload): void {
  if (typeof window === 'undefined') return;
  if ('BroadcastChannel' in window) {
    try {
      const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      channel.postMessage(payload);
      channel.close();
    } catch {}
  }
  window.dispatchEvent(new CustomEvent('bcuc_exitflow_local_sync', { detail: payload }));
}

export function subscribeToClearanceUpdates(
  callback: (payload: ClearanceSyncPayload) => void
): () => void {
  if (typeof window === 'undefined') return () => {};

  let channel: BroadcastChannel | null = null;
  if ('BroadcastChannel' in window) {
    channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.onmessage = (event: MessageEvent<ClearanceSyncPayload>) => {
      if (event.data && event.data.studentId) callback(event.data);
    };
  }

  const handleCustomEvent = (e: Event) => {
    const customEvt = e as CustomEvent<ClearanceSyncPayload>;
    if (customEvt.detail) callback(customEvt.detail);
  };

  const handleStorageEvent = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY_MASTER && e.newValue) {
      const records = JSON.parse(e.newValue);
      const student = records['300622032480'];
      if (student) {
        callback({
          type: 'CLEARANCE_UPDATED',
          studentId: student.indexNumber,
          updatedRecord: student,
          auditEntry: {
            id: `SYNC-${Date.now()}`,
            timestamp: new Date().toISOString(),
            studentId: student.indexNumber,
            departmentCode: 'FINANCE',
            officerName: 'Storage Sync',
            action: 'APPROVED',
            remarks: 'Storage event sync',
            signatureId: 'SYNC'
          }
        });
      }
    }
  };

  window.addEventListener('bcuc_exitflow_local_sync', handleCustomEvent);
  window.addEventListener('storage', handleStorageEvent);

  return () => {
    if (channel) channel.close();
    window.removeEventListener('bcuc_exitflow_local_sync', handleCustomEvent);
    window.removeEventListener('storage', handleStorageEvent);
  };
}

export function calculateSetIntersection(
  candidateSkills: string[],
  requiredSkills: string[]
): {
  intersection: string[];
  difference: string[];
  percentage: number;
} {
  const normCandidate = new Set(candidateSkills.map((s) => s.trim().toLowerCase()));
  const intersection: string[] = [];
  const difference: string[] = [];

  requiredSkills.forEach((skill) => {
    if (normCandidate.has(skill.trim().toLowerCase())) {
      intersection.push(skill);
    } else {
      difference.push(skill);
    }
  });

  const percentage =
    requiredSkills.length === 0
      ? 100
      : Math.round((intersection.length / requiredSkills.length) * 100);

  return { intersection, difference, percentage };
}
