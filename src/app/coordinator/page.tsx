'use client';

import React, { useState, useEffect, useMemo } from 'react';

// ==========================================
// TYPES & DATA STRUCTURES
// ==========================================
type ClearanceStatus = 'CLEARED' | 'PENDING' | 'FLAGGED';
type ConferralStatus = 'AWAITING_DESKS' | 'READY_FOR_CONFERRAL' | 'ALUMNI_CONFERRED';

interface StudentRollRecord {
  id: string;
  name: string;
  email: string;
  programme: string;
  cohort: string;
  gpa: string;
  standing: string;
  finance: ClearanceStatus;
  academic: ClearanceStatus;
  affairs: ClearanceStatus;
  conferralStatus: ConferralStatus;
  alumniId?: string;
  conferredAt?: string;
}

// Master Baseline Roster
const INITIAL_ROSTER: StudentRollRecord[] = [
  {
    id: '300622032480',
    name: 'Ayornu Derrick Otu',
    email: 'derrick@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    cohort: '2021 - 2025',
    gpa: '3.88',
    standing: 'First Class Honours (Distinction)',
    finance: 'CLEARED',
    academic: 'CLEARED',
    affairs: 'CLEARED',
    conferralStatus: 'READY_FOR_CONFERRAL',
  },
  {
    id: '300622031940',
    name: 'Emmanuella Boateng',
    email: 'e.boateng@bluecrest.edu.gh',
    programme: 'BSc Software Engineering',
    cohort: '2021 - 2025',
    gpa: '3.72',
    standing: 'First Class Honours',
    finance: 'CLEARED',
    academic: 'CLEARED',
    affairs: 'PENDING',
    conferralStatus: 'AWAITING_DESKS',
  },
  {
    id: '300622038812',
    name: 'Kwesi Arthur Prempeh',
    email: 'k.prempeh@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    cohort: '2021 - 2025',
    gpa: '3.54',
    standing: 'Second Class Upper Division',
    finance: 'CLEARED',
    academic: 'CLEARED',
    affairs: 'CLEARED',
    conferralStatus: 'ALUMNI_CONFERRED',
    alumniId: 'ALM-2025-BCUC-0018',
    conferredAt: 'Yesterday, 04:15 PM',
  },
  {
    id: '300622034110',
    name: 'Priscilla Adjei-Sarpong',
    email: 'p.adjei@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    cohort: '2021 - 2025',
    gpa: '3.42',
    standing: 'Second Class Upper Division',
    finance: 'PENDING',
    academic: 'CLEARED',
    affairs: 'CLEARED',
    conferralStatus: 'AWAITING_DESKS',
  },
  {
    id: '300622032991',
    name: 'Sarah Afua Mensah',
    email: 's.mensah@bluecrest.edu.gh',
    programme: 'BSc Information Technology',
    cohort: '2021 - 2025',
    gpa: '3.65',
    standing: 'Second Class Upper Division',
    finance: 'FLAGGED',
    academic: 'PENDING',
    affairs: 'CLEARED',
    conferralStatus: 'AWAITING_DESKS',
  },
];

