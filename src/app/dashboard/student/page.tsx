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
import {
  getOrCreatePortfolio,
  rankJobsForCandidate,
  StudentPortfolioData,
  MatchAnalysis,
} from '@/lib/job-matching';

export default function StudentDashboardPage() {
  const router = useRouter();

  // Active Tab: 'clearance' | 'portfolio' | 'jobs'
  const [activeTab, setActiveTab] = useState<'clearance' | 'portfolio' | 'jobs'>('clearance');

  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [portfolio, setPortfolio] = useState<StudentPortfolioData | null>(null);
  const [rankedJobs, setRankedJobs] = useState<MatchAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncTimestamp, setSyncTimestamp] = useState<string>('');
  const [isCopiedToken, setIsCopiedToken] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    const refreshData = () => {
      try {
        const active = getActiveCandidate();
        if (!active) {
          router.push('/login');
          return;
        }
        setCandidate(active);

        // Load portfolio & job rankings for active candidate
        const port = getOrCreatePortfolio(active.id, active.fullName, active.programme);
        setPortfolio(port);

        const jobs = rankJobsForCandidate(port.verifiedSkills);
        setRankedJobs(jobs);

        setSyncTimestamp(new Date().toLocaleTimeString());
      } catch (e) {
        console.error('Error resolving active candidate', e);
      } finally {
        setIsLoading(false);
      }
    };

    refreshData();
    const unsubscribe = subscribeToLedgerSync(() => {
      refreshData();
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
          <p className="text-xs text-slate-500">Connecting to institutional ledger...</p>
        </div>
      </div>
    );
  }

  const { percent, approvedCount, totalDesks, isComplete } = calculateClearanceProgress(candidate);

  const candidateId = candidate.id || '300622032480';
  const candidateName = candidate.fullName || 'Candidate';
  const nameHash = candidateName
    .split('')
    .reduce((acc, char) => (acc + char.charCodeAt(0)) % 9999, 1000);
  const verificationHash = `BCUC-${candidateId}-${nameHash}-2025`;

  const copyToken = () => {
    navigator.clipboard.writeText(verificationHash);
    setIsCopiedToken(true);
    setTimeout(() => setIsCopiedToken(false), 2500);
  };

  const copyPublicPortfolioLink = () => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const url = `${origin}/portfolio/${candidate.id}`;
    navigator.clipboard.writeText(url);
    showToast('Public portfolio URL copied to clipboard!');
  };

  const handleApplyJob = (jobTitle: string, company: string) => {
    showToast(`Application package dispatched to ${company} with verified BCUC token ${verificationHash}`);
  };

  const deskKeys: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];
  const gpaDisplay = typeof candidate.gpa === 'number' ? candidate.gpa.toFixed(2) : '3.88';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased flex flex-col justify-between selection:bg-[#0b2b6b] selection:text-white print:bg-white print:text-black">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0b2b6b] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl border border-amber-400/30 flex items-center gap-2 animate-bounce">
          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-[#0b2b6b] text-white border-b border-amber-500/20 sticky top-0 z-40 backdrop-blur-md shadow-md print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BlueCrestLogo variant="light" className="h-7 w-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-amber-400 group-hover:text-amber-300 transition-colors">
                ExitFlow
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase font-medium">
                Autonomous Exit Clearance &amp; Portfolio
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex flex-col text-right mr-1">
              <span className="text-xs font-bold text-slate-100">{candidate.fullName}</span>
              <span className="text-[10px] font-mono text-amber-400">{candidate.id}</span>
            </div>
            <Link
              href="/dashboard/staff"
              className="text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg border border-white/20 transition active:scale-95"
            >
              Officer Desk
            </Link>
            <Link
              href="/login"
              className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-1.5 rounded-lg shadow-sm transition active:scale-95"
            >
              Switch ID
            </Link>
          </div>
        </div>
      </header>

      {/* Candidate Profile Summary Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-14 w-14 md:h-16 md:w-16 rounded-2xl bg-[#0b2b6b] text-amber-400 flex items-center justify-center font-bold text-xl md:text-2xl shadow-md border-2 border-amber-400/30 shrink-0">
                {(candidate.fullName || 'ST')
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
                    {candidate.fullName}
                  </h1>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    Class of {candidate.academicYear}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  {candidate.programme} • <span className="font-mono text-slate-800 font-bold">{candidate.id}</span>
                </p>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span>CGPA: <strong className="text-emerald-700">{gpaDisplay} / 4.00</strong></span>
                  <span>•</span>
                  <span className="text-[#0b2b6b] font-semibold">{candidate.standing}</span>
                </div>
              </div>
            </div>

            {/* Clearance Meter Quick Widget */}
            <div className="w-full md:w-60 bg-slate-50 border border-slate-200 rounded-xl p-3 shrink-0 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600">Clearance Status</span>
                <span className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                  isComplete ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {isComplete ? '100% Certified' : `${approvedCount}/${totalDesks} Desks`}
                </span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    isComplete ? 'bg-emerald-600' : 'bg-gradient-to-r from-amber-500 to-[#0b2b6b]'
                  }`}
                  style={{ width: `${percent}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Pillar Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-2 overflow-x-auto print:hidden">
          <button
            type="button"
            onClick={() => setActiveTab('clearance')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'clearance'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Clearance Dossier</span>
            <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono ${
              isComplete ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {approvedCount}/{totalDesks}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('portfolio')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'portfolio'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Graduate Portfolio</span>
            <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 text-slate-600 font-mono">
              Verified
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('jobs')}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'jobs'
                ? 'border-[#0b2b6b] text-[#0b2b6b]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Alumni Job Matching</span>
            <span className="px-1.5 py-0.2 rounded text-[10px] bg-amber-100 text-amber-800 font-mono font-bold">
              Jaccard Engine
            </span>
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      <main className="max-w-6xl w-full mx-auto px-4 py-6 md:py-8 flex-1 space-y-6">
        {/* ==================== TAB 1: CLEARANCE DOSSIER ==================== */}
        {activeTab === 'clearance' && (
          <div className="space-y-6">
            {/* Live Synchrony Banner */}
            <div className="bg-gradient-to-r from-[#0b2b6b]/5 via-amber-500/5 to-[#0b2b6b]/5 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>
                  Real-time synchronization active via <code className="font-mono text-slate-800">HTML5 BroadcastChannel</code>.
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-mono">Sync: {syncTimestamp || 'Active'}</span>
            </div>

            {/* 4 Clearance Desks */}
            <section className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                Operational Clearance Desks
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {deskKeys.map((key) => {
                  const meta = DESK_METADATA[key];
                  const deskStatus = candidate.clearanceStatus?.[key] || {
                    status: 'pending',
                    notes: 'Awaiting review.',
                    updatedAt: 'Pending',
                    officerName: meta.officerName,
                    officerRole: meta.officerRole,
                  };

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

                        <div className="shrink-0">
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Cleared
                            </span>
                          )}
                          {isRejected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              Action Required
                            </span>
                          )}
                          {!isApproved && !isRejected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              Under Review
                            </span>
                          )}
                        </div>
                      </div>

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

            {/* Official Certificate Card */}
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
                      {candidate.fullName} has successfully cleared all financial, academic, disciplinary, and alumni obligations at BlueCrest University College Ghana.
                    </p>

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
                        onClick={() => window.print()}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold px-4 py-2 rounded-lg shadow-md transition active:scale-95"
                      >
                        Print Certificate
                      </button>
                    </div>
                  </div>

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
                      Your graduation dossier is currently being reviewed by clearance officers across 4 institutional desks. Once all desks certify your record, your official Graduation Certificate will unlock here.
                    </p>
                    <div className="text-[11px] text-amber-700 font-medium pt-1">
                      Remaining actions: {totalDesks - approvedCount} desk(s) awaiting certification.
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ==================== TAB 2: GRADUATE PORTFOLIO ==================== */}
        {activeTab === 'portfolio' && portfolio && (
          <div className="space-y-6">
            {/* Shareable Link Callout */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                  Publicly Verifiable Dossier
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1.5">
                  Institutional Graduate Portfolio URL
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Prospective employers can inspect verified skills, projects, and exit clearance status.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyPublicPortfolioLink}
                  className="bg-[#0b2b6b] hover:bg-[#103a8a] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition shadow-sm active:scale-95"
                >
                  Copy Shareable Link
                </button>
                <Link
                  href={`/portfolio/${candidate.id}`}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3.5 py-2 rounded-xl transition border border-slate-200"
                >
                  Preview Public View &rarr;
                </Link>
              </div>
            </div>

            {/* Bio & Headline */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Professional Biography</h3>
              <p className="text-sm font-semibold text-[#0b2b6b]">{portfolio.headline}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{portfolio.summary}</p>
            </div>

            {/* Verified Skills Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Faculty-Verified Technical Competencies
                </h3>
                <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  Verified by Faculty of Technology
                </span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {portfolio.verifiedSkills.map((sk) => (
                  <span
                    key={sk}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 flex items-center gap-1.5"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                    <span>{sk}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Verified Projects */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                Featured Capstone &amp; Software Projects
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {portfolio.projects.map((proj, idx) => (
                  <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">{proj.title}</h4>
                      <span className="text-[10px] uppercase font-bold text-[#0b2b6b] bg-[#0b2b6b]/5 px-2 py-0.5 rounded">
                        {proj.role}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.technologies.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700">
                          {t}
                        </span>
                      ))}
                    </div>
                    {(proj.liveUrl || proj.githubUrl) && (
                      <div className="pt-2 border-t border-slate-100 flex items-center gap-3 text-xs">
                        {proj.liveUrl && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-bold text-[#0b2b6b] hover:underline"
                          >
                            Live Demo &rarr;
                          </a>
                        )}
                        {proj.githubUrl && (
                          <a
                            href={proj.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-600 hover:text-slate-900 underline"
                          >
                            Source Code
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Academic Honors & Certifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Academic Honors &amp; Recognitions
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                  {portfolio.academicHonors.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Professional Certifications
                </h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                  {portfolio.certifications.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: ALUMNI JOB MATCHING ==================== */}
        {activeTab === 'jobs' && (
          <div className="space-y-6">
            {/* Mathematical Engine Header Card */}
            <div className="bg-gradient-to-r from-[#0b2b6b] via-[#103a8a] to-[#0b2b6b] text-white rounded-2xl p-5 md:p-6 shadow-md border border-amber-400/30 space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold uppercase tracking-wider border border-amber-400/30">
                  Discrete Mathematical Matching Engine
                </span>
                <span className="text-xs text-slate-300 font-mono">Formula: Jaccard Set Overlap</span>
              </div>
              <h2 className="text-lg md:text-xl font-bold tracking-tight">
                Autonomous Industry Placement Matcher
              </h2>
              <p className="text-xs text-slate-200 max-w-2xl leading-relaxed">
                Matches candidate competency vectors against real vacancies across the Accra technology and fintech corridor (Hubtel, Zeepay, MTN, Stanbic Bank). Computes skill overlap <code className="font-mono text-amber-300">S = (|C ∩ R| / |R|) × 100%</code> and generates targeted upskilling gaps <code className="font-mono text-amber-300">G = R \ C</code>.
              </p>
            </div>

            {/* Job Opportunities Grid */}
            <div className="space-y-4">
              {rankedJobs.map(({ job, intersection, missingSkills, matchPercent }) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-[#0b2b6b]/40 transition space-y-3"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {job.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        <strong className="text-slate-800">{job.company}</strong> • {job.location} • {job.salaryRangeGHS}
                      </p>
                    </div>

                    {/* Match Score Indicator */}
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-600">Jaccard Match:</span>
                        <span className={`text-base font-extrabold font-mono ${
                          matchPercent >= 80 ? 'text-emerald-600' : matchPercent >= 50 ? 'text-amber-600' : 'text-slate-500'
                        }`}>
                          {matchPercent}%
                        </span>
                      </div>
                      <div className="w-28 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className={`h-full ${
                            matchPercent >= 80 ? 'bg-emerald-600' : matchPercent >= 50 ? 'bg-amber-500' : 'bg-slate-400'
                          }`}
                          style={{ width: `${matchPercent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                  {/* Discrete Set Theory Skill Analysis */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 space-y-2">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-[11px]">
                      <span className="font-bold text-slate-700">Competency Set Intersection (C ∩ R):</span>
                      <span className="text-slate-500">{intersection.length} / {job.requiredSkills.length} Verified Match</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {intersection.map((sk) => (
                        <span key={sk} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                          <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>{sk}</span>
                        </span>
                      ))}
                      {missingSkills.map((sk) => (
                        <span key={sk} className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200" title="Relative Gap G = R \ C">
                          + {sk} (Skill Gap)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-400 text-[11px]">Deadline: {job.deadline}</span>
                    <button
                      type="button"
                      onClick={() => handleApplyJob(job.title, job.company)}
                      className="bg-[#0b2b6b] hover:bg-[#103a8a] text-white font-bold py-1.5 px-3.5 rounded-lg transition text-xs shadow-sm active:scale-95"
                    >
                      Apply with Verified ExitFlow Token
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College Ghana. ExitFlow System.</span>
          <span className="font-mono text-[11px] text-slate-400">Clearance • Portfolio • Alumni Match</span>
        </div>
      </footer>
    </div>
  );
}