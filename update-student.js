const fs = require('fs');
const path = require('path');

const targetFile = path.join(process.cwd(), 'src/app/dashboard/student/page.tsx');

const studentCode = `'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  getMasterClearanceRecord,
  subscribeToClearanceUpdates,
  calculateSetIntersection,
  SEED_DATABASE,
  type StudentClearanceRecord,
  type DepartmentApproval
} from '@/lib/clearance-ledger';

// ==========================================
// INSTITUTIONAL ASSETS & NATIVE SVGS
// ==========================================

const BlueCrestCrest = () => (
  <svg viewBox="0 0 120 120" className="w-12 h-12 shrink-0 drop-shadow-md" aria-label="BlueCrest University College Crest">
    <path
      d="M60 118C60 118 108 98 108 58V22L60 8L12 22V58C12 98 60 118 60 118Z"
      fill="#0b2b6b"
      stroke="#f59e0b"
      strokeWidth="2.5"
    />
    <rect x="54" y="20" width="8" height="32" fill="#f59e0b" rx="1" />
    <rect x="36" y="28" width="8" height="24" fill="#ffffff" rx="1" />
    <rect x="72" y="28" width="8" height="24" fill="#ffffff" rx="1" />
    <path d="M24 72 Q60 54 96 72" stroke="#f59e0b" strokeWidth="3" fill="none" />
    <circle cx="60" cy="48" r="5" fill="#f59e0b" />
    <path d="M22 100L32 94H88L98 100V108L60 118L22 108V100Z" fill="#f59e0b" />
    <text x="60" y="105" fill="#0b2b6b" fontSize="4.8" fontWeight="900" textAnchor="middle" letterSpacing="0.05em">
      EDUCATION FOR LIFE
    </text>
  </svg>
);

const Icons = {
  Check: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  Clock: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  AlertTriangle: () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  Lock: () => (
    <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
  ),
  ExternalLink: () => (
    <svg className="w-4 h-4 ml-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
  ),
  Building: () => (
    <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
  Fingerprint: () => (
    <svg className="w-4 h-4 text-[#f59e0b] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 004 11a7.96 7.96 0 00.99 3.868" />
    </svg>
  ),
  Download: () => (
    <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  )
};

// ==========================================
// PORTFOLIO, SKILLS & ROLES REPOSITORY
// ==========================================

const CANDIDATE_SKILLS = [
  'TypeScript', 'React.js', 'Next.js', 'Node.js', 'Python',
  'PostgreSQL', 'Docker', 'REST APIs', 'GraphQL', 'Tailwind CSS',
  'Git / CI/CD', 'Distributed Systems Architecture'
];

interface JobProfile {
  id: string;
  title: string;
  company: string;
  location: string;
  salaryBenchmark: string;
  requiredSkills: string[];
}

const MARKET_JOB_ROLES: JobProfile[] = [
  {
    id: 'job-1',
    title: 'Full Stack Software Engineer',
    company: 'Hubtel Ghana Ltd',
    location: 'Accra, Ghana (Hybrid)',
    salaryBenchmark: 'GH₵ 14,000 - 18,500 / mo',
    requiredSkills: ['TypeScript', 'React.js', 'Node.js', 'PostgreSQL', 'Docker', 'REST APIs']
  },
  {
    id: 'job-2',
    title: 'Frontend Platform Architect',
    company: 'Chipper Cash EMEA',
    location: 'Remote (West Africa)',
    salaryBenchmark: '$45,000 - $65,000 / yr',
    requiredSkills: ['React.js', 'Next.js', 'TypeScript', 'Tailwind CSS', 'GraphQL', 'Git / CI/CD']
  },
  {
    id: 'job-3',
    title: 'Distributed Systems & Cloud Engineer',
    company: 'MTN Ghana Group Technology',
    location: 'Ridge, Accra',
    salaryBenchmark: 'GH₵ 16,500 - 22,000 / mo',
    requiredSkills: ['Node.js', 'Python', 'PostgreSQL', 'Docker', 'Distributed Systems Architecture', 'Kubernetes', 'Go']
  }
];

const PORTFOLIO_PROJECTS = [
  {
    id: 'proj-1',
    tier: 'Tier 1 • Enterprise Capstone',
    tierNumber: 1,
    title: 'BlueCrest ExitFlow: Cryptographic Clearance Ledger',
    summary: 'Decentralized state-validated clearance and alumni onboarding platform enforcing 3-way separation of authority, event-driven ledger synchrony, and discrete set matching.',
    metrics: 'Sub-10ms Cross-Tab Synchrony • 100% Cryptographic Audit Trail',
    stack: ['Next.js App Router', 'TypeScript', 'Tailwind CSS', 'BroadcastChannel API', 'Web Crypto API'],
    architecture: 'Micro-Frontend Client Ledger with SHA-256 Nonce Signatures',
    githubUrl: '#',
    liveUrl: '#'
  },
  {
    id: 'proj-2',
    tier: 'Tier 2 • Systems Architecture',
    tierNumber: 2,
    title: 'Event-Driven Financial Loan Origination Engine',
    summary: 'High-throughput microservices backend utilizing distributed idempotency keys, Redis streaming queues, and relational ACID-compliant credit ledgers.',
    metrics: '5,000+ Concurrent Appraisals • 99.98% System Availability',
    stack: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'Docker', 'Jest'],
    architecture: 'Pub/Sub Worker Pipeline with Dead-Letter Message Handlers',
    githubUrl: '#',
    liveUrl: '#'
  },
  {
    id: 'proj-3',
    tier: 'Tier 3 • Edge & Mobile Integration',
    tierNumber: 3,
    title: 'Campus Attendance Biometric Edge Verifier',
    summary: 'Embedded facial and optical fingerprint biometric verification node designed with offline-first SQLite synchronization and batch ledger uploading.',
    metrics: 'Zero-loss Data Transmission across 30 lecture sessions',
    stack: ['Python', 'FastAPI', 'OpenCV', 'SQLite', 'REST APIs', 'Edge IoT'],
    architecture: 'Edge-cached biometric feature hashes with periodic cloud reconciliation',
    githubUrl: '#',
    liveUrl: '#'
  },
  {
    id: 'proj-4',
    tier: 'Tier 4 • DevOps & Automation',
    tierNumber: 4,
    title: 'Automated Zero-Downtime CI/CD Infrastructure Pipeline',
    summary: 'Production pipeline orchestrating automated semantic version tagging, container CVE security vulnerability scanning, and edge CDN cache invalidations.',
    metrics: '85% Reduction in Release Deployment Latency',
    stack: ['Docker', 'GitHub Actions', 'Terraform', 'AWS ECS', 'Bash', 'SonarQube'],
    architecture: 'Immutable multi-stage container builds with automated rollback hooks',
    githubUrl: '#',
    liveUrl: '#'
  }
];

const DESK_METADATA: Record<string, { location: string; hours: string; phone: string }> = {
  FINANCE: {
    location: 'Main Administration Block, Ground Floor, Room 102',
    hours: 'Mon - Fri: 8:30 AM - 4:30 PM',
    phone: '+233 (0) 30 224 8114'
  },
  ACADEMIC: {
    location: 'Academic Registry Wing, Second Floor, Room 204',
    hours: 'Mon - Fri: 9:00 AM - 5:00 PM',
    phone: '+233 (0) 30 224 8115'
  },
  AFFAIRS: {
    location: 'Student Hub & Library Complex, Level 1',
    hours: 'Mon - Sat: 8:00 AM - 6:00 PM',
    phone: '+233 (0) 30 224 8116'
  }
};

// ==========================================
// MAIN COMPONENT CONTROLLER
// ==========================================

export default function StudentDashboardPage() {
  const candidateIndex = '300622032480';

  // Immediate 0ms deterministic initialization
  const [record, setRecord] = useState<StudentClearanceRecord>(() => {
    return getMasterClearanceRecord(candidateIndex) || SEED_DATABASE[candidateIndex];
  });

  const [activeTab, setActiveTab] = useState<'CLEARANCE' | 'PORTFOLIO' | 'CAREER' | 'GRAD_CHECKLIST'>('CLEARANCE');
  const [selectedJob, setSelectedJob] = useState<JobProfile>(MARKET_JOB_ROLES[0]);
  const [selectedTierFilter, setSelectedTierFilter] = useState<number | 'ALL'>('ALL');
  const [isCopiedToken, setIsCopiedToken] = useState<boolean>(false);
  const [livePulse, setLivePulse] = useState<boolean>(false);

  // Synchronize state with master ledger
  const loadClearanceData = useCallback(() => {
    const data = getMasterClearanceRecord(candidateIndex);
    if (data) {
      setRecord(data);
    }
  }, [candidateIndex]);

  useEffect(() => {
    loadClearanceData();

    // Listen to real-time events published across tabs by Staff Officers
    const unsubscribe = subscribeToClearanceUpdates((event) => {
      if (event.studentId === candidateIndex && event.updatedRecord) {
        setRecord(event.updatedRecord);
        // Visual indicator when officer commits a change
        setLivePulse(true);
        setTimeout(() => setLivePulse(false), 2000);
      }
    });

    // Fallback polling ensures absolute ledger freshness
    const interval = setInterval(loadClearanceData, 2000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, [candidateIndex, loadClearanceData]);

  // Clearance Math Calculations
  const deptsObj = record?.departments || SEED_DATABASE[candidateIndex].departments;
  const deptEntries: [string, DepartmentApproval][] = Object.entries(deptsObj);
  const approvedCount = deptEntries.filter(([, dept]) => dept.status === 'APPROVED').length;
  const flaggedCount = deptEntries.filter(([, dept]) => dept.status === 'FLAGGED').length;
  const pendingCount = deptEntries.filter(([, dept]) => dept.status === 'PENDING').length;
  const clearancePercentage = Math.round((approvedCount / (deptEntries.length || 1)) * 100);
  const isFullyCleared = approvedCount === deptEntries.length && deptEntries.length > 0;

  // Discrete Set-Theoretic Skill Match Calculation
  const matchResult = useMemo(() => {
    return calculateSetIntersection(CANDIDATE_SKILLS, selectedJob.requiredSkills);
  }, [selectedJob]);

  // Filtered Capstones
  const filteredProjects = selectedTierFilter === 'ALL'
    ? PORTFOLIO_PROJECTS
    : PORTFOLIO_PROJECTS.filter((p) => p.tierNumber === selectedTierFilter);

  const handleCopyToken = () => {
    if (navigator.clipboard && record.certificateToken) {
      navigator.clipboard.writeText(record.certificateToken);
      setIsCopiedToken(true);
      setTimeout(() => setIsCopiedToken(false), 2500);
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-[#f59e0b]/30 selection:text-[#0b2b6b]">
      
      {/* Top Institutional Header */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <BlueCrestCrest />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-xl tracking-tight text-white">BLUECREST</span>
                <span className="text-[#f59e0b] font-bold text-[11px] uppercase tracking-widest px-2 py-0.5 bg-[#081f4d] rounded border border-[#f59e0b]/30">
                  ExitFlow Terminal
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                Official Student Clearance & Graduate Portfolio Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Live Ledger Connection Heartbeat */}
            <div className={\`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-300 \${
              livePulse ? 'bg-amber-400/20 text-[#f59e0b] ring-1 ring-[#f59e0b]' : 'bg-[#081f4d] text-emerald-400 border border-slate-700/60'
            }\`}>
              <span className={\`w-2 h-2 rounded-full \${livePulse ? 'bg-[#f59e0b] animate-ping' : 'bg-emerald-400 animate-pulse'}\`} />
              <span className="text-[11px] font-semibold">{livePulse ? 'SYNCING TRANSACTION...' : 'LEDGER ACTIVE'}</span>
            </div>

            {/* Candidate Identity Chip */}
            <div className="flex items-center space-x-3 bg-[#081f4d] px-3.5 py-1.5 rounded-xl border border-slate-700/60">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f59e0b] to-amber-600 flex items-center justify-center font-black text-[#0b2b6b] text-xs shadow-inner">
                AD
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-white leading-tight">{record.studentName}</div>
                <div className="text-[11px] text-slate-300 font-mono tracking-tight">ID: {record.indexNumber}</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Student Portal Shell */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-8">
        
        {/* Candidate Academic Dossier Passport */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 sm:p-7 relative overflow-hidden">
          {/* Subtle Institutional Background Shield */}
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 opacity-[0.03] pointer-events-none">
            <BlueCrestCrest />
          </div>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 bg-[#0b2b6b]/10 text-[#0b2b6b] font-bold text-xs rounded-md border border-[#0b2b6b]/20">
                  {record.programme}
                </span>
                <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold text-xs rounded-md border border-slate-200">
                  Cohort: {record.graduationCohort}
                </span>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-md border border-emerald-200 flex items-center space-x-1">
                  <span>★</span>
                  <span>{record.academicStanding}</span>
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  {record.studentName}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Matriculation Dossier: <span className="font-mono font-semibold text-slate-700">{record.indexNumber}</span> • Faculty: <span className="font-semibold text-slate-700">{record.departmentName}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-600 pt-1">
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400">Cumulative GPA:</span>
                  <span className="font-black text-sm text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-md border border-emerald-300">
                    {record.gpa.toFixed(2)} / 4.00
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400">Total Credits:</span>
                  <span className="font-bold text-slate-800">132 / 132 Credits Verified</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-400">NSS Status:</span>
                  <span className="font-semibold text-[#0b2b6b] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    NSS-GH-2025-ELIGIBLE
                  </span>
                </div>
              </div>
            </div>

            {/* Institutional Clearance Status Radial/Meter Gauge */}
            <div className="w-full lg:w-80 bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 shrink-0">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 uppercase tracking-wider text-[11px]">Clearance Authorization</span>
                <span className={\`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border \${
                  isFullyCleared
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : flaggedCount > 0
                    ? 'bg-rose-100 text-rose-800 border-rose-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }\`}>
                  {isFullyCleared ? 'FULLY CLEARED' : flaggedCount > 0 ? 'ATTENTION REQUIRED' : 'REVIEW IN PROGRESS'}
                </span>
              </div>

              <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden shadow-inner">
                <div
                  className={\`h-full transition-all duration-700 rounded-full \${
                    isFullyCleared
                      ? 'bg-emerald-600'
                      : flaggedCount > 0
                      ? 'bg-rose-500'
                      : 'bg-[#f59e0b]'
                  }\`}
                  style={{ width: \`\${clearancePercentage}%\` }}
                />
              </div>

              <div className="flex justify-between items-center text-xs font-medium text-slate-500">
                <span>{approvedCount} of {deptEntries.length} Desks Authorized</span>
                <span className="font-black text-slate-800 text-sm">{clearancePercentage}%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
          <button
            onClick={() => setActiveTab('CLEARANCE')}
            className={\`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer \${
              activeTab === 'CLEARANCE'
                ? 'bg-[#0b2b6b] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }\`}
          >
            Clearance Stages & Certificate
          </button>
          <button
            onClick={() => setActiveTab('PORTFOLIO')}
            className={\`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer \${
              activeTab === 'PORTFOLIO'
                ? 'bg-[#0b2b6b] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }\`}
          >
            4-Tier Capstone Portfolio
          </button>
          <button
            onClick={() => setActiveTab('CAREER')}
            className={\`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer \${
              activeTab === 'CAREER'
                ? 'bg-[#0b2b6b] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }\`}
          >
            Market Alignment Engine (Set Theory)
          </button>
          <button
            onClick={() => setActiveTab('GRAD_CHECKLIST')}
            className={\`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer \${
              activeTab === 'GRAD_CHECKLIST'
                ? 'bg-[#0b2b6b] text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }\`}
          >
            Graduation & NSS Exit Checklist
          </button>
        </div>

        {/* TAB 1: CLEARANCE STAGES & VERIFIABLE CREDENTIAL */}
        {activeTab === 'CLEARANCE' && (
          <div className="space-y-8">
            
            {/* Clearance Desk Cards */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                    <span>Departmental Clearance Progression</span>
                    <span className="text-xs font-normal bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      Live Multi-Tab Reactive
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Clearance sign-offs are committed by department heads using individual cryptographic key nonces.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {deptEntries.map(([key, dept]) => {
                  const isApproved = dept.status === 'APPROVED';
                  const isFlagged = dept.status === 'FLAGGED';
                  const isPending = dept.status === 'PENDING';
                  const meta = DESK_METADATA[dept.code] || {
                    location: 'BlueCrest Accra Campus Wing',
                    hours: 'Mon - Fri: 9:00 AM - 5:00 PM',
                    phone: '+233 (0) 30 224 8114'
                  };

                  return (
                    <div
                      key={key}
                      className={\`bg-white rounded-2xl border p-6 shadow-sm flex flex-col justify-between transition-all duration-300 relative overflow-hidden \${
                        isApproved
                          ? 'border-emerald-300 ring-2 ring-emerald-100 bg-gradient-to-b from-white via-white to-emerald-50/20'
                          : isFlagged
                          ? 'border-rose-300 ring-2 ring-rose-100 bg-gradient-to-b from-white via-white to-rose-50/20'
                          : 'border-slate-200'
                      }\`}
                    >
                      {/* Top Status Bar */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                            {dept.code} DESK
                          </span>
                          <span className={\`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider \${
                            isApproved
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : isFlagged
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }\`}>
                            {isApproved && <Icons.Check />}
                            {isFlagged && <Icons.AlertTriangle />}
                            {isPending && <Icons.Clock />}
                            <span className="ml-1">{dept.status}</span>
                          </span>
                        </div>

                        <h3 className="font-bold text-base text-slate-900 leading-snug">{dept.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium">
                          Officer: <strong className="text-slate-700">{dept.officerName}</strong>
                        </p>

                        {/* Location Details */}
                        <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 space-y-1">
                          <div className="flex items-center space-x-1.5">
                            <Icons.Building />
                            <span className="font-medium text-slate-700">{meta.location}</span>
                          </div>
                          <div className="text-slate-400 pl-5">Hours: {meta.hours}</div>
                        </div>

                        {/* Official Remarks Log */}
                        <div className={\`mt-3 p-3 rounded-xl text-xs leading-relaxed border \${
                          isApproved
                            ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950'
                            : isFlagged
                            ? 'bg-rose-50/70 border-rose-200 text-rose-950 font-medium'
                            : 'bg-slate-50 border-slate-200 text-slate-600'
                        }\`}>
                          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-1">
                            Officer Official Remarks
                          </div>
                          {dept.remarks || 'Pending review by authorized clearance desk officer.'}
                        </div>
                      </div>

                      {/* Cryptographic Signature Metadata */}
                      <div className="pt-4 mt-5 border-t border-slate-100 flex flex-col gap-1 text-[11px] text-slate-400">
                        <div className="flex justify-between items-center">
                          <span>Sign-Off Status:</span>
                          <span className="font-semibold text-slate-700">
                            {dept.timestamp
                              ? new Date(dept.timestamp).toLocaleDateString('en-GB', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })
                              : 'Awaiting Action'}
                          </span>
                        </div>
                        {dept.signatureId && (
                          <div className="flex items-center justify-between text-[10px] font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 truncate mt-1">
                            <span className="text-[#f59e0b] font-bold">DIGITAL SIG:</span>
                            <span className="truncate ml-1">{dept.signatureId}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Cryptographic Clearance Certificate Section */}
            <section className={\`rounded-2xl border p-6 sm:p-8 transition-all duration-300 \${
              isFullyCleared
                ? 'bg-[#0b2b6b] text-white border-emerald-500 shadow-xl'
                : 'bg-white border-slate-200 text-slate-800 shadow-sm'
            }\`}>
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl">
                  <div className="flex items-center space-x-2.5">
                    {isFullyCleared ? <Icons.ShieldCheck /> : <Icons.Lock />}
                    <h3 className={\`text-xl font-black tracking-tight \${isFullyCleared ? 'text-white' : 'text-slate-900'}\`}>
                      {isFullyCleared
                        ? 'Institutional Clearance Certificate Active'
                        : 'Official Graduation Passport Locked'}
                    </h3>
                  </div>

                  <p className={\`text-xs sm:text-sm leading-relaxed \${isFullyCleared ? 'text-slate-200' : 'text-slate-500'}\`}>
                    {isFullyCleared
                      ? 'All required institutional departments (Finance, Academic Registry, and Student Affairs) have authenticated your exit. Your cryptographically verifiable token is published and permanently accessible to employers worldwide.'
                      : \`You have \${pendingCount + flaggedCount} outstanding desk requirement(s) awaiting approval. Once Finance, Registry, and Student Affairs commit approvals, your graduation token will unlock immediately.\`}
                  </p>

                  {isFullyCleared && (
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <div className="bg-[#081f4d] px-3.5 py-1.5 rounded-lg border border-[#f59e0b]/40 font-mono text-xs text-[#f59e0b] flex items-center space-x-2">
                        <span>TOKEN: {record.certificateToken}</span>
                        <button
                          onClick={handleCopyToken}
                          className="text-xs text-white hover:text-[#f59e0b] underline font-sans ml-2 cursor-pointer"
                        >
                          {isCopiedToken ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <span className="text-xs text-emerald-300 font-semibold flex items-center space-x-1">
                        <span>●</span>
                        <span>Verifiable on Public Ledger</span>
                      </span>
                    </div>
                  )}
                </div>

                {/* Action CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                  {isFullyCleared ? (
                    <>
                      <button
                        onClick={handlePrintCertificate}
                        className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center transition-all cursor-pointer shadow-sm border border-slate-700"
                      >
                        <Icons.Download />
                        <span>Print Passport</span>
                      </button>
                      <Link
                        href={\`/verify?token=\${record.certificateToken}\`}
                        target="_blank"
                        className="px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0b2b6b] font-black text-xs uppercase tracking-wider flex items-center justify-center transition-all shadow-md cursor-pointer"
                      >
                        <span>Open Public Verifier</span>
                        <Icons.ExternalLink />
                      </Link>
                    </>
                  ) : (
                    <button
                      disabled
                      className="px-6 py-3 rounded-xl bg-slate-200 text-slate-400 font-bold text-xs uppercase tracking-wider flex items-center justify-center cursor-not-allowed"
                    >
                      <Icons.Lock />
                      <span className="ml-2">Awaiting All 3 Desks</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: 4-TIER CAPSTONE PORTFOLIO */}
        {activeTab === 'PORTFOLIO' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  4-Tier Applied Technical Capstones
                </h2>
                <p className="text-xs text-slate-500">
                  Accredited project portfolio verified by the Department of Information Technology.
                </p>
              </div>

              {/* Tier Filters */}
              <div className="flex flex-wrap gap-1.5">
                {(['ALL', 1, 2, 3, 4] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setSelectedTierFilter(filter)}
                    className={\`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer \${
                      selectedTierFilter === filter
                        ? 'bg-[#0b2b6b] text-white shadow-sm'
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }\`}
                  >
                    {filter === 'ALL' ? 'All Tiers' : \`Tier \${filter}\`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:border-[#0b2b6b]/40 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-[#0b2b6b] bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                        {project.tier}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {project.metrics}
                      </span>
                    </div>

                    <h3 className="font-black text-slate-900 text-lg leading-tight">
                      {project.title}
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {project.summary}
                    </p>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <span className="font-bold text-slate-700 block mb-0.5">Architecture:</span>
                      <span className="text-slate-500 text-[11px]">{project.architecture}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded font-medium border border-slate-200/60"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Department Reviewed: 100% Passed</span>
                    <span className="font-bold text-[#0b2b6b]">Production Grade</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SET THEORY CAREER ALIGNMENT */}
        {activeTab === 'CAREER' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Benchmark Roles</h2>
                <p className="text-xs text-slate-500">Select target vacancy in West Africa & Remote markets.</p>
              </div>

              <div className="space-y-3">
                {MARKET_JOB_ROLES.map((job) => (
                  <button
                    key={job.id}
                    onClick={() => setSelectedJob(job)}
                    className={\`w-full text-left p-4 rounded-xl border transition-all cursor-pointer \${
                      selectedJob.id === job.id
                        ? 'border-[#0b2b6b] bg-blue-50/70 ring-1 ring-[#0b2b6b] shadow-sm'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }\`}
                  >
                    <div className="font-bold text-slate-900 text-sm">{job.title}</div>
                    <div className="text-xs text-slate-500 font-medium">{job.company} • {job.location}</div>
                    <div className="text-[11px] font-mono text-emerald-700 font-bold mt-2">{job.salaryBenchmark}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Discrete Set-Theoretic Affinity Engine
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mathematical mapping evaluated using formula: <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[#0b2b6b] font-bold">S = (|C ∩ R| / |R|) × 100%</code>
                  </p>
                </div>

                {/* Set Affinity Gauge */}
                <div className="p-5 rounded-2xl bg-slate-900 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-300">Target Role Affinity</span>
                    <span className="text-2xl font-black text-[#f59e0b]">{matchResult.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-[#f59e0b] rounded-full transition-all duration-500"
                      style={{ width: \`\${matchResult.percentage}%\` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                    <span>Intersection Size: |C ∩ R| = {matchResult.intersection.length} Verified Skills</span>
                    <span>Role Required: |R| = {selectedJob.requiredSkills.length} Skills</span>
                  </div>
                </div>

                {/* Matched Competencies */}
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
                    Verified Competencies in Candidate Set (|C ∩ R|)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.intersection.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1 rounded-lg"
                      >
                        <span className="text-emerald-600 mr-1.5">✓</span>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Skills Gap */}
                {matchResult.difference.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                      Recommended Upskilling Complement (R \ C)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {matchResult.difference.map((skill) => (
                        <span
                          key={skill}
                          className="text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg"
                        >
                          + {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: GRADUATION & NSS CHECKLIST */}
        {activeTab === 'GRAD_CHECKLIST' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Ghana National Service Scheme (NSS) & Commencement Checklist
              </h2>
              <p className="text-xs text-slate-500">
                Official prerequisites required for graduation ceremony attendance and national service deployment.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { title: 'Institutional 3-Desk Exit Clearance', status: isFullyCleared ? 'COMPLETED' : 'IN PROGRESS', detail: 'Finance, Registry, and Affairs official endorsements.' },
                { title: 'National Service Scheme (NSS) Enrollment Form', status: 'COMPLETED', detail: 'Index number matched with NSS Ghana graduate directory.' },
                { title: 'Official Academic Transcript Application', status: 'PENDING DISPATCH', detail: 'Digital sealed transcript sent upon final registry sign-off.' },
                { title: 'Graduation Gown & Regalia Booking', status: 'OPEN', detail: 'Collection at Student Affairs Complex from Dec 1, 2025.' },
                { title: 'BlueCrest Global Alumni Association Registration', status: 'ACTIVE', detail: 'Lifetime alumni credentials generated automatically.' }
              ].map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                    <p className="text-slate-500 mt-0.5">{item.detail}</p>
                  </div>
                  <span className={\`px-3 py-1 rounded-full font-bold text-[11px] \${
                    item.status === 'COMPLETED' || item.status === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }\`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-[#0b2b6b]">BlueCrest University College Ghana</span>
            <span>•</span>
            <span>School of Technology • Class of 2025</span>
          </div>
          <div>
            ExitFlow Electronic Clearance System • Cryptographically Enforced by Faculty Senate
          </div>
        </div>
      </footer>
    </div>
  );
}
`;

fs.writeFileSync(targetFile, studentCode.trimStart(), 'utf8');
console.log('SUCCESS: Upgraded student portal written directly to: ' + targetFile);
`;

fs.writeFileSync(path.join(process.cwd(), 'update-student.js'), studentCode, 'utf8');
console.log('[SCRIPT CREATED] update-student.js ready to execute.');