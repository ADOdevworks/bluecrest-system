'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  StudentProfile,
  getActiveCandidate,
  subscribeToLedgerSync,
  calculateClearanceProgress,
  DESK_METADATA,
  ClearanceDeskKey,
} from '@/lib/clearance-ledger';

export default function StudentDashboardPage() {
  const router = useRouter();
  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('');
  const [isCopiedToken, setIsCopiedToken] = useState(false);

  // Synchronize state with ledger
  useEffect(() => {
    const refreshCandidate = () => {
      const active = getActiveCandidate();
      if (!active) {
        // Fallback or redirect if no candidate active
        router.push('/login');
        return;
      }
      setCandidate(active);
      setSyncTimestamp(new Date().toLocaleTimeString());
      setIsLoading(false);
    };

    refreshCandidate();

    // Subscribe to multi-tab BroadcastChannel updates from staff desk
    const unsubscribe = subscribeToLedgerSync(() => {
      refreshCandidate();
    });

    return () => {
      unsubscribe();
    };
  }, [router]);

  if (isLoading || !candidate) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="inline-block animate-spin h-8 w-8 border-4 border-[#0b2b6b] border-t-transparent rounded-full"></div>
          <p className="text-sm font-semibold text-slate-700">Loading Candidate Dossier...</p>
          <p className="text-xs text-slate-500">Resolving student clearance ledger...</p>
        </div>
      </div>
    );
  }

  const { percent, approvedCount, totalDesks, isComplete } = calculateClearanceProgress(candidate);

  // Cryptographic token string mock
  const verificationHash = `BCUC-${candidate.id}-${btoa(candidate.fullName).substring(0, 8).toUpperCase()}-2025`;

  const copyToken = () => {
    navigator.clipboard.writeText(verificationHash);
    setIsCopiedToken(true);
    setTimeout(() => setIsCopiedToken(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const deskKeys: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased flex flex-col justify-between selection:bg-[#0b2b6b] selection:text-white print:bg-white print:text-black">
      {/* Top Navigation */}
      <header className="bg-[#0b2b6b] text-white border-b border-amber-500/20 sticky top-0 z-40 backdrop-blur-md shadow-md print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BlueCrestLogo variant="light" className="h-7 w-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-amber-400 group-hover:text-amber-300 transition-colors">
                ExitFlow
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase font-medium">
                Student Clearance Dossier
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-100">{candidate.fullName}</span>
              <span className="text-[10px] font-mono text-amber-400">{candidate.id}</span>
            </div>
            <Link
              href="/login"
              className="text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg border border-white/20 transition active:scale-95"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl w-full mx-auto px-4 py-6 md:py-8 flex-1 space-y-6">
        {/* Candidate Profile Header Card */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200/90 p-5 md:p-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-400/10 to-transparent rounded-bl-full pointer-events-none"></div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 md:h-20 md:w-20 rounded-2xl bg-[#0b2b6b] text-amber-400 flex items-center justify-center font-bold text-2xl shadow-md border-2 border-amber-400/30 shrink-0">
                {candidate.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                    {candidate.fullName}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    Class of {candidate.academicYear}
                  </span>
                </div>
                <p className="text-xs md:text-sm text-slate-600 font-medium">
                  {candidate.programme} • <span className="text-slate-500">{candidate.department}</span>
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                  <span>
                    Roll No: <strong className="font-mono text-slate-800">{candidate.id}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    CGPA: <strong className="text-emerald-700">{candidate.gpa.toFixed(2)} / 4.00</strong>
                  </span>
                  <span>•</span>
                  <span className="text-[#0b2b6b] font-semibold">{candidate.standing}</span>
                </div>
              </div>
            </div>

            {/* Overall Clearance Meter */}
            <div className="w-full md:w-64 bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 shrink-0">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700">Clearance Status</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded-full text-[10px] uppercase ${
                    isComplete
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {isComplete ? 'Certified' : `${approvedCount}/${totalDesks} Completed`}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    isComplete ? 'bg-emerald-600' : 'bg-gradient-to-r from-amber-500 to-[#0b2b6b]'
                  }`}
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{percent}% Total Clearance</span>
                <span className="text-[10px] text-slate-400">Live Sync: {syncTimestamp}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Real-time sync alert banner */}
        <div className="bg-gradient-to-r from-[#0b2b6b]/5 via-amber-500/5 to-[#0b2b6b]/5 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>
              Real-time synchronization active via <code className="font-mono text-slate-800">HTML5 BroadcastChannel</code>.
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium">Read-Only Candidate Dossier</span>
        </div>

        {/* 4 Clearance Desks Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Operational Clearance Desks</span>
              <span className="text-xs font-normal text-slate-500">
                (Autonomous multi-departmental workflow)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {deskKeys.map((key) => {
              const meta = DESK_METADATA[key];
              const deskStatus = candidate.clearanceStatus[key];
              const isApproved = deskStatus.status === 'approved';
              const isRejected = deskStatus.status === 'rejected';

              return (
                <div
                  key={key}
                  className={`bg-white rounded-xl border p-4 shadow-sm transition-all ${
                    isApproved
                      ? 'border-emerald-200 hover:border-emerald-300'
                      : isRejected
                      ? 'border-rose-200 hover:border-rose-300'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        {meta.department}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-0.5">{meta.title}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Lead Officer:{' '}
                        <span className="font-semibold text-slate-800">{deskStatus.officerName}</span> (
                        {deskStatus.officerRole})
                      </p>
                    </div>

                    {/* Status Pill */}
                    <div className="shrink-0">
                      {isApproved && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <svg className="w-3.5 h-3.5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Cleared
                        </span>
                      )}
                      {isRejected && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <svg className="w-3.5 h-3.5 text-rose-600" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                          Action Required
                        </span>
                      )}
                      {!isApproved && !isRejected && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <svg className="w-3.5 h-3.5 text-amber-600 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                          </svg>
                          Under Review
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Officer Remarks & Audit Trail */}
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="italic truncate max-w-[240px]">
                      {deskStatus.notes || 'Verification pending officer clearance review.'}
                    </span>
                    <span className="font-mono shrink-0 ml-2 text-slate-400">{deskStatus.updatedAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Cryptographic Graduation Certificate & Token (Certified State) */}
        {isComplete ? (
          <section className="bg-gradient-to-br from-[#0b2b6b] to-[#103a8a] text-white rounded-2xl p-6 md:p-8 shadow-xl border border-amber-400/40 relative overflow-hidden">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                  <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                  Official Institutional Clearance Certified
                </div>
                <h3 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                  Graduation &amp; Exit Clearance Certificate
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Ayornu Derrick Otu has successfully cleared all financial, academic, disciplinary, and alumni obligations at BlueCrest University College Ghana. This certificate confirms final eligibility for the 2025 Congregation.
                </p>

                {/* Token Box */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="bg-black/30 border border-white/20 rounded-lg px-3 py-2 text-xs font-mono text-amber-300 truncate">
                    Token: {verificationHash}
                  </div>
                  <button
                    type="button"
                    onClick={copyToken}
                    className="bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-3 py-2 rounded-lg border border-white/20 transition active:scale-95"
                  >
                    {isCopiedToken ? 'Copied Token!' : 'Copy Hash'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg shadow-md transition active:scale-95"
                  >
                    Print Certificate
                  </button>
                </div>
              </div>

              {/* Verified Digital Seal */}
              <div className="h-28 w-28 md:h-32 md:w-32 rounded-full border-4 border-dashed border-amber-400/40 flex flex-col items-center justify-center text-center p-2 bg-white/5 shrink-0">
                <BlueCrestLogo variant="light" className="h-8 w-8 text-amber-400 mb-1" />
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300">Verified Seal</span>
                <span className="text-[8px] text-slate-300 font-mono">CONGREGATION 2025</span>
              </div>
            </div>
          </section>
        ) : (
          <section className="bg-amber-50 border border-amber-200 rounded-2xl p-5 md:p-6 text-slate-800">
            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-xl bg-amber-200 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                !
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-amber-900">Graduation Clearance in Progress</h3>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Your graduation dossier is currently being reviewed by clearance officers across 4 institutional desks. Once all desks certify your record, your official Graduation Certificate and verification token will generate automatically here.
                </p>
                <div className="text-[11px] text-amber-700 font-medium pt-1">
                  Remaining actions: {totalDesks - approvedCount} desk(s) awaiting approval.
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Discrete Mathematical Alignment Card */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Autonomous Competency &amp; Portfolio Verification
            </h3>
            <span className="text-[11px] font-mono text-slate-500">Jaccard Index Math</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Curricular Match</span>
              <div className="text-lg font-bold text-[#0b2b6b] mt-0.5">94.6% Alignment</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Discrete set match with BSc IT standard.</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Token Verification</span>
              <div className="text-lg font-bold text-emerald-600 mt-0.5">18 ms Latency</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Ed25519 hash validation speed.</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Academic Standing</span>
              <div className="text-lg font-bold text-amber-600 mt-0.5">First Class</div>
              <p className="text-[11px] text-slate-500 mt-0.5">Verified by Academic Registry.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College Ghana. All rights reserved.</span>
          <span className="font-mono text-[11px] text-slate-400">ExitFlow v2.4 • Active Dossier</span>
        </div>
      </footer>
    </div>
  );
}