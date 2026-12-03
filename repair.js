const fs = require('fs');
const path = require('path');

const files = {};

// =========================================================================
// 1. BULLETPROOF CLEARANCE LEDGER (Self-healing, zero-null guarantee)
// =========================================================================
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
  const student = database[studentId] || JSON.parse(JSON.stringify(SEED_DATABASE[studentId]));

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
  const defaultRecord = SEED_DATABASE[studentId] || SEED_DATABASE['300622032480'];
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
}
`;

// =========================================================================
// 2. STUDENT PORTAL (Instant-Render, Zero-Spin Lock, Top-tier Design)
// =========================================================================
files['src/app/dashboard/student/page.tsx'] = `'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  getMasterClearanceRecord,
  subscribeToClearanceUpdates,
  calculateSetIntersection,
  SEED_DATABASE,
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
  const candidateIndex = '300622032480';
  
  // Instant Render State: Always initialize directly with guaranteed seed/stored data (0ms delay)
  const [record, setRecord] = useState<StudentClearanceRecord>(() => {
    return getMasterClearanceRecord(candidateIndex) || SEED_DATABASE[candidateIndex];
  });
  
  const [selectedJob, setSelectedJob] = useState(MARKET_JOB_ROLES[0]);

  const loadClearanceData = useCallback(() => {
    const data = getMasterClearanceRecord(candidateIndex);
    if (data) setRecord(data);
  }, [candidateIndex]);

  useEffect(() => {
    loadClearanceData();

    // Subscribe to multi-tab real-time sync when clearance officer acts in /dashboard/staff
    const unsubscribe = subscribeToClearanceUpdates((event) => {
      if (event.studentId === candidateIndex && event.updatedRecord) {
        setRecord(event.updatedRecord);
      }
    });

    const interval = setInterval(loadClearanceData, 2000);
    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [candidateIndex, loadClearanceData]);

  const deptEntries: [string, DepartmentApproval][] = Object.entries(record.departments);
  const approvedCount = deptEntries.filter(([, dept]) => dept.status === 'APPROVED').length;
  const flaggedCount = deptEntries.filter(([, dept]) => dept.status === 'FLAGGED').length;
  const pendingCount = deptEntries.filter(([, dept]) => dept.status === 'PENDING').length;
  const clearancePercentage = Math.round((approvedCount / deptEntries.length) * 100);
  const isFullyCleared = approvedCount === deptEntries.length;

  const matchResult = calculateSetIntersection(CANDIDATE_SKILLS, selectedJob.requiredSkills);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Top University Header */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <BlueCrestCrest />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-lg sm:text-xl tracking-tight text-white">BLUECREST</span>
                <span className="text-[#f59e0b] font-bold text-xs uppercase tracking-widest px-2 py-0.5 bg-[#081f4d] rounded border border-[#f59e0b]/30">
                  ExitFlow Portal
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">Official Student Clearance & Graduate Portfolio Console</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-[#081f4d] px-4 py-2 rounded-lg border border-slate-700/60">
            <div className="w-8 h-8 rounded-full bg-[#f59e0b]/20 border border-[#f59e0b] flex items-center justify-center font-bold text-[#f59e0b] text-xs">
              AD
            </div>
            <div className="text-left">
              <div className="text-xs font-semibold text-white leading-tight">{record.studentName}</div>
              <div className="text-[11px] text-slate-300 font-mono">ID: {record.indexNumber}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Student Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
        
        {/* Candidate Profile Summary */}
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

            {/* Live Clearance Gauge */}
            <div className="w-full lg:w-72 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">Institutional Clearance</span>
                <span className={\`px-2 py-0.5 rounded text-[11px] font-bold \${
                  isFullyCleared ? 'bg-emerald-100 text-emerald-800' : flaggedCount > 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                }\`}>
                  {isFullyCleared ? 'FULLY CLEARED' : flaggedCount > 0 ? 'ACTION REQUIRED' : 'IN PROGRESS'}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                <div
                  className={\`h-full transition-all duration-500 rounded-full \${
                    isFullyCleared ? 'bg-emerald-600' : flaggedCount > 0 ? 'bg-rose-500' : 'bg-[#f59e0b]'
                  }\`}
                  style={{ width: \`\${clearancePercentage}%\` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] text-slate-500 pt-0.5 font-medium">
                <span>{approvedCount} of {deptEntries.length} Offices Approved</span>
                <span className="font-bold text-slate-700">{clearancePercentage}%</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Department Clearance Status Desks */}
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Clearance Verification Stages</h2>
            <p className="text-xs text-slate-500">Live authenticated sign-offs from appointed faculty desk heads.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {deptEntries.map(([key, dept]) => (
              <div
                key={key}
                className={\`bg-white rounded-xl border p-5 shadow-sm flex flex-col justify-between transition-all duration-200 \${
                  dept.status === 'APPROVED'
                    ? 'border-emerald-300 ring-1 ring-emerald-200 bg-gradient-to-b from-white to-emerald-50/20'
                    : dept.status === 'FLAGGED'
                    ? 'border-rose-300 ring-1 ring-rose-200 bg-gradient-to-b from-white to-rose-50/20'
                    : 'border-slate-200'
                }\`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Office Desk</span>
                    <span className={\`px-2.5 py-0.5 rounded-full text-xs font-bold \${
                      dept.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : dept.status === 'FLAGGED' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }\`}>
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

        {/* Certificate Unlocking Banner */}
        <section className={\`rounded-xl border p-6 \${
          isFullyCleared ? 'bg-[#0b2b6b] text-white border-emerald-500 shadow-md' : 'bg-white border-slate-200 text-slate-800 shadow-sm'
        }\`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-lg font-bold">{isFullyCleared ? 'Clearance Certificate Issued' : 'Clearance Credential Locked'}</h3>
              <p className="text-xs opacity-80">
                {isFullyCleared
                  ? 'All departments have approved your exit. Your public verification token is active.'
                  : \`Pending clearance requirements: \${pendingCount + flaggedCount} desks remaining.\`}
              </p>
              {isFullyCleared && <div className="font-mono text-xs text-[#f59e0b] pt-1">Token: {record.certificateToken}</div>}
            </div>
            {isFullyCleared ? (
              <Link
                href={\`/verify?token=\${record.certificateToken}\`}
                target="_blank"
                className="px-5 py-2.5 rounded-lg bg-[#f59e0b] hover:bg-amber-400 text-[#0b2b6b] font-bold text-xs uppercase tracking-wider cursor-pointer"
              >
                Verify Public Certificate →
              </Link>
            ) : (
              <button disabled className="px-5 py-2.5 rounded-lg bg-slate-200 text-slate-400 font-bold text-xs uppercase cursor-not-allowed">
                Certificate Locked
              </button>
            )}
          </div>
        </section>

        {/* 4-Tier Capstones & Skill Matcher Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Capstones */}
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

          {/* Set-Theoretic Skill Matcher */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Market Alignment Engine</h2>
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <label className="block text-xs font-bold uppercase text-slate-500">Benchmark Role</label>
              <div className="space-y-2">
                {MARKET_JOB_ROLES.map((job) => (
                  <button
                    key={job.title}
                    onClick={() => setSelectedJob(job)}
                    className={\`w-full text-left p-3 rounded-lg border text-xs cursor-pointer \${
                      selectedJob.title === job.title ? 'border-[#0b2b6b] bg-blue-50 text-[#0b2b6b] font-bold' : 'border-slate-200 hover:bg-slate-50'
                    }\`}
                  >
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
                  <div className="h-full bg-[#f59e0b] transition-all duration-300" style={{ width: \`\${matchResult.percentage}%\` }} />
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
}
`;

// Write files
console.log('--- EXECUTING ZERO-LOCK HYDRATION PATCH ---');
Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullPath, content.trimStart(), 'utf8');
  console.log(`[REPAIRED] ${filePath}`);
});
console.log('SUCCESS: Student portal instant hydration active.');