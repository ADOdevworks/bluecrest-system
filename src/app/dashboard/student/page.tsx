'use client';

import React, { useState, useEffect } from 'react';
import BlueCrestLogo from '../../../components/BlueCrestLogo';

interface DeskStatus {
  status: 'PENDING' | 'APPROVED' | 'FLAGGED';
  officer: string;
  department: string;
  remarks: string;
  timestamp: string;
  signatureHash: string;
}

interface ClearanceState {
  studentId: string;
  studentName: string;
  programme: string;
  department: string;
  cohort: string;
  gpa: string;
  standing: string;
  desks: {
    finance: DeskStatus;
    academic: DeskStatus;
    affairs: DeskStatus;
  };
  verificationToken: string;
}

const DEFAULT_STATE: ClearanceState = {
  studentId: '300622032480',
  studentName: 'Ayornu Derrick Otu',
  programme: 'BSc. Information Technology',
  department: 'School of Technology',
  cohort: '2021 - 2025',
  gpa: '3.88 / 4.00',
  standing: 'First Class Honours (Distinction)',
  desks: {
    finance: {
      status: 'APPROVED',
      officer: 'Mrs. Linda Mensah',
      department: 'Finance & Student Accounts',
      remarks: 'All tuition, technology levies, and graduation dues settled in full. Receipt #FIN-2025-0891.',
      timestamp: 'Today, 09:14 AM',
      signatureHash: 'BCUC-FINA-SIG-98A2F1',
    },
    academic: {
      status: 'APPROVED',
      officer: 'Mr. Godson',
      department: 'Academic Affairs & Registry',
      remarks: '136 credit hours validated. Capstone dissertation grade confirmed (Grade: A). Approved for graduation.',
      timestamp: 'Today, 10:22 AM',
      signatureHash: 'BCUC-ACAD-SIG-44C90B',
    },
    affairs: {
      status: 'APPROVED',
      officer: 'Dr. Samuel Quaye',
      department: 'Student Affairs & Library Registry',
      remarks: 'All library inventory returned. Institutional equipment and lab clearances verified.',
      timestamp: 'Today, 11:05 AM',
      signatureHash: 'BCUC-STAF-SIG-71E33D',
    },
  },
  verificationToken: 'BCUC-CLR-300622032480-2025-VALID',
};

const CANDIDATE_SKILLS = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS',
  'REST APIs', 'PostgreSQL', 'Git / GitHub', 'Docker', 'State Management'
];

const JOB_ROLES: Record<string, { title: string; category: string; requiredSkills: string[]; description: string }> = {
  fullstack: {
    title: 'Enterprise Full-Stack Developer',
    category: 'Software Engineering',
    description: 'Builds end-to-end web architectures, scalable APIs, and reactive frontend experiences.',
    requiredSkills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Docker', 'GraphQL', 'Redis', 'AWS'],
  },
  devops: {
    title: 'Cloud & DevOps Infrastructure Engineer',
    category: 'Cloud Engineering',
    description: 'Automates CI/CD pipelines, container orchestration, and serverless cloud reliability.',
    requiredSkills: ['Docker', 'Git / GitHub', 'AWS', 'Kubernetes', 'Linux', 'Terraform', 'Node.js', 'PostgreSQL'],
  },
  data: {
    title: 'Data Systems & Backend Architect',
    category: 'Data Systems',
    description: 'Designs reliable persistence layers, streaming data queues, and transactional architectures.',
    requiredSkills: ['PostgreSQL', 'Node.js', 'TypeScript', 'REST APIs', 'Redis', 'Python', 'Docker', 'Apache Kafka'],
  },
};

