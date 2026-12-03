'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

// ==========================================
// TYPES & SCHEMAS
// ==========================================
type DeskKey = 'finance' | 'academic' | 'affairs';
type ClearanceStatus = 'PENDING' | 'APPROVED' | 'FLAGGED';

interface DeskStatus {
  status: ClearanceStatus;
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

interface AuditEntry {
  id: string;
  timestamp: string;
  officer: string;
  deskTitle: string;
  studentName: string;
  studentId: string;
  action: ClearanceStatus;
  remarks: string;
  signatureHash: string;
}

const CANDIDATES_DATABASE: Record<string, ClearanceState> = {
  '300622032480': {
    studentId: '300622032480',
    studentName: 'Ayornu Derrick Otu',
    programme: 'BSc. Information Technology',
    department: 'School of Technology',
    cohort: '2021 - 2025',
    gpa: '3.88',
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
        status: 'PENDING',
        officer: 'Mr. Godson',
        department: 'Academic Affairs & Examinations',
        remarks: 'Verification of 132 credit hours and capstone defense grades pending final board sign-off.',
        timestamp: 'Awaiting Sign-off',
        signatureHash: 'BCUC-ACAD-SIG-PENDING',
      },
      affairs: {
        status: 'PENDING',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library Registry',
        remarks: 'Library item return checks and institutional equipment clearance in progress.',
        timestamp: 'Awaiting Sign-off',
        signatureHash: 'BCUC-STAF-SIG-PENDING',
      },
    },
    verificationToken: 'BCUC-CLR-300622032480-2025-VALID',
  },
  '300622032991': {
    studentId: '300622032991',
    studentName: 'Sarah Afua Mensah',
    programme: 'BSc. Information Technology',
    department: 'School of Technology',
    cohort: '2021 - 2025',
    gpa: '3.65',
    standing: 'Second Class Upper Division',
    desks: {
      finance: {
        status: 'FLAGGED',
        officer: 'Mrs. Linda Mensah',
        department: 'Finance & Student Accounts',
        remarks: 'FLAGGED: Outstanding balance of GHS 1,450.00 on final semester laboratory levy.',
        timestamp: 'Yesterday, 04:30 PM',
        signatureHash: 'BCUC-FINA-SIG-HOLD-77',
      },
      academic: {
        status: 'PENDING',
        officer: 'Mr. Godson',
        department: 'Academic Affairs & Examinations',
        remarks: 'Credit audit complete. Awaiting financial clearance before release.',
        timestamp: 'Yesterday, 02:15 PM',
        signatureHash: 'BCUC-ACAD-SIG-WAIT-12',
      },
      affairs: {
        status: 'APPROVED',
        officer: 'Dr. Samuel Quaye',
        department: 'Student Affairs & Library Registry',
        remarks: 'Sports equipment and hostel clearance confirmed.',
        timestamp: 'Today, 08:30 AM',
        signatureHash: 'BCUC-STAF-SIG-55F109',
      },
    },
    verificationToken: 'BCUC-CLR-300622032991-2025-LOCKED',
  },
};

interface OfficerPersona {
  key: DeskKey;
  name: string;
  role: string;
  deskTitle: string;
  sigPrefix: string;
  presets: string[];
}

