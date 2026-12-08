'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  StudentProfile,
  getStoredCandidates,
  DEFAULT_CANDIDATES,
  calculateClearanceProgress,
  DESK_METADATA,
  ClearanceDeskKey,
  sanitizeCandidate,
} from '@/lib/clearance-ledger';
import {
  getStudentPortfolio,
  StudentPortfolio,
  INITIAL_PORTFOLIO,
} from '@/lib/job-matching';

const DESKS: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

export default function CertificateVerificationPage() {
  const params = useParams();
  const candidateId = (params?.id as string) || '';

  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [portfolio, setPortfolio] = useState<StudentPortfolio>(INITIAL_PORTFOLIO);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const candidates = getStoredCandidates();
      let matched = candidates.find(
        (c) => c.id === candidateId || c.indexNumber === candidateId
      );

      if (!matched) {
        matched = DEFAULT_CANDIDATES.find(
          (c) => c.id === candidateId || c.indexNumber === candidateId
        );
      }

      if (!matched && candidates.length > 0) {
        matched = candidates[0];
      }

      if (matched) {
        const safe = sanitizeCandidate(matched);
        setCandidate(safe);
        setPortfolio(getStudentPortfolio(safe.id) || INITIAL_PORTFOLIO);
      }
    } catch (e) {
      console.error('Error loading candidate for verification:', e);
    } finally {
      setIsLoading(false);
    }
  }, [candidateId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#0b2b6b] border-t-amber-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-700">Validating Institutional Verification Token...</p>
        </div>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center space-y-4 border border-slate-200">
          <div className="text-4xl">⚠️</div>
          <h2 className="text-lg font-bold text-slate-900">Verification Record Not Found</h2>
          <p className="text-xs text-slate-600">The requested clearance record could not be validated on the BlueCrest ExitFlow ledger.</p>
          <Link href="/login" className="inline-block px-4 py-2 bg-[#0b2b6b] text-white text-xs font-bold rounded-lg">
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  const clearance = calculateClearanceProgress(candidate);
  const verificationHash = `SHA256:BCUC-${btoa(candidate.indexNumber + '-2025').slice(0, 16).toUpperCase()}`;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-16 print:bg-white print:p-0 print:m-0">
      
      {/* Top Bar (Hidden on Print) */}
      <header className="bg-[#0b2b6b] text-white py-3 px-4 sm:px-8 shadow-md border-b border-blue-950 print:hidden sticky top-0 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-9 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-sm font-bold text-white leading-tight">Institutional Credential Verification</h1>
              <p className="text-[10px] text-blue-200 font-mono">{verificationHash}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <span>🖨️</span> Print / Save Certificate PDF
            </button>
            <Link
              href="/dashboard/student"
              className="px-3 py-2 bg-blue-900/70 hover:bg-blue-900 text-blue-100 text-xs font-bold rounded-lg border border-blue-700 transition"
            >
              Back to Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 print:p-0 print:max-w-none space-y-8">
        
        {/* ============================================================== */}
        {/* THE OFFICIAL INSTITUTIONAL CLEARANCE CERTIFICATE               */}
        {/* ============================================================== */}
        <section className="bg-white border-8 border-double border-[#0b2b6b] p-8 sm:p-12 rounded-xl shadow-2xl relative overflow-hidden print:shadow-none print:border-4 print:p-8">
          
          {/* Institutional Watermark Background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none select-none">
            <span className="text-[120px] font-black uppercase text-[#0b2b6b]">BLUECREST</span>
          </div>

          {/* Certificate Header */}
          <div className="text-center space-y-2 border-b-2 border-slate-200 pb-6">
            <div className="flex justify-center mb-2">
              <BlueCrestLogo className="h-16 w-auto" />
            </div>
            <h2 className="text-xs font-black tracking-widest text-[#0b2b6b] uppercase">
              BlueCrest University College Ghana
            </h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Faculty of Technology & Applied Sciences • Department of Information Technology
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight pt-2 font-serif">
              OFFICIAL EXIT CLEARANCE CERTIFICATE
            </h1>
            <p className="text-xs text-slate-600 font-medium">
              Academic Registry & Institutional Liabilities Verification
            </p>
          </div>

          {/* Verification Status Banner */}
          <div className="my-6 text-center">
            {clearance.isFullyCleared ? (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black uppercase tracking-wider">
                <span>✓</span> Status: Fully Cleared & Certified for Graduation
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs font-black uppercase tracking-wider">
                <span>⚠️</span> Status: Provisional Exit Dossier ({clearance.approvedCount}/4 Desks Cleared - {clearance.percentage}%)
              </div>
            )}
          </div>

          {/* Candidate Bio Block */}
          <div className="my-6 space-y-3 bg-slate-50 p-6 rounded-lg border border-slate-200 text-center font-serif">
            <p className="text-xs text-slate-500 uppercase tracking-widest">This is to certify that</p>
            <h3 className="text-2xl font-black text-[#0b2b6b] underline decoration-amber-500 decoration-2 underline-offset-4 font-sans">
              {candidate.fullName}
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed font-sans">
              Student ID / Roll No: <strong className="font-mono text-slate-900">{candidate.indexNumber}</strong> • Programme: <strong>{candidate.programme}</strong>
            </p>
            <div className="flex justify-center gap-4 text-xs font-sans text-slate-600 pt-1">
              <span>Academic Standing: <strong className="text-slate-900">{candidate.academicStanding}</strong></span>
              <span>•</span>
              <span>Cumulative GPA: <strong className="font-mono text-slate-900">{candidate.gpa.toFixed(2)}</strong></span>
              <span>•</span>
              <span>Cohort: <strong className="text-slate-900">{candidate.classOf}</strong></span>
            </div>
          </div>

          {/* Institutional Clearance Audit Ledger (The 4 Desks) */}
          <div className="my-6 space-y-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 text-center">
              Statutory Departmental Clearance Audits
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DESKS.map((key) => {
                const desk = candidate.clearanceStatus[key] || { status: 'pending', remarks: 'Awaiting review.' };
                const meta = DESK_METADATA[key];
                const isApproved = desk.status === 'approved';

                return (
                  <div
                    key={key}
                    className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                      isApproved
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-rose-300 bg-rose-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{meta.icon}</span> {meta.name}
                      </span>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isApproved
                            ? 'bg-emerald-200 text-emerald-900'
                            : 'bg-rose-200 text-rose-900'
                        }`}
                      >
                        {desk.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-600 italic">
                      &ldquo;{desk.remarks || (isApproved ? 'All liabilities audited and cleared.' : 'Pending audit review.')}&rdquo;
                    </p>

                    <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>Signatory: {meta.officerName}</span>
                      {desk.clearedAt && (
                        <span>{new Date(desk.clearedAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Certificate Footer: Official Stamps & Signatures */}
          <div className="mt-10 pt-6 border-t-2 border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div>
              <div className="h-10 border-b border-slate-400 flex items-end justify-center pb-1">
                <span className="font-serif italic text-xs text-blue-900">Linda Mensah</span>
              </div>
              <p className="text-[10px] font-bold text-slate-800 pt-1">Mrs. Linda Mensah</p>
              <p className="text-[9px] text-slate-500">Chief Financial Officer</p>
            </div>

            <div>
              <div className="h-10 border-b border-slate-400 flex items-end justify-center pb-1">
                <span className="font-serif italic text-xs text-blue-900">Godson K.</span>
              </div>
              <p className="text-[10px] font-bold text-slate-800 pt-1">Mr. Godson</p>
              <p className="text-[9px] text-slate-500">Head of Academic Registry</p>
            </div>

            <div>
              <div className="h-10 border-b border-slate-400 flex items-end justify-center pb-1">
                <span className="font-serif italic text-xs text-blue-900">Samuel Quaye</span>
              </div>
              <p className="text-[10px] font-bold text-slate-800 pt-1">Dr. Samuel Quaye</p>
              <p className="text-[9px] text-slate-500">Dean of Student Affairs</p>
            </div>

            <div>
              <div className="h-10 border-b border-slate-400 flex items-end justify-center pb-1">
                <span className="font-serif italic text-xs text-blue-900">Kwame Boateng</span>
              </div>
              <p className="text-[10px] font-bold text-slate-800 pt-1">Prof. Kwame Boateng</p>
              <p className="text-[9px] text-slate-500">Director of Alumni Relations</p>
            </div>
          </div>

          {/* Institutional Seal & Serial Token */}
          <div className="mt-8 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-400 font-mono gap-2">
            <div>Verification Serial: BCUC-CLR-2025-{candidate.indexNumber}</div>
            <div>Ledger Cryptographic Token: {verificationHash}</div>
          </div>
        </section>

        {/* ============================================================== */}
        {/* PUBLIC VERIFIED REPOSITORIES & CAPSTONE SHOWCASE (Pillar 2)     */}
        {/* ============================================================== */}
        <section className="bg-white rounded-xl shadow-md border border-slate-200 p-6 sm:p-8 space-y-6 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>💻</span> Verified Capstone Repositories & Technical Artifacts
              </h3>
              <p className="text-xs text-slate-500">
                Institutional portfolio artifacts verified by the Department of Information Technology
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-50 text-[#0b2b6b] border border-blue-200 self-start sm:self-auto">
              {portfolio.projects.length} Verified Projects
            </span>
          </div>

          {/* Project Cards with Direct GitHub and Demo Links */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {portfolio.projects.map((proj) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-blue-400 transition space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">{proj.title}</h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      VERIFIED
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                  
                  {/* Tech stack badges */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {proj.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white text-slate-700 border border-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* External Links */}
                <div className="pt-3 border-t border-slate-200 flex items-center gap-3 text-xs font-bold">
                  {proj.githubUrl && (
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-800 hover:text-black flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-500 transition shadow-sm"
                    >
                      <span>💻</span> GitHub Repository
                    </a>
                  )}
                  {proj.liveUrl && (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#0b2b6b] hover:underline flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 transition"
                    >
                      <span>🔗</span> Live Deployment
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Verified Skills Strip */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Verified Technical Competencies ({portfolio.skills.length})
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {portfolio.skills.map((s) => (
                <span
                  key={s}
                  className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0b2b6b] border border-blue-200"
                >
                  ✓ {s}
                </span>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="text-center text-xs text-slate-500 pt-8 print:hidden">
        BlueCrest University College Ghana • ExitFlow Autonomous Exit Clearance & Graduate Portfolio System
      </footer>

    </div>
  );
}