export default function CoordinatorHubPage() {
  const [mounted, setMounted] = useState(false);
  const [roster, setRoster] = useState<StudentRollRecord[]>(INITIAL_ROSTER);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CLEARED' | 'CONFERRED' | 'PENDING'>('ALL');
  const [actionNotification, setActionNotification] = useState<string | null>(null);

  // Sync state from LocalStorage and listen to BroadcastChannel
  useEffect(() => {
    setMounted(true);
    const syncMasterState = () => {
      try {
        const stored = localStorage.getItem('bcuc_clearance_master_v4');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && parsed.studentId) {
            setRoster((prev) =>
              prev.map((student) => {
                if (student.id === parsed.studentId) {
                  const finStatus: ClearanceStatus =
                    parsed.desks.finance.status === 'APPROVED' ? 'CLEARED' : parsed.desks.finance.status;
                  const acadStatus: ClearanceStatus =
                    parsed.desks.academic.status === 'APPROVED' ? 'CLEARED' : parsed.desks.academic.status;
                  const affStatus: ClearanceStatus =
                    parsed.desks.affairs.status === 'APPROVED' ? 'CLEARED' : parsed.desks.affairs.status;

                  const allCleared = finStatus === 'CLEARED' && acadStatus === 'CLEARED' && affStatus === 'CLEARED';
                  const nextConferral: ConferralStatus =
                    student.conferralStatus === 'ALUMNI_CONFERRED'
                      ? 'ALUMNI_CONFERRED'
                      : allCleared
                      ? 'READY_FOR_CONFERRAL'
                      : 'AWAITING_DESKS';

                  return {
                    ...student,
                    finance: finStatus,
                    academic: acadStatus,
                    affairs: affStatus,
                    conferralStatus: nextConferral,
                  };
                }
                return student;
              })
            );
          }
        }
      } catch (e) {
        console.warn('Coordinator sync error:', e);
      }
    };

    syncMasterState();

    // BroadcastChannel cross-tab synchrony
    let channel: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      channel = new BroadcastChannel('bcuc_exitflow_sync');
      channel.onmessage = (event) => {
        if (event.data && event.data.type === 'CLEARANCE_STATE_MUTATED') {
          syncMasterState();
        }
      };
    }

    return () => {
      if (channel) channel.close();
    };
  }, []);

  // Filtered Roster Logic
  const filteredRoster = useMemo(() => {
    return roster.filter((candidate) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        candidate.name.toLowerCase().includes(q) ||
        candidate.id.includes(q) ||
        candidate.programme.toLowerCase().includes(q) ||
        candidate.email.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'CLEARED') {
        return candidate.finance === 'CLEARED' && candidate.academic === 'CLEARED' && candidate.affairs === 'CLEARED';
      }
      if (statusFilter === 'CONFERRED') {
        return candidate.conferralStatus === 'ALUMNI_CONFERRED';
      }
      if (statusFilter === 'PENDING') {
        return candidate.conferralStatus === 'AWAITING_DESKS';
      }
      return true;
    });
  }, [roster, searchQuery, statusFilter]);

  // Statistics
  const totalStudents = roster.length;
  const fullyClearedCount = roster.filter(
    (s) => s.finance === 'CLEARED' && s.academic === 'CLEARED' && s.affairs === 'CLEARED'
  ).length;
  const conferredCount = roster.filter((s) => s.conferralStatus === 'ALUMNI_CONFERRED').length;

  // Handle Alumni Conferral
  const handleConferAlumni = (studentId: string) => {
    const randomSerial = Math.floor(10 + Math.random() * 90);
    const mintedAlumniId = `ALM-2025-BCUC-00${randomSerial}`;
    const nowStamp = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setRoster((prev) =>
      prev.map((cand) => {
        if (cand.id === studentId) {
          return {
            ...cand,
            conferralStatus: 'ALUMNI_CONFERRED',
            alumniId: mintedAlumniId,
            conferredAt: `Today, ${nowStamp}`,
          };
        }
        return cand;
      })
    );

    const targetCand = roster.find((c) => c.id === studentId);
    setActionNotification(`Alumni status officially conferred on ${targetCand?.name || 'Candidate'} (${mintedAlumniId})`);
    setTimeout(() => setActionNotification(null), 5000);

    // Broadcast conferral event
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      const channel = new BroadcastChannel('bcuc_exitflow_sync');
      channel.postMessage({
        type: 'ALUMNI_STATUS_CONFERRED',
        studentId,
        alumniId: mintedAlumniId,
      });
      channel.close();
    }
  };

  // CSV Export Engine
  const handleExportCSV = () => {
    const headers = [
      'Candidate Name',
      'Index ID',
      'Email',
      'Programme',
      'Cohort',
      'Cumulative GPA',
      'Standing',
      'Finance Desk',
      'Academic Desk',
      'Affairs Desk',
      'Conferral Status',
      'Alumni ID',
      'Conferral Timestamp',
    ];

    const rows = roster.map((s) => [
      `"${s.name}"`,
      `"${s.id}"`,
      `"${s.email}"`,
      `"${s.programme}"`,
      `"${s.cohort}"`,
      `"${s.gpa}"`,
      `"${s.standing}"`,
      `"${s.finance}"`,
      `"${s.academic}"`,
      `"${s.affairs}"`,
      `"${s.conferralStatus}"`,
      `"${s.alumniId || 'N/A'}"`,
      `"${s.conferredAt || 'Pending'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BCUC_Graduation_Alumni_Roll_${new Date().getFullYear()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#0b2b6b] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Loading Coordinator Roll...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* ==========================================
          HEADER: BLUECREST ALUMNI HUB
         ========================================== */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-white/20 shadow-inner">
              <svg className="w-7 h-7 text-[#f59e0b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-extrabold text-lg sm:text-xl tracking-wider text-white">BlueCrest University College</h1>
              </div>
              <p className="text-xs text-blue-200/90 hidden sm:block font-medium">
                ExitFlow Clearance & Alumni Coordinator Hub
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 bg-white/10 px-3.5 py-1.5 rounded-full border border-white/20 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-blue-100">Coordinator:</span>
              <strong className="text-white">Prof. Kwame Boateng</strong>
            </div>
            <a
              href="/dashboard/student"
              className="text-xs bg-[#f59e0b] hover:bg-amber-400 text-[#0b2b6b] font-bold px-3 py-1.5 rounded-lg transition"
            >
              Sign Out
            </a>
          </div>
        </div>
      </header>

      {/* ==========================================
          SUB-NAVIGATION MENU
         ========================================== */}
      <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-20 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-6 overflow-x-auto py-3 text-xs font-bold text-slate-500 whitespace-nowrap">
            <a href="/dashboard/student" className="hover:text-[#0b2b6b] transition">Student Clearance</a>
            <a href="/dashboard/student" className="hover:text-[#0b2b6b] transition">Technical Portfolio</a>
            <a href="/dashboard/student" className="hover:text-[#0b2b6b] transition">Career Matcher</a>
            <a href="/dashboard/student" className="hover:text-[#0b2b6b] transition">Exit Certificate</a>
            <a href="/dashboard/staff" className="hover:text-[#0b2b6b] transition">Staff Desk</a>
            <span className="bg-[#f59e0b] text-[#0b2b6b] px-3 py-1 rounded-lg font-black shadow-sm">
              Coordinator Hub
            </span>
            <a href="/verify" className="hover:text-[#0b2b6b] transition flex items-center gap-1 text-slate-700">
              <span>Public Verifier</span>
              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </nav>

      {/* ==========================================
          NOTIFICATION TOAST
         ========================================== */}
      {actionNotification && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              <span>{actionNotification}</span>
            </div>
            <button onClick={() => setActionNotification(null)} className="text-emerald-700 hover:text-emerald-900">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* ==========================================
          MAIN CONTENT WORKSPACE
         ========================================== */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Banner Strip with Controls */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Graduating Class Clearance & Alumni Roll
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                Logged Officer: <strong className="text-slate-800">Prof. Kwame Boateng</strong> (Dean of Alumni Relations & Exit Certification)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* CSV Export Button */}
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center space-x-2 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export CSV Roll</span>
              </button>

              {/* Public Verifier Link */}
              <a
                href="/verify"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-2 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition"
              >
                <svg className="w-4 h-4 text-[#f59e0b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Public Verifier ↗</span>
              </a>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Total Candidates</span>
              <span className="text-2xl font-black text-slate-800">{totalStudents}</span>
            </div>
            <div className="bg-emerald-50/60 rounded-xl p-4 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">All Desks Cleared</span>
              <span className="text-2xl font-black text-emerald-700">{fullyClearedCount} / {totalStudents}</span>
            </div>
            <div className="bg-purple-50/60 rounded-xl p-4 border border-purple-200">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 block">Alumni Status Conferred</span>
              <span className="text-2xl font-black text-purple-700">{conferredCount}</span>
            </div>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full md:w-96">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search candidate name, ID, or programme..."
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] shadow-sm transition"
            />
            <svg
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Status Pill Filters */}
          <div className="flex items-center space-x-1.5 p-1 bg-white border border-slate-200 rounded-xl shadow-sm text-xs font-bold">
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'ALL' ? 'bg-[#0b2b6b] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => setStatusFilter('CLEARED')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'CLEARED' ? 'bg-[#0b2b6b] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              CLEARED
            </button>
            <button
              onClick={() => setStatusFilter('CONFERRED')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'CONFERRED' ? 'bg-[#0b2b6b] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              CONFERRED
            </button>
            <button
              onClick={() => setStatusFilter('PENDING')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'PENDING' ? 'bg-[#0b2b6b] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              PENDING
            </button>
          </div>
        </div>

        {/* Master Student Table */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                  <th className="py-4 px-6">Student Candidate</th>
                  <th className="py-4 px-4">ID & Programme</th>
                  <th className="py-4 px-3 text-center">Finance</th>
                  <th className="py-4 px-3 text-center">Academic</th>
                  <th className="py-4 px-3 text-center">Affairs</th>
                  <th className="py-4 px-4 text-center">Conferred Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRoster.map((candidate) => {
                  const isConferred = candidate.conferralStatus === 'ALUMNI_CONFERRED';
                  const isReady = candidate.conferralStatus === 'READY_FOR_CONFERRAL';

                  return (
                    <tr key={candidate.id} className="hover:bg-blue-50/30 transition-colors">
                      {/* Candidate Column */}
                      <td className="py-4 px-6">
                        <div className="font-extrabold text-slate-900 text-sm">{candidate.name}</div>
                        <div className="text-[11px] text-slate-400 font-medium">{candidate.email}</div>
                      </td>

                      {/* ID & Programme */}
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold bg-blue-50 text-[#0b2b6b] px-2 py-0.5 rounded text-[11px] border border-blue-200/60 inline-block mb-1">
                          {candidate.id}
                        </span>
                        <div className="text-[11px] text-slate-600 font-medium truncate max-w-[200px]">
                          {candidate.programme}
                        </div>
                      </td>

                      {/* Finance Desk */}
                      <td className="py-4 px-3 text-center">
                        <DeskPill status={candidate.finance} />
                      </td>

                      {/* Academic Desk */}
                      <td className="py-4 px-3 text-center">
                        <DeskPill status={candidate.academic} />
                      </td>

                      {/* Student Affairs Desk */}
                      <td className="py-4 px-3 text-center">
                        <DeskPill status={candidate.affairs} />
                      </td>

                      {/* Conferred Status */}
                      <td className="py-4 px-4 text-center">
                        {isConferred ? (
                          <div className="inline-flex flex-col items-center">
                            <span className="bg-purple-100 text-purple-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-purple-200">
                              ALUMNI CONFERRED
                            </span>
                            <span className="text-[9px] font-mono font-bold text-slate-500 mt-0.5">
                              {candidate.alumniId}
                            </span>
                          </div>
                        ) : isReady ? (
                          <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-300 animate-pulse">
                            READY FOR CONFERRAL
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                            AWAITING DESKS
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        {isConferred ? (
                          <span className="inline-flex items-center text-xs font-bold text-purple-700 space-x-1">
                            <span>Conferred</span>
                            <span>✓</span>
                          </span>
                        ) : isReady ? (
                          <button
                            onClick={() => handleConferAlumni(candidate.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-md transition cursor-pointer"
                          >
                            Confer Alumni Status
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Desk Audit Incomplete</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

// Mini Desk Pill Sub-component
function DeskPill({ status }: { status: ClearanceStatus }) {
  if (status === 'CLEARED') {
    return (
      <span className="bg-emerald-50 text-emerald-800 font-extrabold text-[10px] px-2 py-0.5 rounded border border-emerald-300">
        ✓ CLEARED
      </span>
    );
  }
  if (status === 'FLAGGED') {
    return (
      <span className="bg-rose-50 text-rose-800 font-extrabold text-[10px] px-2 py-0.5 rounded border border-rose-300">
        FLAGGED
      </span>
    );
  }
  return (
    <span className="bg-amber-50 text-amber-800 font-extrabold text-[10px] px-2 py-0.5 rounded border border-amber-300">
      PENDING
    </span>
  );
}