const OFFICERS: Record<DeskKey, OfficerPersona> = {
  finance: {
    key: 'finance',
    name: 'Mrs. Linda Mensah',
    role: 'Chief Financial Officer',
    deskTitle: 'Finance & Student Accounts',
    sigPrefix: 'BCUC-FINA-SIG',
    presets: [
      'All tuition, technology levies, and graduation dues settled in full. Receipt #FIN-2025-0891.',
      'FLAGGED: Outstanding tuition balance of GHS 1,450.00 remaining on candidate account.',
      'Awaiting official bank clearance slip for final semester registration reconciliation.',
    ],
  },
  academic: {
    key: 'academic',
    name: 'Mr. Godson',
    role: 'Head of Academic Registry',
    deskTitle: 'Academic Affairs & Examinations',
    sigPrefix: 'BCUC-ACAD-SIG',
    presets: [
      '136 credit hours validated. Capstone dissertation grade confirmed (Grade: A). Approved for graduation.',
      'FLAGGED: Capstone documentation incomplete or awaiting external examiner signature.',
      'Verification of 132 credit hours and capstone defense grades pending final board sign-off.',
    ],
  },
  affairs: {
    key: 'affairs',
    name: 'Dr. Samuel Quaye',
    role: 'Dean of Student Affairs',
    deskTitle: 'Student Affairs & Library Registry',
    sigPrefix: 'BCUC-STAF-SIG',
    presets: [
      'All library inventory returned. Institutional equipment and lab clearances verified.',
      'FLAGGED: 2 unreturned library reference textbooks from Computer Architecture course.',
      'Library item return checks and institutional equipment clearance in progress.',
    ],
  },
};

