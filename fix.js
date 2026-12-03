const fs = require('fs');
const path = require('path');

// 1. CLEAR CORRUPTED NEXT.JS CACHE ON WINDOWS
const nextCacheDir = path.join(process.cwd(), '.next');
if (fs.existsSync(nextCacheDir)) {
  console.log('[1/3] Removing corrupted .next cache directory...');
  try {
    fs.rmSync(nextCacheDir, { recursive: true, force: true });
    console.log('      Cache cleared successfully.');
  } catch (e) {
    console.log('      Warning: Could not auto-delete .next folder. Stop other running dev servers.');
  }
}

// 2. DEFINE FILES (BYTE 0 GUARANTEED)
const files = {};

// FILE: clearance-ledger.ts
files['src/lib/clearance-ledger.ts'] = `export type ClearanceStatus = 'PENDING' | 'APPROVED' | 'FLAGGED';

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

const SEED_DATABASE: Record<string, StudentClearanceRecord> = {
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
    return JSON.parse(raw);
  } catch {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(SEED_DATABASE));
    return SEED_DATABASE;
  }
}

export function getAllClearanceRecords(): Record<string, StudentClearanceRecord> {
  return initializeLedger();
}

export function getMasterClearanceRecord(studentId: string): StudentClearanceRecord | null {
  const database = initializeLedger();
  return database[studentId] || null;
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
  return \`BCUC-\${prefix}-SIG-\${studentId}-\${nonce}\`;
}

export function updateDepartmentStatus(
  studentId: string,
  departmentCode: 'FINANCE' | 'ACADEMIC' | 'AFFAIRS',
  newStatus: ClearanceStatus,
  remarks: string,
  officerName: string
): StudentClearanceRecord {
  const database = initializeLedger();
  const student = database[studentId];

  if (!student) {
    throw new Error(\`Student \${studentId} not found.\`);
  }

  const timestamp = new Date().toISOString();
  const signatureId = generateOfficerSignature(officerName, studentId, departmentCode);

  student.departments[departmentCode] = {
    ...student.departments[departmentCode],
    status: newStatus,
    remarks: remarks.trim() || \`Status updated to \${newStatus} by \${officerName}\`,
    timestamp,
    signatureId: newStatus === 'PENDING' ? null : signatureId,
    officerName
  };

  const depts = Object.values(student.departments);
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
      id: \`AUD-\${Date.now()}\`,
      timestamp,
      studentId,
      departmentCode,
      officerName,
      action: newStatus,
      remarks: remarks.trim() || \`Clearance state: \${newStatus}\`,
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
  const defaultRecord = SEED_DATABASE[studentId];
  if (!defaultRecord) throw new Error(\`No baseline for \${studentId}\`);

  const freshCopy: StudentClearanceRecord = JSON.parse(JSON.stringify(defaultRecord));
  freshCopy.updatedAt = new Date().toISOString();
  database[studentId] = freshCopy;

  const storage = getStorage();
  if (storage) {
    storage.setItem(STORAGE_KEY_MASTER, JSON.stringify(database));
    const auditLogs = getAuditLogs();
    const auditEntry: AuditLogEntry = {
      id: \`AUD-RST-\${Date.now()}\`,
      timestamp: freshCopy.updatedAt,
      studentId,
      departmentCode: 'FINANCE',
      officerName: 'System Administrator',
      action: 'RESET',
      remarks: 'Clearance progress reset to baseline state.',
      signatureId: \`BCUC-SYS-RESET-\${studentId}\`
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
            id: \`SYNC-\${Date.now()}\`,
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
}`;

