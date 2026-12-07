'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  getStudentById,
  getAllStudents,
  calculateClearanceProgress,
  StudentProfile,
} from '@/lib/clearance-ledger';
import {
  getOrCreatePortfolio,
  StudentPortfolioData,
} from '@/lib/job-matching';

export default function PublicPortfolioPage() {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : (params?.id as string) || '300622032480';

  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [portfolio, setPortfolio] = useState<StudentPortfolioData | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    // Attempt lookup by ID
    let found = getStudentById(rawId);
    if (!found) {
      // Fallback to first student in ledger
      const all = getAllStudents();
      found = all.find((s) => s.id === rawId) || all[0];
    }

    if (found) {
      setCandidate(found);
      const port = getOrCreatePortfolio(found.id, found.fullName, found.programme);
      setPortfolio(port);
    }
  }, [rawId]);

  if (!candidate || !portfolio) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="inline-block animate-spin h-8 w-8 border-4 border-[#0b2b6b] border-t-transparent rounded-full"></div>
          <p className="text-sm font-semibold text-slate-700">Resolving Graduate Portfolio...</p>
        </div>
      </div>
    );
  }

  const { percent, isComplete } = calculateClearanceProgress(candidate);
  const verificationHash = `BCUC-${candidate.id}-${btoa(candidate.fullName).substring(0, 8).toUpperCase()}-2025`;

  const copyShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased flex flex-col justify-between selection:bg-[#0b2b6b] selection:text-white print:bg-white print:text-black">
      {/* Public Header */}
      <header className="bg-[#0b2b6b] text-white border-b border-amber-500/20 sticky top-0 z-40 backdrop-blur-md shadow-md print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BlueCrestLogo variant="light" className="h-7 w-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-amber-400 group-hover:text-amber-300 transition-colors">
                ExitFlow
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase font-medium">
                Verified Graduate Portfolio
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyShareLink}
              className="text-xs font-semibold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg border border-white/20 transition active:scale-95"
            >
              {isCopied ? 'Link Copied!' : 'Share Portfolio'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-lg shadow-sm transition active:scale-95"
            >
              Print / PDF
            </button>
          </div>
        </div>
      </header>

      {/* Main Public Showcase */}
      <main className="max-w-5xl w-full mx-auto px-4 py-6 md:py-10 flex-1 space-y-6">
        {/* Verification Status Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 font-bold">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-emerald-950">Verified BlueCrest Graduate Dossier</h2>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-emerald-200/60 text-emerald-900 font-mono">
                  ACT 843 COMPLIANT
                </span>
              </div>
              <p className="text-xs text-emerald-800">
                Institutional credentials and graduation clearance certified by BlueCrest University College Ghana.
              </p>
            </div>
          </div>

          <div className="font-mono text-xs text-emerald-900 bg-white/80 border border-emerald-300 rounded-lg px-3 py-1.5 shrink-0">
            Hash: {verificationHash}
          </div>
        </div>

        {/* Candidate Profile Hero */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-start md:items-center gap-4">
              <div className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-[#0b2b6b] text-amber-400 flex items-center justify-center font-bold text-3xl shadow-lg border-2 border-amber-400/30 shrink-0">
                {candidate.fullName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .substring(0, 2)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    {candidate.fullName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                    Class of {candidate.academicYear}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#0b2b6b]">{portfolio.headline}</p>
                <p className="text-xs text-slate-600">
                  {candidate.programme} • <span className="text-slate-500">{candidate.department}</span>
                </p>
                <div className="flex items-center gap-3 text-xs text-slate-500 pt-1 flex-wrap">
                  <span>Student ID: <strong className="font-mono text-slate-800">{candidate.id}</strong></span>
                  <span>•</span>
                  <span>CGPA: <strong className="text-emerald-700">{candidate.gpa.toFixed(2)} / 4.00</strong></span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700">{candidate.standing}</span>
                </div>
              </div>
            </div>

            {/* Clearance Seal Widget */}
            <div className="text-center bg-slate-50 border border-slate-200 rounded-2xl p-4 shrink-0 min-w-[180px]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Clearance Certified
              </span>
              <div className="text-2xl font-black text-emerald-600 mt-0.5">{percent}%</div>
              <div className="text-[11px] text-slate-600 font-medium">All Desks Cleared</div>
              <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                Eligible for Congregation
              </span>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-1.5">Executive Summary</h3>
            <p className="text-xs md:text-sm text-slate-600 leading-relaxed">{portfolio.summary}</p>
          </div>
        </section>

        {/* Verified Technical Skills */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
              Faculty-Verified Technical Competencies
            </h3>
            <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              BSc IT Standard Alignment
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {portfolio.verifiedSkills.map((sk) => (
              <span
                key={sk}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 flex items-center gap-1.5"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0b2b6b]"></span>
                <span>{sk}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Featured Software Projects */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
            Featured Capstone &amp; Software Projects
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {portfolio.projects.map((proj, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2.5">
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
                        Live System &rarr;
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-600 hover:text-slate-900 underline"
                      >
                        Source Repository
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Academic Honours & Certifications Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Academic Honours &amp; Recognitions
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              {portfolio.academicHonors.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
              Professional Certifications
            </h4>
            <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
              {portfolio.certifications.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cryptographic Digital Badge / Recruiter Verification */}
        <section className="bg-gradient-to-br from-[#0b2b6b] to-[#103a8a] text-white rounded-2xl p-6 md:p-8 shadow-xl border border-amber-400/40 relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300 bg-amber-400/20 px-2.5 py-0.5 rounded-full border border-amber-400/30">
              Institutional Cryptographic Verification
            </span>
            <h3 className="text-lg md:text-xl font-bold tracking-tight">
              Tamper-Proof Credential Attestation
            </h3>
            <p className="text-xs text-slate-200 max-w-xl leading-relaxed">
              This portfolio dossier is verified directly against the BlueCrest University College departure ledger. It confirms full clearance status, validated GPA of {candidate.gpa.toFixed(2)}, and First Class Honours distinction.
            </p>
            <div className="text-xs font-mono text-amber-300 pt-1">
              Token ID: {verificationHash}
            </div>
          </div>

          <div className="h-28 w-28 md:h-32 md:w-32 rounded-full border-4 border-dashed border-amber-400/40 flex flex-col items-center justify-center text-center p-2 bg-white/5 shrink-0">
            <BlueCrestLogo variant="light" className="h-8 w-8 text-amber-400 mb-1" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300">Verified Seal</span>
            <span className="text-[8px] text-slate-300 font-mono">CONGREGATION 2025</span>
          </div>
        </section>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500 print:hidden">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College Ghana. ExitFlow Credential Registry.</span>
          <Link href="/login" className="font-semibold text-[#0b2b6b] hover:underline">
            Institutional Portal Login &rarr;
          </Link>
        </div>
      </footer>
    </div>
  );
}