// ==========================================
// INNER CONSOLE COMPONENT WITH SEARCH PARAMS
// ==========================================
function StaffConsoleContent() {
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [activeOfficerKey, setActiveOfficerKey] = useState<DeskKey>('finance');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('300622032480');
  const [candidates, setCandidates] = useState<Record<string, ClearanceState>>(CANDIDATES_DATABASE);
  const [remarksInput, setRemarksInput] = useState<string>('');
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>([
    {
      id: 'aud-001',
      timestamp: 'Today, 09:20:36 AM',
      officer: 'Mrs. Linda Mensah',
      deskTitle: 'Finance & Student Accounts',
      studentName: 'Ayornu Derrick Otu',
      studentId: '300622032480',
      action: 'APPROVED',
      remarks: 'Tuition and graduation clearance confirmed. Full payment verified.',
      signatureHash: 'BCUC-FINA-SIG-98A2F1',
    },
    {
      id: 'aud-002',
      timestamp: 'Today, 08:45:48 AM',
      officer: 'Mrs. Linda Mensah',
      deskTitle: 'Finance & Student Accounts',
      studentName: 'Ayornu Derrick Otu',
      studentId: '300622032480',
      action: 'FLAGGED',
      remarks: 'FLAGGED: Verification slip pending bank confirmation.',
      signatureHash: 'BCUC-FINA-SIG-HOLD-01',
    },
  ]);

  // Synchronize Officer Persona from URL Query Params or LocalStorage
  useEffect(() => {
    setMounted(true);

    // 1. Check URL query param first: ?desk=academic | ?desk=affairs | ?desk=finance
    const deskQuery = searchParams.get('desk') as DeskKey | null;
    let initialDesk: DeskKey = 'finance';

    if (deskQuery && ['finance', 'academic', 'affairs'].includes(deskQuery)) {
      initialDesk = deskQuery;
    } else {
      // 2. Fallback to LocalStorage session
      const storedDesk = localStorage.getItem('bcuc_active_officer') as DeskKey | null;
      if (storedDesk && ['finance', 'academic', 'affairs'].includes(storedDesk)) {
        initialDesk = storedDesk;
      }
    }

    setActiveOfficerKey(initialDesk);

    // 3. Sync candidate clearance data from LocalStorage
    try {
      const storedMaster = localStorage.getItem('bcuc_clearance_master_v4');
      if (storedMaster) {
        const parsed = JSON.parse(storedMaster);
        if (parsed && parsed.studentId) {
          setCandidates((prev) => ({
            ...prev,
            [parsed.studentId]: parsed,
          }));
        }
      }
      const storedAudit = localStorage.getItem('bcuc_clearance_audit_v4');
      if (storedAudit) {
        const parsedAudit = JSON.parse(storedAudit);
        if (Array.isArray(parsedAudit) && parsedAudit.length > 0) {
          setAuditTrail(parsedAudit);
        }
      }
    } catch (err) {
      console.warn('Storage sync error:', err);
    }
  }, [searchParams]);

  // Switch Desk Officer and keep URL & Session updated
  const switchDesk = (desk: DeskKey) => {
    setActiveOfficerKey(desk);
    try {
      localStorage.setItem('bcuc_active_officer', desk);
      localStorage.setItem('bcuc_officer_name', OFFICERS[desk].name);
      localStorage.setItem('bcuc_officer_role', OFFICERS[desk].role);
      
      // Update URL search param without full reload
      const newUrl = `${window.location.pathname}?desk=${desk}`;
      window.history.replaceState({ path: newUrl }, '', newUrl);
    } catch (e) {
      console.warn(e);
    }
  };

  const activeOfficer = OFFICERS[activeOfficerKey];
  const currentStudent = candidates[selectedStudentId] || CANDIDATES_DATABASE['300622032480'];
  const currentDeskState = currentStudent.desks[activeOfficerKey];

  // Keep remarks textarea populated
  useEffect(() => {
    if (currentDeskState) {
      setRemarksInput(currentDeskState.remarks || '');
    }
  }, [activeOfficerKey, selectedStudentId, currentDeskState]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#0b2b6b] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Hydrating Authorized Officer Console...
          </p>
        </div>
      </div>
    );
  }

  // Handle Decision Commit
  const handleCommitDecision = (status: ClearanceStatus) => {
    const randomHex = Math.random().toString(16).substring(2, 8).toUpperCase();
    const signatureHash = `${activeOfficer.sigPrefix}-${randomHex}`;
    const nowTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const updatedDesk: DeskStatus = {
      status,
      officer: activeOfficer.name,
      department: activeOfficer.deskTitle,
      remarks: remarksInput.trim() || `${status} by ${activeOfficer.name}`,
      timestamp: `Today, ${nowTime}`,
      signatureHash: status === 'PENDING' ? `${activeOfficer.sigPrefix}-PENDING` : signatureHash,
    };

    const updatedStudent: ClearanceState = {
      ...currentStudent,
      desks: {
        ...currentStudent.desks,
        [activeOfficerKey]: updatedDesk,
      },
    };

    // Update Local State
    const nextCandidates = {
      ...candidates,
      [selectedStudentId]: updatedStudent,
    };
    setCandidates(nextCandidates);

    // Update Audit Trail
    const newAuditEntry: AuditEntry = {
      id: `aud-${Date.now()}`,
      timestamp: `Today, ${nowTime}`,
      officer: activeOfficer.name,
      deskTitle: activeOfficer.deskTitle,
      studentName: currentStudent.studentName,
      studentId: currentStudent.studentId,
      action: status,
      remarks: updatedDesk.remarks,
      signatureHash,
    };

    const nextAudit = [newAuditEntry, ...auditTrail].slice(0, 20);
    setAuditTrail(nextAudit);

    // Persist to localStorage
    try {
      localStorage.setItem('bcuc_clearance_master_v4', JSON.stringify(updatedStudent));
      localStorage.setItem('bcuc_clearance_audit_v4', JSON.stringify(nextAudit));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }

    // Broadcast across tabs via BroadcastChannel
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('bcuc_exitflow_sync');
      channel.postMessage({
        type: 'CLEARANCE_STATE_MUTATED',
        timestamp: new Date().toISOString(),
        record: updatedStudent,
      });
      channel.close();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* ==========================================
          HEADER: BLUECREST OFFICER CONSOLE
         ========================================== */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 shadow-inner">
              <svg className="w-7 h-7 text-[#f59e0b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-lg sm:text-xl tracking-wider text-white">BLUECREST</h1>
                <span className="bg-[#f59e0b] text-[#0b2b6b] text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow-sm">
                  OFFICER CONSOLE
                </span>
              </div>
              <p className="text-xs text-blue-200/90 hidden sm:block font-medium">
                Authorized Signatory Multi-Desk Clearance Management System
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="/login"
              className="text-xs font-bold text-blue-200 hover:text-white transition px-2 py-1"
            >
              ← Switch Officer
            </a>
            <a
              href="/dashboard/student"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3.5 py-2 rounded-xl transition border border-white/20"
            >
              <span>Open Student Tab</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
            <a
              href="/verify"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1.5 text-xs font-black bg-[#f59e0b] hover:bg-amber-400 text-[#0b2b6b] px-3.5 py-2 rounded-xl transition shadow-md"
            >
              <span>Public Verifier</span>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* ==========================================
          OFFICER IDENTITY SWITCHER RIBBON
         ========================================== */}
      <section className="bg-white border-b border-slate-200 shadow-sm sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mr-1">
              OFFICER:
            </span>
            <div className="inline-flex p-1 bg-slate-100 rounded-xl space-x-1">
              <button
                onClick={() => switchDesk('finance')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeOfficerKey === 'finance'
                    ? 'bg-[#0b2b6b] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Finance Desk
              </button>
              <button
                onClick={() => switchDesk('academic')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeOfficerKey === 'academic'
                    ? 'bg-[#0b2b6b] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Registry Desk
              </button>
              <button
                onClick={() => switchDesk('affairs')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeOfficerKey === 'affairs'
                    ? 'bg-[#0b2b6b] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Affairs Desk
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-600 font-medium">
            <span className="text-slate-400">Acting:</span>
            <strong className="text-slate-900 font-bold text-sm text-[#0b2b6b]">
              {activeOfficer.name}
            </strong>
            <span className="text-slate-500 hidden md:inline">({activeOfficer.role})</span>
          </div>
        </div>
      </section>

      {/* ==========================================
          MAIN COMMAND WORKSPACE
         ========================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Candidate Selector Card */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">Select Graduating Student</h2>
                  <p className="text-xs text-slate-500">Pick candidate record to inspect and commit clearance sign-off.</p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedStudentId('300622032480')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      selectedStudentId === '300622032480'
                        ? 'bg-[#0b2b6b] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Ayornu Derrick Otu
                  </button>
                  <button
                    onClick={() => setSelectedStudentId('300622032991')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      selectedStudentId === '300622032991'
                        ? 'bg-[#0b2b6b] text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Sarah Afua Mensah
                  </button>
                </div>
              </div>

              {/* Candidate Metadata Strip */}
              <div className="bg-slate-50/80 rounded-xl border border-slate-200 p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Candidate</span>
                  <span className="font-extrabold text-slate-900 text-sm">{currentStudent.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Index ID</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{currentStudent.studentId}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Programme</span>
                  <span className="font-semibold text-slate-700">{currentStudent.programme}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Graduation GPA</span>
                  <span className="font-extrabold text-emerald-700 text-sm">{currentStudent.gpa}</span>
                </div>
              </div>
            </div>

            {/* Tri-Departmental Cross-Check Strip */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Tri-Departmental Status Overview
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <DeskStatusBadge
                  label="1. Finance & Accounts"
                  officer="Mrs. Linda Mensah"
                  status={currentStudent.desks.finance.status}
                  isActiveDesk={activeOfficerKey === 'finance'}
                  onClick={() => switchDesk('finance')}
                />
                <DeskStatusBadge
                  label="2. Academic Registry"
                  officer="Mr. Godson"
                  status={currentStudent.desks.academic.status}
                  isActiveDesk={activeOfficerKey === 'academic'}
                  onClick={() => switchDesk('academic')}
                />
                <DeskStatusBadge
                  label="3. Student Affairs"
                  officer="Dr. Samuel Quaye"
                  status={currentStudent.desks.affairs.status}
                  isActiveDesk={activeOfficerKey === 'affairs'}
                  onClick={() => switchDesk('affairs')}
                />
              </div>
            </div>

            {/* Active Desk Decision Workspace */}
            <div className="bg-white rounded-2xl border-2 border-[#0b2b6b]/30 p-6 sm:p-8 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="inline-flex items-center space-x-2 text-xs font-bold text-[#0b2b6b] uppercase tracking-wider mb-1">
                    <span className="w-2 h-2 rounded-full bg-[#f59e0b]" />
                    <span>Active Decision Desk: {activeOfficer.deskTitle}</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {activeOfficer.deskTitle} Determination
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Authorized Signatory: <strong className="text-slate-800">{activeOfficer.name}</strong>
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-semibold text-slate-500">Current Status:</span>
                  <span
                    className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full border ${
                      currentDeskState.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : currentDeskState.status === 'FLAGGED'
                        ? 'bg-rose-100 text-rose-800 border-rose-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {currentDeskState.status}
                  </span>
                </div>
              </div>

              {/* Preset Remark Quick Chips */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Rapid Presets for {activeOfficer.name}
                </label>
                <div className="flex flex-col gap-2">
                  {activeOfficer.presets.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => setRemarksInput(preset)}
                      className="text-left text-xs bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-slate-700 p-2.5 rounded-xl transition cursor-pointer"
                    >
                      <span className="font-bold text-[#0b2b6b] mr-1">Preset {idx + 1}:</span>
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Official Remarks Textarea */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Official Remarks / Departmental Reference
                </label>
                <textarea
                  rows={3}
                  value={remarksInput}
                  onChange={(e) => setRemarksInput(e.target.value)}
                  placeholder="Type official determination remarks, receipt reference number, or hold reason..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                />
              </div>

              {/* Action Buttons Row */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => handleCommitDecision('APPROVED')}
                    className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-md transition cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-emerald-100" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Approve & Authorize</span>
                  </button>

                  <button
                    onClick={() => handleCommitDecision('FLAGGED')}
                    className="inline-flex items-center space-x-2 bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-3 rounded-xl shadow-md transition cursor-pointer"
                  >
                    <svg className="w-4 h-4 text-rose-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span>Flag / Hold Clearance</span>
                  </button>

                  <button
                    onClick={() => handleCommitDecision('PENDING')}
                    className="inline-flex items-center space-x-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-extrabold text-xs uppercase tracking-wider px-4 py-3 rounded-xl transition cursor-pointer"
                  >
                    <span>Set Under Review</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Audit Trail (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h3 className="font-extrabold text-slate-900 text-base">Live Audit Trail</h3>
                </div>
                <span className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">
                  {auditTrail.length} RECORDS
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                Immutable chronological log of all clearance determinations and cryptographic sign-offs.
              </p>

              <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
                {auditTrail.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-slate-50 rounded-xl border border-slate-200/80 p-3.5 space-y-2 text-xs transition-all hover:bg-blue-50/40"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{entry.officer}</span>
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                          entry.action === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : entry.action === 'FLAGGED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {entry.action}
                      </span>
                    </div>

                    <p className="text-slate-600 text-[11px] leading-relaxed italic">
                      "{entry.remarks}"
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[10px] text-slate-400 font-mono">
                      <span>{entry.timestamp}</span>
                      <span className="font-bold text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        {entry.signatureHash}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// Desk Status Mini Badge Component
function DeskStatusBadge({
  label,
  officer,
  status,
  isActiveDesk,
  onClick,
}: {
  label: string;
  officer: string;
  status: ClearanceStatus;
  isActiveDesk: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-3 text-left text-xs transition-all w-full cursor-pointer ${
        isActiveDesk
          ? 'border-[#0b2b6b] bg-blue-50/40 shadow-sm ring-2 ring-[#0b2b6b]/40'
          : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
      }`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-slate-800 text-[11px] truncate">{label}</span>
        <span
          className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded ${
            status === 'APPROVED'
              ? 'bg-emerald-100 text-emerald-800'
              : status === 'FLAGGED'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-amber-100 text-amber-800'
          }`}
        >
          {status}
        </span>
      </div>
      <p className="text-[10px] text-slate-500 truncate">{officer}</p>
    </button>
  );
}

// Master Wrapper with Suspense for Next.js App Router query params
export default function StaffConsolePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-4 border-[#0b2b6b] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Loading Officer Environment...
            </p>
          </div>
        </div>
      }
    >
      <StaffConsoleContent />
    </Suspense>
  );
}