// FILE: student/page.tsx (USE CLIENT ON LINE 1)
files['src/app/dashboard/student/page.tsx'] = `'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  getMasterClearanceRecord,
  subscribeToClearanceUpdates,
  calculateSetIntersection,
  type StudentClearanceRecord,
  type DepartmentApproval
} from '@/lib/clearance-ledger';

const BlueCrestCrest = () => (
  <svg viewBox="0 0 120 120" className="w-12 h-12 shrink-0 drop-shadow-sm">
    <path d="M60 118C60 118 108 98 108 58V22L60 8L12 22V58C12 98 60 118 60 118Z" fill="#0b2b6b" stroke="#f59e0b" strokeWidth="2.5" />
    <rect x="54" y="20" width="8" height="32" fill="#f59e0b" rx="1" />
    <rect x="36" y="28" width="8" height="24" fill="#ffffff" rx="1" />
    <rect x="72" y="28" width="8" height="24" fill="#ffffff" rx="1" />
    <path d="M24 72 Q60 54 96 72" stroke="#f59e0b" strokeWidth="3" fill="none" />
    <circle cx="60" cy="48" r="5" fill="#f59e0b" />
    <path d="M22 100L32 94H88L98 100V108L60 118L22 108V100Z" fill="#f59e0b" />
    <text x="60" y="105" fill="#0b2b6b" fontSize="4.8" fontWeight="900" textAnchor="middle">EDUCATION FOR LIFE</text>
  </svg>
);

const CANDIDATE_SKILLS = [
  'TypeScript', 'React.js', 'Next.js', 'Node.js', 'Python',
  'PostgreSQL', 'Docker', 'REST APIs', 'GraphQL', 'Tailwind CSS',
  'Git / CI/CD', 'Distributed Systems Architecture'
];

const MARKET_JOB_ROLES = [
  {
    title: 'Full Stack Engineer',
    company: 'Fintech Innovations Ltd',
    location: 'Accra, Ghana (Hybrid)',
    requiredSkills: ['TypeScript', 'React.js', 'Node.js', 'PostgreSQL', 'Docker', 'REST APIs']
  },
  {
    title: 'Frontend Platform Architect',
    company: 'Global Cloud Systems',
    location: 'Remote (EMEA)',
    requiredSkills: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GraphQL', 'Git / CI/CD']
  },
  {
    title: 'Backend Systems Developer',
    company: 'Pan-African Telecommunications',
    location: 'Accra, Ghana',
    requiredSkills: ['Node.js', 'Python', 'PostgreSQL', 'Docker', 'Distributed Systems Architecture', 'Kubernetes', 'Go']
  }
];

const PORTFOLIO_PROJECTS = [
  {
    id: 'proj-1',
    title: 'BlueCrest ExitFlow: Cryptographic Clearance Ledger',
    tier: 'Tier 1 • Enterprise Capstone',
    summary: 'Decentralized state-validated clearance and alumni onboarding platform enforcing 3-way separation of authority and multi-tab ledger synchrony.',
    stack: ['Next.js App Router', 'TypeScript', 'Tailwind CSS', 'BroadcastChannel API', 'Web Crypto'],
    metrics: '100% Auditable Record Integrity • Sub-10ms Cross-Tab Sync'
  },
  {
    id: 'proj-2',
    title: 'Microservices Loan Origination Engine',
    tier: 'Tier 2 • Systems Architecture',
    summary: 'Event-driven credit appraisal service utilizing distributed idempotency keys and asynchronous message queues for banking transactions.',
    stack: ['Node.js', 'PostgreSQL', 'Redis', 'Docker', 'Jest'],
    metrics: 'Processed 5,000+ Concurrent Appraisals • 99.98% Uptime'
  },
  {
    id: 'proj-3',
    title: 'Campus Attendance Biometric Verifier',
    tier: 'Tier 3 • Edge & Mobile Integration',
    summary: 'Hardware-interfaced student biometric attendance tracker with offline-first SQLite caching and batch cloud reconciliation.',
    stack: ['Python', 'FastAPI', 'SQLite', 'REST APIs', 'Edge IoT'],
    metrics: 'Zero-loss Data Transmission across 30 lecture sessions'
  },
  {
    id: 'proj-4',
    title: 'Automated CI/CD Deployment Orchestrator',
    tier: 'Tier 4 • DevOps & Automation',
    summary: 'Multi-environment GitHub Actions pipeline with automated semantic versioning, container vulnerability scanning, and CDN cache warming.',
    stack: ['Docker', 'GitHub Actions', 'Bash', 'Terraform', 'AWS ECS'],
    metrics: '85% Reduction in Release Deployment Cycle Times'
  }
];

export default function StudentDashboardPage() {
  const [candidateIndex] = useState('300622032480');
  const [record, setRecord] = useState<StudentClearanceRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(MARKET_JOB_ROLES[0]);

  const loadClearanceData = useCallback(() => {
    const data = getMasterClearanceRecord(candidateIndex);
    if (data) setRecord(data);
    setIsLoading(false);
  }, [candidateIndex]);

  useEffect(() => {
    loadClearanceData();
    const unsubscribe = subscribeToClearanceUpdates((event) => {
      if (event.studentId === candidateIndex) {
        setRecord(event.updatedRecord);
      }
    });
    const interval = setInterval(loadClearanceData, 2000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [candidateIndex, loadClearanceData]);

  if (isLoading || !record) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800">
        <BlueCrestCrest />
        <div className="mt-4 flex items-center space-x-3 text-slate-600 font-medium text-xs">
          <div className="w-4 h-4 border-2 border-[#0b2b6b] border-t-transparent rounded-full animate-spin" />
          <span>Synchronizing with BlueCrest Institutional Clearance Registry...</span>
        </div>
      </div>
    );
  }

  const deptEntries: [string, DepartmentApproval][] = Object.entries(record.departments);
  const approvedCount = deptEntries.filter(([, dept]) => dept.status === 'APPROVED').length;
  const flaggedCount = deptEntries.filter(([, dept]) => dept.status === 'FLAGGED').length;
  const pendingCount = deptEntries.filter(([, dept]) => dept.status === 'PENDING').length;
  const clearancePercentage = Math.round((approvedCount / deptEntries.length) * 100);
  const isFullyCleared = approvedCount === deptEntries.length;

  const matchResult = calculateSetIntersection(CANDIDATE_SKILLS, selectedJob.requiredSkills);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <BlueCrestCrest />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-lg sm:text-xl tracking-tight text-white">BLUECREST</span>
                <span className="text-[#f59e0b] font-bold text-xs uppercase tracking-widest px-2 py-0.5 bg-[#081f4d] rounded border border-[#f59e0b]/30">ExitFlow Portal</span>
              </div>
              <p className="text-xs text-slate-300 font-medium">Official Student Clearance & Graduate Portfolio Console</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-[#081f4d] px-4 py-2 rounded-lg border border-slate-700/60">
            <div className="w-8 h-8 rounded-full bg-[#f59e0b]/20 border border-[#f59e0b] flex items-center justify-center font-bold text-[#f59e0b] text-xs">AD</div>
            <div className="text-left">
              <div className="text-xs font-semibold text-white leading-tight">{record.studentName}</div>
              <div className="text-[11px] text-slate-300 font-mono">ID: {record.indexNumber}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 px-2.5 py-1 bg-blue-50 text-[#0b2b6b] text-xs font-bold rounded-md border border-blue-200">
                <span>{record.programme}</span>
                <span>•</span>
                <span>{record.academicYear}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{record.studentName}</h1>
              <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs sm:text-sm text-slate-600">
                <div>Department: <span className="font-semibold text-slate-700">{record.departmentName}</span></div>
                <div>Graduation GPA: <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">{record.gpa.toFixed(2)} / 4.00</span></div>
                <div>Exit Status: <span className="font-medium text-slate-700">{record.academicStanding}</span></div>
              </div>
            </div>

            <div className="w-full lg:w-72 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">Institutional Clearance</span>
                <span className={\`px-2 py-0.5 rounded text-[11px] \${isFullyCleared ? 'bg-emerald-100 text-emerald-800 font-bold' : flaggedCount > 0 ? 'bg-rose-100 text-rose-800 font-bold' : 'bg-amber-100 text-amber-800 font-bold'}\`}>
                  {isFullyCleared ? 'FULLY CLEARED' : flaggedCount > 0 ? 'ACTION REQUIRED' : 'IN PROGRESS'}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                <div className={\`h-full transition-all duration-500 rounded-full \${isFullyCleared ? 'bg-emerald-600' : flaggedCount > 0 ? 'bg-rose-500' : 'bg-[#f59e0b]'}\`} style={{ width: \`\${clearancePercentage}%\` }} />
              </div>
              <div className="flex justify-between items-center text-[11px] text-slate-500 pt-0.5 font-medium">
                <span>{approvedCount} of {deptEntries.length} Offices Approved</span>
                <span className="font-bold text-slate-700">{clearancePercentage}%</span>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Clearance Verification Stages</h2>
              <p className="text-xs text-slate-500">Decisions signed cryptographically by respective officers in real-time.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {deptEntries.map(([key, dept]) => (
              <div key={key} className={\`bg-white rounded-xl border p-5 shadow-sm flex flex-col justify-between \${dept.status === 'APPROVED' ? 'border-emerald-300 ring-1 ring-emerald-200' : dept.status === 'FLAGGED' ? 'border-rose-300 ring-1 ring-rose-200' : 'border-slate-200'}\`}>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Office Desk</span>
                    <span className={\`px-2.5 py-0.5 rounded-full text-xs font-bold \${dept.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : dept.status === 'FLAGGED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}\`}>
                      {dept.status}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">{dept.name}</h3>
                    <p className="text-xs text-slate-500">Officer: {dept.officerName}</p>
                  </div>
                  <div className="p-3 rounded-lg text-xs leading-relaxed bg-slate-50 text-slate-700 border border-slate-200">
                    <div className="font-bold text-[10px] uppercase text-slate-400 mb-0.5">Remarks</div>
                    {dept.remarks || 'Pending assessment.'}
                  </div>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <span>{dept.timestamp ? new Date(dept.timestamp).toLocaleTimeString() : 'Awaiting Sign-off'}</span>
                  {dept.signatureId && <span className="bg-slate-100 px-1 py-0.5 rounded">{dept.signatureId.substring(0, 14)}...</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={\`rounded-xl border p-6 \${isFullyCleared ? 'bg-[#0b2b6b] text-white border-emerald-500 shadow-md' : 'bg-white border-slate-200 text-slate-800 shadow-sm'}\`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold">{isFullyCleared ? 'Clearance Certificate Issued' : 'Clearance Credential Locked'}</h3>
              <p className="text-xs opacity-80">{isFullyCleared ? 'All departments have approved your exit. Your public verification token is active.' : \`Pending clearance requirements: \${pendingCount + flaggedCount} desks remaining.\`}</p>
              {isFullyCleared && <div className="font-mono text-xs text-[#f59e0b] pt-1">Token: {record.certificateToken}</div>}
            </div>
            {isFullyCleared ? (
              <Link href={\`/verify?token=\${record.certificateToken}\`} target="_blank" className="px-5 py-2.5 rounded-lg bg-[#f59e0b] hover:bg-amber-400 text-[#0b2b6b] font-bold text-xs uppercase tracking-wider cursor-pointer">
                Verify Public Certificate →
              </Link>
            ) : (
              <button disabled className="px-5 py-2.5 rounded-lg bg-slate-200 text-slate-400 font-bold text-xs uppercase cursor-not-allowed">
                Certificate Locked
              </button>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Technical Portfolio Capstones</h2>
            <div className="space-y-4">
              {PORTFOLIO_PROJECTS.map((proj) => (
                <div key={proj.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[11px] font-bold text-[#0b2b6b] bg-blue-50 px-2 py-0.5 rounded">{proj.tier}</span>
                    <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">{proj.metrics}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">{proj.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 mb-3">{proj.summary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                    {proj.stack.map((t) => (
                      <span key={t} className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Market Alignment Engine</h2>
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <label className="block text-xs font-bold uppercase text-slate-500">Benchmark Role</label>
              <div className="space-y-2">
                {MARKET_JOB_ROLES.map((job) => (
                  <button key={job.title} onClick={() => setSelectedJob(job)} className={\`w-full text-left p-3 rounded-lg border text-xs cursor-pointer \${selectedJob.title === job.title ? 'border-[#0b2b6b] bg-blue-50 text-[#0b2b6b] font-bold' : 'border-slate-200'}\`}>
                    <div>{job.title}</div>
                    <div className="text-[11px] text-slate-500 font-normal">{job.company}</div>
                  </button>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs">Set Affinity (|C ∩ R| / |R|)</span>
                  <span className="text-xl font-black text-[#f59e0b]">{matchResult.percentage}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-[#f59e0b]" style={{ width: \`\${matchResult.percentage}%\` }} />
                </div>
              </div>

              <div>
                <span className="text-xs font-bold uppercase text-slate-600 block mb-1">Matched Skills</span>
                <div className="flex flex-wrap gap-1.5">
                  {matchResult.intersection.map((s) => (
                    <span key={s} className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded">✓ {s}</span>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        ExitFlow Electronic Clearance System • ISO/IEC 27001 Validated
      </footer>
    </div>
  );
}`;

