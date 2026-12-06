'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  StudentProfile,
  ClearanceDeskKey,
  DESK_METADATA,
  getAllStudents,
  getStudentById,
  updateStudentDeskStatus,
  subscribeToLedgerSync,
  resetToDefaultDatabase,
  setActiveCandidateId,
} from '@/lib/clearance-ledger';

function StaffDashboardInner() {
  const searchParams = useSearchParams();
  const initialDesk = (searchParams.get('desk') as ClearanceDeskKey) || 'finance';

  const [activeDesk, setActiveDesk] = useState<ClearanceDeskKey>(
    ['finance', 'registry', 'affairs', 'alumni'].includes(initialDesk) ? initialDesk : 'finance'
  );
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [customRemark, setCustomRemark] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Refresh candidate queue
  const refreshQueue = () => {
    const list = getAllStudents();
    setStudents(list);
    if (list.length > 0 && !selectedStudentId) {
      setSelectedStudentId(list[0].id);
    }
  };

  useEffect(() => {
    refreshQueue();

    // Subscribe to cross-tab ledger synchronization
    const unsubscribe = subscribeToLedgerSync(() => {
      refreshQueue();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Update selected student when desk or ID changes
  const activeStudent = students.find((s) => s.id === selectedStudentId) || students[0] || null;

  // Filter candidates in queue
  const filteredStudents = students.filter((st) => {
    const q = searchQuery.toLowerCase();
    return (
      st.fullName.toLowerCase().includes(q) ||
      st.id.includes(q) ||
      st.programme.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q)
    );
  });

  const deskMeta = DESK_METADATA[activeDesk];
  const currentDeskStatus = activeStudent ? activeStudent.clearanceStatus[activeDesk] : null;

  // Handle Desk Status Decision
  const handleDecision = (status: 'approved' | 'rejected' | 'pending') => {
    if (!activeStudent) return;
    setIsProcessing(true);

    const defaultRemarks: Record<string, string> = {
      approved: `${deskMeta.title} verified. Institutional clearance certified with zero outstanding liability.`,
      rejected: `Clearance flag raised: candidate must report to ${deskMeta.department} to resolve institutional holds.`,
      pending: 'Under routine departmental verification audit.',
    };

    const notesToUse = customRemark.trim() || defaultRemarks[status];

    setTimeout(() => {
      const updated = updateStudentDeskStatus(
        activeStudent.id,
        activeDesk,
        status,
        notesToUse,
        deskMeta.officerName
      );

      if (updated) {
        setStudents(getAllStudents());
        setCustomRemark('');
        showToast(`Candidate ${activeStudent.fullName} marked as "${status.toUpperCase()}" at ${deskMeta.title}.`);
      }
      setIsProcessing(false);
    }, 200);
  };

  const handleResetEnvironment = () => {
    if (confirm('Reset mock clearance registry to default state? All changes will revert to the initial panellist cohort.')) {
      resetToDefaultDatabase();
      refreshQueue();
      showToast('Ledger database reset to default cohort.');
    }
  };

  const handleImpersonateStudent = (id: string) => {
    setActiveCandidateId(id);
    showToast(`Active candidate switched to ID ${id}. Opening student dossier in new tab...`);
    window.open('/dashboard/student', '_blank');
  };

  const deskList: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased flex flex-col justify-between selection:bg-[#0b2b6b] selection:text-white">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0b2b6b] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl border border-amber-400/40 flex items-center gap-2 animate-bounce">
          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#0b2b6b] text-white border-b border-amber-500/20 sticky top-0 z-40 backdrop-blur-md shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BlueCrestLogo variant="light" className="h-7 w-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-amber-400 group-hover:text-amber-300 transition-colors">
                ExitFlow
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase font-medium">
                Clearance Officer Terminal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetEnvironment}
              type="button"
              className="text-[11px] font-medium text-slate-300 hover:text-amber-400 px-2.5 py-1.5 rounded-md hover:bg-white/10 transition border border-transparent hover:border-amber-400/30"
              title="Reset mock database to default state"
            >
              Reset Mock DB
            </button>
            <Link
              href="/dashboard/student"
              className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-lg shadow-sm transition active:scale-95 flex items-center gap-1"
            >
              <span>Student View</span>
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Administrative Workplace */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 md:py-8 flex-1 space-y-6">
        {/* Operational Desk Selector Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-2 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {deskList.map((d) => {
              const meta = DESK_METADATA[d];
              const isActive = activeDesk === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setActiveDesk(d);
                    setCustomRemark('');
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#0b2b6b] text-white shadow-md'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/80'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-amber-400' : 'bg-slate-400'}`}></span>
                  <span>{meta.title}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {meta.officerName.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desk Officer Identity Card */}
        <section className="bg-gradient-to-r from-[#0b2b6b] via-[#103a8a] to-[#0b2b6b] text-white rounded-2xl p-5 md:p-6 shadow-md border border-amber-400/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-400/30">
                Active Operational Terminal
              </span>
              <span className="text-xs text-slate-300 font-mono">Sync Channel: bcuc_exitflow_sync</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight">{deskMeta.title}</h1>
            <p className="text-xs text-slate-200">
              Clearance Officer: <strong className="text-amber-300 font-semibold">{deskMeta.officerName}</strong> ({deskMeta.officerRole}) • {deskMeta.department}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 rounded-xl p-3 border border-white/15 shrink-0 text-xs">
            <div className="text-center px-3 border-r border-white/20">
              <div className="font-bold text-lg text-amber-300">{students.length}</div>
              <div className="text-[10px] text-slate-300">Total In Queue</div>
            </div>
            <div className="text-center px-3 border-r border-white/20">
              <div className="font-bold text-lg text-emerald-400">
                {students.filter((s) => s.clearanceStatus[activeDesk].status === 'approved').length}
              </div>
              <div className="text-[10px] text-slate-300">Certified</div>
            </div>
            <div className="text-center px-3">
              <div className="font-bold text-lg text-rose-300">
                {students.filter((s) => s.clearanceStatus[activeDesk].status === 'rejected').length}
              </div>
              <div className="text-[10px] text-slate-300">Action Req.</div>
            </div>
          </div>
        </section>

        {/* Two-Column Workplace: Candidate Queue + Review Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Candidate List / Queue (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-slate-200 space-y-3 bg-slate-50/50">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">Clearance Candidate Queue</h2>
                <span className="text-xs text-slate-500 font-mono">{filteredStudents.length} candidates</span>
              </div>
              <div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, 12-digit ID, or programme..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                />
              </div>
            </div>

            <div className="divide-y divide-slate-100 max-h-[560px] overflow-y-auto">
              {filteredStudents.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No registered candidates match your search query.
                </div>
              ) : (
                filteredStudents.map((st) => {
                  const stDesk = st.clearanceStatus[activeDesk];
                  const isSelected = st.id === (activeStudent ? activeStudent.id : '');
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSelectedStudentId(st.id);
                        setCustomRemark('');
                      }}
                      className={`w-full text-left p-3.5 transition flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-amber-50/70 border-l-4 border-[#0b2b6b]'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-900 truncate">{st.fullName}</span>
                          <span className="font-mono text-[10px] text-slate-500 shrink-0">{st.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-600 truncate mt-0.5">{st.programme}</p>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>GPA: <strong className="text-slate-700">{st.gpa.toFixed(2)}</strong></span>
                          <span>•</span>
                          <span>{st.clearanceStatus[activeDesk].updatedAt}</span>
                        </div>
                      </div>

                      {/* Status Pill */}
                      <div className="shrink-0">
                        {stDesk.status === 'approved' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Cleared
                          </span>
                        )}
                        {stDesk.status === 'rejected' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            Hold
                          </span>
                        )}
                        {stDesk.status === 'pending' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            Pending
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Candidate Review & Action Terminal (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 md:p-6 space-y-5">
            {activeStudent && currentDeskStatus ? (
              <>
                {/* Header profile of selected candidate */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
                  <div>
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      Candidate Verification Dossier
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 mt-0.5">{activeStudent.fullName}</h2>
                    <p className="text-xs text-slate-600">
                      ID: <span className="font-mono font-bold text-[#0b2b6b]">{activeStudent.id}</span> • {activeStudent.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleImpersonateStudent(activeStudent.id)}
                    className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 transition flex items-center gap-1.5"
                    title="Open candidate's student view in a new tab"
                  >
                    <span>View Student Portal</span>
                    <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                </div>

                {/* Academic Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Programme</span>
                    <p className="text-xs font-bold text-slate-800 mt-0.5 truncate">{activeStudent.programme}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">CGPA / Stand</span>
                    <p className="text-xs font-bold text-emerald-700 mt-0.5">{activeStudent.gpa.toFixed(2)} ({activeStudent.standing.split(' ')[0]})</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Cohort Year</span>
                    <p className="text-xs font-bold text-slate-800 mt-0.5">{activeStudent.academicYear}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Current Status</span>
                    <p className={`text-xs font-bold mt-0.5 uppercase ${
                      currentDeskStatus.status === 'approved' ? 'text-emerald-700' : currentDeskStatus.status === 'rejected' ? 'text-rose-700' : 'text-amber-700'
                    }`}>
                      {currentDeskStatus.status}
                    </p>
                  </div>
                </div>

                {/* Desk Verification Checklist / Compliance Guidelines */}
                <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/80 space-y-2">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    {deskMeta.title} Institutional Compliance Checklist
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                    {activeDesk === 'finance' && (
                      <>
                        <li>Tuition fee balances and graduation congregation fees cleared in full.</li>
                        <li>Library fines, laboratory equipment breakage surcharges reconciled.</li>
                        <li>Official receipt audit log verified against university accounting ledger.</li>
                      </>
                    )}
                    {activeDesk === 'registry' && (
                      <>
                        <li>Cumulative credit requirements (120+ credits) satisfied for {activeStudent.programme}.</li>
                        <li>Original high school / transfer certificates authenticated in archival custody.</li>
                        <li>Official final transcript and graduation classification confirmed.</li>
                      </>
                    )}
                    {activeDesk === 'affairs' && (
                      <>
                        <li>Zero active disciplinary proceedings or student conduct violations.</li>
                        <li>Hostel tenancy, locker keys, and campus equipment returned in good standing.</li>
                        <li>Student Representative Council (SRC) clearance verified.</li>
                      </>
                    )}
                    {activeDesk === 'alumni' && (
                      <>
                        <li>Graduate exit survey and future destination registry completed.</li>
                        <li>BlueCrest Global Alumni Network profile active with verified contact data.</li>
                        <li>Alumni association lifetime registration dues satisfied.</li>
                      </>
                    )}
                  </ul>
                </div>

                {/* Current Audit Trail Remarks */}
                <div className="space-y-1.5">
                  <label htmlFor="customRemarkInput" className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Officer Audit Trail Remarks &amp; Certification Note
                  </label>
                  <textarea
                    id="customRemarkInput"
                    rows={3}
                    value={customRemark}
                    onChange={(e) => setCustomRemark(e.target.value)}
                    placeholder={`Current Note: "${currentDeskStatus.notes || 'Verification pending.'}" — Type here to override with new remarks...`}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                  ></textarea>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Officer Stamp: <strong className="text-slate-800">{deskMeta.officerName}</strong></span>
                    <span>Last Updated: <span className="font-mono">{currentDeskStatus.updatedAt}</span></span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision('approved')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Approve Clearance</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision('rejected')}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition shadow-sm hover:shadow active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                    <span>Flag / Hold</span>
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleDecision('pending')}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-2.5 px-4 rounded-xl text-xs transition active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    <span>Reset to Pending</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-xs text-slate-500">
                Please select a student candidate from the queue on the left to review their clearance status.
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College Ghana. Administrative Gateway.</span>
          <span className="font-mono text-[11px] text-slate-400">ExitFlow v2.4 • Officer Sync Active</span>
        </div>
      </footer>
    </div>
  );
}

export default function StaffDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="text-center space-y-3">
            <div className="inline-block animate-spin h-8 w-8 border-4 border-[#0b2b6b] border-t-transparent rounded-full"></div>
            <p className="text-sm font-semibold text-slate-700">Loading Officer Terminal...</p>
          </div>
        </div>
      }
    >
      <StaffDashboardInner />
    </Suspense>
  );
}