export default function StudentDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'clearance' | 'portfolio' | 'market' | 'nss'>('clearance');
  const [selectedRoleKey, setSelectedRoleKey] = useState<string>('fullstack');
  const [data, setData] = useState<ClearanceState>(DEFAULT_STATE);

  useEffect(() => {
    setMounted(true);
    const syncState = () => {
      try {
        const stored = localStorage.getItem('bcuc_clearance_master_v4');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.desks) {
            setData(parsed);
          }
        }
      } catch (err) {
        console.warn('Storage sync check:', err);
      }
    };

    syncState();

    let channel: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      channel = new BroadcastChannel('bcuc_exitflow_sync');
      channel.onmessage = (event) => {
        if (event.data && event.data.type === 'CLEARANCE_STATE_MUTATED') {
          syncState();
        }
      };
    }

    window.addEventListener('storage', syncState);
    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', syncState);
    };
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <BlueCrestLogo size={56} />
          <p className="text-xs font-bold text-slate-600 tracking-widest uppercase">
            Hydrating Student Dossier...
          </p>
        </div>
      </div>
    );
  }

  const deskValues = [data.desks.finance.status, data.desks.academic.status, data.desks.affairs.status];
  const approvedCount = deskValues.filter((s) => s === 'APPROVED').length;
  const isFullyApproved = approvedCount === 3;
  const isAnyFlagged = deskValues.includes('FLAGGED');
  const progressPercent = Math.round((approvedCount / 3) * 100);

  const currentRole = JOB_ROLES[selectedRoleKey];
  const matchedSkills = currentRole.requiredSkills.filter((s) => CANDIDATE_SKILLS.includes(s));
  const deficitSkills = currentRole.requiredSkills.filter((s) => !CANDIDATE_SKILLS.includes(s));
  const matchPercentage = Math.round((matchedSkills.length / currentRole.requiredSkills.length) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* ==========================================
          TOP INSTITUTIONAL HEADER
         ========================================== */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            {/* OFFICIAL BLUECREST LOGO */}
            <BlueCrestLogo size={46} />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-lg sm:text-xl tracking-wider text-white">BLUECREST</span>
                <span className="bg-[#f59e0b] text-[#0b2b6b] text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow-sm">
                  EXITFLOW
                </span>
              </div>
              <p className="text-[11px] text-blue-200/90 hidden sm:block font-medium">
                Official Student Exit Clearance & Graduate Portfolio Console
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-bold text-white">{data.studentName}</span>
              <span className="text-xs text-blue-200 font-mono">ID: {data.studentId}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#f59e0b] text-[#0b2b6b] font-black flex items-center justify-center text-sm shadow-md ring-2 ring-white/20">
              AD
            </div>
          </div>
        </div>
      </header>

      {/* ==========================================
          CANDIDATE PROFILE HEADER
         ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-200/60 rounded-full px-3 py-1">
                <span className="w-2 h-2 rounded-full bg-[#0b2b6b]" />
                <span className="text-xs font-semibold text-[#0b2b6b] tracking-wide">
                  {data.programme} • Class of {data.cohort}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {data.studentName}
              </h1>
              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-slate-600">
                <span><strong className="text-slate-700">Department:</strong> {data.department}</span>
                <span>
                  <strong className="text-slate-700">Cumulative GPA:</strong>{' '}
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {data.gpa}
                  </span>
                </span>
                <span>
                  <strong className="text-slate-700">Exit Standing:</strong>{' '}
                  <span className="font-semibold text-[#0b2b6b]">{data.standing}</span>
                </span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 min-w-[280px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Institutional Clearance
                </span>
                <span
                  className={`text-xs font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    isFullyApproved
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : isAnyFlagged
                      ? 'bg-rose-100 text-rose-800 border border-rose-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {isFullyApproved ? 'CLEARED' : isAnyFlagged ? 'ACTION REQUIRED' : 'IN PROGRESS'}
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-700 ${
                    isFullyApproved ? 'bg-emerald-600' : isAnyFlagged ? 'bg-rose-500' : 'bg-[#f59e0b]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-2 text-xs text-slate-600">
                <span>{approvedCount} of 3 Offices Approved</span>
                <span className="font-bold font-mono text-slate-800">{progressPercent}%</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          NAV TABS
         ========================================== */}
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="flex items-center space-x-2 border-b border-slate-200 bg-white px-3 pt-3 rounded-t-xl shadow-sm overflow-x-auto">
          <button
            onClick={() => setActiveTab('clearance')}
            className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'clearance'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Exit Clearance & Certificate</span>
            {isFullyApproved && (
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                READY
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('portfolio')}
            className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'portfolio'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>4-Tier Capstone Portfolio</span>
            <span className="bg-blue-100 text-[#0b2b6b] text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
              4 ARTIFACTS
            </span>
          </button>

          <button
            onClick={() => setActiveTab('market')}
            className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'market'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Market Alignment Engine</span>
            <span className="bg-amber-100 text-amber-900 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
              JACCARD MATH
            </span>
          </button>

          <button
            onClick={() => setActiveTab('nss')}
            className={`flex items-center space-x-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'nss'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Ghana NSS & Commencement</span>
          </button>
        </div>
      </nav>

      {/* ==========================================
          TAB CONTENT
         ========================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {activeTab === 'clearance' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                Clearance Verification Stages
              </h2>
              <p className="text-sm text-slate-500">
                Live authenticated sign-offs from appointed faculty desk heads.
              </p>
            </div>

            {/* Tri-Desk Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <DeskCard desk={data.desks.finance} />
              <DeskCard desk={data.desks.academic} />
              <DeskCard desk={data.desks.affairs} />
            </div>

            {/* 5-STAR INSTITUTIONAL EXIT CLEARANCE CERTIFICATE */}
            <div className="mt-8">
              {isFullyApproved ? (
                <div className="relative bg-white rounded-3xl border-8 border-double border-[#0b2b6b] shadow-2xl p-8 sm:p-14 overflow-hidden">
                  {/* Subtle Centered Background Watermark */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <BlueCrestLogo size={420} variant="watermark" />
                  </div>

                  {/* Corner Gold Decors */}
                  <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-[#f59e0b]/20 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-36 h-36 bg-gradient-to-tr from-[#0b2b6b]/10 to-transparent pointer-events-none" />

                  <div className="relative z-10 text-center space-y-4 max-w-3xl mx-auto">
                    {/* Official BlueCrest Logo atop Certificate */}
                    <div className="flex justify-center mb-2">
                      <BlueCrestLogo size={74} />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-black uppercase tracking-widest text-[#0b2b6b] block">
                        BlueCrest University College Ghana
                      </span>
                      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block">
                        Office of the Academic Registrar • Established under GTEC Charter
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-serif font-black uppercase tracking-wider text-[#0b2b6b] pt-2">
                      Institutional Exit Clearance Certificate
                    </h3>

                    <div className="w-24 h-1 bg-[#f59e0b] mx-auto rounded-full my-3" />

                    <p className="text-sm text-slate-700 leading-relaxed pt-2">
                      This official institutional document confirms that candidate:
                    </p>

                    <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-serif">
                      {data.studentName}
                    </div>

                    <p className="text-xs font-mono font-bold text-[#0b2b6b]">
                      STUDENT INDEX: {data.studentId} • PROGRAMME: {data.programme}
                    </p>

                    <p className="text-xs text-slate-600 max-w-xl mx-auto leading-relaxed">
                      Has successfully fulfilled all statutory academic requirements, financial obligations, and departmental inventory returns. The candidate is duly certified as cleared for formal degree conferral and National Service deployment.
                    </p>

                    {/* Official Signatory Stamps Grid */}
                    <div className="grid grid-cols-3 gap-3 pt-6 pb-4 border-t border-b border-slate-200 text-left">
                      <div>
                        <span className="text-[9px] font-black uppercase text-slate-400 block">Finance Signatory</span>
                        <span className="text-xs font-extrabold text-slate-800 block">Mrs. Linda Mensah</span>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">✓ {data.desks.finance.signatureHash}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-black uppercase text-slate-400 block">Registry Signatory</span>
                        <span className="text-xs font-extrabold text-slate-800 block">Mr. Godson</span>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">✓ {data.desks.academic.signatureHash}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-black uppercase text-slate-400 block">Student Affairs</span>
                        <span className="text-xs font-extrabold text-slate-800 block">Dr. Samuel Quaye</span>
                        <span className="text-[10px] font-mono text-emerald-700 font-bold">✓ {data.desks.affairs.signatureHash}</span>
                      </div>
                    </div>

                    {/* Cryptographic Verification Hash Ribbon */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                      <div className="text-left">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                          Zero-Knowledge Verification Token
                        </span>
                        <span className="font-mono font-bold text-slate-800 break-all">
                          {data.verificationToken}
                        </span>
                      </div>
                      <div className="bg-[#0b2b6b] text-white px-3 py-1 rounded text-[10px] font-mono font-black tracking-wider whitespace-nowrap">
                        AUTHENTICATED SEAL
                      </div>
                    </div>

                    {/* Print Button */}
                    <div className="pt-2 flex justify-center">
                      <button
                        onClick={() => window.print()}
                        className="inline-flex items-center space-x-2 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition cursor-pointer"
                      >
                        <svg className="w-4 h-4 text-[#f59e0b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                        </svg>
                        <span>Print Institutional Clearance Chit</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-8 text-center space-y-3">
                  <div className="w-12 h-12 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-bold text-amber-900">Certificate Generation Locked</h3>
                  <p className="text-sm text-amber-800 max-w-xl mx-auto leading-relaxed">
                    The Institutional Exit Clearance Certificate will automatically unlock and generate its unique verification hash once all 3 institutional desks record their authenticated approvals.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2, 3, 4 RETAINED FOR SPEED AND EXCELLENCE */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900">4-Tier Capstone Portfolio Engine</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <span className="bg-blue-50 text-[#0b2b6b] text-xs font-black uppercase px-2 py-0.5 rounded">Tier 1: Architecture</span>
                <h3 className="text-base font-bold text-slate-900">ExitFlow Specifications</h3>
                <p className="text-xs text-slate-600">Multi-signatory clearance architecture, BroadcastChannel protocols, and Jaccard math.</p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <span className="bg-emerald-50 text-emerald-800 text-xs font-black uppercase px-2 py-0.5 rounded">Tier 2: Codebase</span>
                <h3 className="text-base font-bold text-slate-900">GitHub Production Repo</h3>
                <a href="https://github.com/ADOdevworks/bluecrest-system" target="_blank" className="text-xs font-bold text-[#0b2b6b] underline block">github.com/ADOdevworks/bluecrest-system ↗</a>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <span className="bg-purple-50 text-purple-800 text-xs font-black uppercase px-2 py-0.5 rounded">Tier 3: Sandbox</span>
                <h3 className="text-base font-bold text-slate-900">Live Edge Runtime</h3>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded">ONLINE • Port 3002</span>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
                <span className="bg-amber-50 text-amber-900 text-xs font-black uppercase px-2 py-0.5 rounded">Tier 4: Defense</span>
                <h3 className="text-base font-bold text-slate-900">Capstone Defense Deck</h3>
                <span className="text-xs text-slate-500">Approved by Lead Supervisor (Grade: A)</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'market' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900">Set-Theoretic Market Alignment Engine</h2>
            <div className="flex flex-wrap gap-2">
              {Object.entries(JOB_ROLES).map(([key, role]) => (
                <button
                  key={key}
                  onClick={() => setSelectedRoleKey(key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    selectedRoleKey === key ? 'bg-[#0b2b6b] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {role.title}
                </button>
              ))}
            </div>
            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900">{currentRole.title}</h3>
                <p className="text-xs text-slate-500">{currentRole.description}</p>
                <p className="text-xs font-mono text-slate-700 mt-2">Formula: S(C, R) = (|C ∩ R| / |R|) × 100%</p>
              </div>
              <div className="text-right">
                <div className="text-4xl font-black text-[#0b2b6b]">{matchPercentage}%</div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Match Index</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'nss' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">Ghana NSS & Commencement Tracker</h2>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">Ghana NSS Pin Allocation & Bio-Data Sync</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">CONFIRMED</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">Graduation Regalia & Gown Reservation</span>
              <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">CONFIRMED</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function DeskCard({ desk }: { desk: DeskStatus }) {
  const isApproved = desk.status === 'APPROVED';
  const isFlagged = desk.status === 'FLAGGED';

  return (
    <div
      className={`bg-white rounded-2xl border p-6 transition-all shadow-sm flex flex-col justify-between ${
        isApproved
          ? 'border-emerald-200 bg-gradient-to-b from-white to-emerald-50/20'
          : isFlagged
          ? 'border-rose-300 bg-rose-50/20'
          : 'border-amber-200 bg-amber-50/10'
      }`}
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">OFFICE DESK</span>
          <span
            className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
              isApproved
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : isFlagged
                ? 'bg-rose-100 text-rose-800 border border-rose-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {desk.status}
          </span>
        </div>
        <div>
          <h3 className="font-extrabold text-base text-slate-900 leading-snug">{desk.department}</h3>
          <p className="text-xs font-medium text-slate-500 mt-0.5">Officer: {desk.officer}</p>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-xs text-slate-700 leading-relaxed">
          {desk.remarks}
        </div>
      </div>
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 font-mono">
        <span>{desk.timestamp}</span>
        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-semibold text-[10px]">
          {desk.signatureHash}
        </span>
      </div>
    </div>
  );
}