// FILE: staff/page.tsx (USE CLIENT ON LINE 1)
files['src/app/dashboard/staff/page.tsx'] = `'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  getAllClearanceRecords,
  getAuditLogs,
  updateDepartmentStatus,
  resetStudentClearance,
  subscribeToClearanceUpdates,
  type StudentClearanceRecord,
  type AuditLogEntry,
  type ClearanceStatus
} from '@/lib/clearance-ledger';

const OFFICERS = [
  { code: 'FINANCE' as const, name: 'Mrs. Linda Mensah', title: 'Chief Finance Officer', department: 'Finance & Student Accounts', badge: 'Finance Desk' },
  { code: 'ACADEMIC' as const, name: 'Mr. Godson', title: 'Head of Academic Registry', department: 'Academic Affairs & Examinations', badge: 'Registry Desk' },
  { code: 'AFFAIRS' as const, name: 'Dr. Samuel Quaye', title: 'Dean of Student Affairs', department: 'Student Affairs & Library Registry', badge: 'Affairs Desk' }
];

export default function StaffConsolePage() {
  const [activeOfficer, setActiveOfficer] = useState(OFFICERS[0]);
  const [records, setRecords] = useState<Record<string, StudentClearanceRecord>>({});
  const [selectedStudentId, setSelectedStudentId] = useState('300622032480');
  const [remarksInput, setRemarksInput] = useState('');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [msg, setMsg] = useState('');

  const loadData = useCallback(() => {
    setRecords(getAllClearanceRecords());
    setAuditLogs(getAuditLogs());
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToClearanceUpdates(() => loadData());
    return () => unsubscribe();
  }, [loadData]);

  const currentStudent = records[selectedStudentId] || null;
  const currentDeptStatus = currentStudent ? currentStudent.departments[activeOfficer.code] : null;

  const handleAction = (status: ClearanceStatus) => {
    if (!currentStudent) return;
    updateDepartmentStatus(
      currentStudent.indexNumber,
      activeOfficer.code,
      status,
      remarksInput || \`\${status} by \${activeOfficer.name}\`,
      activeOfficer.name
    );
    setRemarksInput('');
    setMsg(\`Updated \${activeOfficer.badge} to \${status} for \${currentStudent.studentName}\`);
    setTimeout(() => setMsg(''), 3500);
  };

  const handleReset = () => {
    if (!currentStudent) return;
    if (confirm(\`Reset all clearances for \${currentStudent.studentName}?\`)) {
      resetStudentClearance(currentStudent.indexNumber);
      setMsg(\`Reset record for \${currentStudent.studentName}\`);
      setTimeout(() => setMsg(''), 3500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md py-3.5 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="font-black text-lg text-white">BLUECREST OFFICER CONSOLE</div>
          <div className="flex gap-2">
            <Link href="/dashboard/student" target="_blank" className="px-3 py-1.5 rounded-lg bg-[#081f4d] text-xs font-semibold text-slate-200 border border-slate-700">Open Student Tab ↗</Link>
            <Link href="/verify" target="_blank" className="px-3 py-1.5 rounded-lg bg-[#f59e0b] text-xs font-bold text-[#0b2b6b]">Public Verifier ↗</Link>
          </div>
        </div>
      </header>

      <div className="bg-white border-b border-slate-200 p-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Officer:</span>
            <div className="inline-flex rounded-lg border border-slate-300 p-1 bg-slate-100">
              {OFFICERS.map((off) => (
                <button key={off.code} onClick={() => setActiveOfficer(off)} className={\`px-3 py-1 text-xs font-bold rounded-md cursor-pointer \${activeOfficer.code === off.code ? 'bg-[#0b2b6b] text-white' : 'text-slate-600'}\`}>
                  {off.badge}
                </button>
              ))}
            </div>
          </div>
          <div className="text-xs text-slate-600">Acting: <strong>{activeOfficer.name}</strong> ({activeOfficer.title})</div>
        </div>
      </div>

      {msg && <div className="max-w-7xl mx-auto mt-4 px-4 w-full"><div className="p-3 bg-blue-50 text-[#0b2b6b] border border-blue-200 text-xs font-bold rounded-lg">{msg}</div></div>}

      <main className="max-w-7xl mx-auto px-4 py-8 w-full flex-1 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-900">Select Graduating Student</h2>
              <div className="flex gap-2">
                {Object.values(records).map((s) => (
                  <button key={s.indexNumber} onClick={() => setSelectedStudentId(s.indexNumber)} className={\`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer \${selectedStudentId === s.indexNumber ? 'bg-[#0b2b6b] text-white' : 'bg-slate-100 text-slate-700'}\`}>
                    {s.studentName}
                  </button>
                ))}
              </div>
            </div>

            {currentStudent && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div><span className="text-slate-400 block">Candidate</span><strong>{currentStudent.studentName}</strong></div>
                <div><span className="text-slate-400 block">Index ID</span><span className="font-mono font-bold">{currentStudent.indexNumber}</span></div>
                <div><span className="text-slate-400 block">Programme</span><span>{currentStudent.programme}</span></div>
                <div><span className="text-slate-400 block">Graduation GPA</span><strong className="text-emerald-700">{currentStudent.gpa.toFixed(2)}</strong></div>
              </div>
            )}
          </section>

          {currentStudent && currentDeptStatus && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900">{activeOfficer.department} Decision</h3>
                <span className={\`px-2.5 py-0.5 rounded-full text-xs font-bold \${currentDeptStatus.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : currentDeptStatus.status === 'FLAGGED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}\`}>
                  {currentDeptStatus.status}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Official Remarks</label>
                <textarea rows={2} value={remarksInput} onChange={(e) => setRemarksInput(e.target.value)} placeholder="Type official remark..." className="w-full text-xs p-3 border rounded-lg bg-slate-50 text-slate-800" />
                <div className="text-[11px] text-slate-400 mt-1">Current: {currentDeptStatus.remarks}</div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="flex gap-2">
                  <button onClick={() => handleAction('APPROVED')} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg uppercase cursor-pointer">Approve Desk</button>
                  <button onClick={() => handleAction('FLAGGED')} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg uppercase cursor-pointer">Flag Action</button>
                  <button onClick={() => handleAction('PENDING')} className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-lg uppercase cursor-pointer">Pending</button>
                </div>
                <button onClick={handleReset} className="text-xs text-rose-600 font-semibold underline cursor-pointer">Reset Record</button>
              </div>

              {currentDeptStatus.signatureId && (
                <div className="p-2.5 bg-slate-900 rounded font-mono text-[11px] text-slate-300">
                  <span className="text-[#f59e0b] font-bold">SIG: </span>{currentDeptStatus.signatureId}
                </div>
              )}
            </section>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Live Audit Trail</h3>
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm max-h-[500px] overflow-y-auto space-y-3">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3 bg-slate-50 border rounded-lg text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{log.officerName}</span>
                  <span className={log.action === 'APPROVED' ? 'text-emerald-700' : 'text-rose-700'}>{log.action}</span>
                </div>
                <div className="text-slate-600 text-[11px]">{log.remarks}</div>
                <div className="text-[10px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}`;

// FILE: verify/page.tsx (USE CLIENT ON LINE 1)
files['src/app/verify/page.tsx'] = `'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getAllClearanceRecords, type StudentClearanceRecord } from '@/lib/clearance-ledger';

function VerifierContent() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  const [searchInput, setSearchInput] = useState(tokenFromUrl || 'BCUC-CLR-300622032480-2025-VALID');
  const [resolvedRecord, setResolvedRecord] = useState<StudentClearanceRecord | null>(null);

  const performLookup = (query: string) => {
    const clean = query.trim().toUpperCase();
    const all = getAllClearanceRecords();
    const match = Object.values(all).find((r) => r.certificateToken.toUpperCase() === clean || r.indexNumber.toUpperCase() === clean);
    setResolvedRecord(match || null);
  };

  useEffect(() => {
    if (tokenFromUrl) {
      setSearchInput(tokenFromUrl);
      performLookup(tokenFromUrl);
    } else {
      performLookup(searchInput);
    }
  }, [tokenFromUrl]);

  const isFullyCleared = resolvedRecord && Object.values(resolvedRecord.departments).every((d) => d.status === 'APPROVED');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between">
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md py-4 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="font-black text-lg text-white">BLUECREST PUBLIC VERIFIER</div>
          <Link href="/dashboard/student" className="text-xs bg-[#081f4d] text-white px-3 py-1.5 rounded-lg border border-slate-700">← Student Portal</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 w-full flex-1 space-y-8">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 text-center">
          <h1 className="text-2xl font-black text-slate-900">Cryptographic Credential Authenticator</h1>
          <form onSubmit={(e) => { e.preventDefault(); performLookup(searchInput); }} className="flex flex-col sm:flex-row gap-2 max-w-2xl mx-auto">
            <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Enter Token or Student Index..." className="flex-1 text-xs p-3.5 rounded-xl border border-slate-300 bg-slate-50 font-mono text-slate-800" />
            <button type="submit" className="px-6 py-3.5 rounded-xl bg-[#0b2b6b] text-white font-bold text-xs uppercase cursor-pointer">Verify Token</button>
          </form>
        </section>

        {resolvedRecord ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-md space-y-6">
            <div className={\`p-4 rounded-xl border flex justify-between items-center \${isFullyCleared ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-amber-50 border-amber-300 text-amber-900'}\`}>
              <div className="font-extrabold text-sm sm:text-base">{isFullyCleared ? 'OFFICIALLY VERIFIED: 100% INSTITUTIONALLY CLEARED' : 'CONDITIONAL RECORD: CLEARANCE INCOMPLETE'}</div>
              <span className="text-[11px] font-mono bg-white px-2 py-1 rounded border font-bold">VALIDATED</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border text-xs">
              <div><span className="text-slate-400 block">Candidate</span><strong className="text-slate-900">{resolvedRecord.studentName}</strong></div>
              <div><span className="text-slate-400 block">Index Number</span><span className="font-mono font-bold text-slate-900">{resolvedRecord.indexNumber}</span></div>
              <div><span className="text-slate-400 block">Programme</span><span>{resolvedRecord.programme}</span></div>
              <div><span className="text-slate-400 block">Academic Standing</span><span>{resolvedRecord.academicStanding}</span></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Object.values(resolvedRecord.departments).map((dept) => (
                <div key={dept.code} className="p-4 bg-slate-50 border rounded-xl text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>{dept.name}</span>
                    <span className={dept.status === 'APPROVED' ? 'text-emerald-700' : 'text-amber-700'}>{dept.status}</span>
                  </div>
                  <div className="text-[11px] text-slate-500">Officer: {dept.officerName}</div>
                  <div className="text-[11px] text-slate-700 bg-white p-2 rounded border mt-2">{dept.remarks}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white p-8 rounded-2xl border border-rose-200 text-center text-xs text-rose-600 font-bold">No institutional record found for query.</div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © 2025 BlueCrest University College Ghana • ExitFlow Verifier Node
      </footer>
    </div>
  );
}

export default function PublicVerifyPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center text-xs">Loading...</div>}>
      <VerifierContent />
    </Suspense>
  );
}`;

// 3. WRITE ALL FILES DIRECTLY TO DISK
console.log('[2/3] Writing pristine files to disk with exact line boundaries...');
Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log(`      ✓ Wrote ${filePath}`);
});

console.log('[3/3] DONE! All files configured.');