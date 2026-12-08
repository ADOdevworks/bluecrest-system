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
  sanitizeCandidate,
  DESK_METADATA,
  ClearanceDeskKey,
} from '@/lib/clearance-ledger';
import {
  JobOpening,
  StudentPortfolio,
  getStoredJobs,
  getStudentPortfolio,
  calculateMatchScore,
  addSkillToPortfolio,
  removeSkillFromPortfolio,
  formatGHS,
  INITIAL_PORTFOLIO,
} from '@/lib/job-matching';

const SUGGESTIONS = ['TypeScript', 'Next.js', 'React', 'Python', 'PostgreSQL', 'Docker', 'AWS Cloud', 'Tailwind CSS'];
const DESKS: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

export default function StudentDashboardPage() {
  const router = useRouter();
  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [portfolio, setPortfolio] = useState<StudentPortfolio>(INITIAL_PORTFOLIO);
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [applied, setApplied] = useState<Record<string, boolean>>({});

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refresh = () => {
    try {
      const active = getActiveCandidate();
      const safe = sanitizeCandidate(active);
      setCandidate(safe);
      setPortfolio(getStudentPortfolio(safe.id) || INITIAL_PORTFOLIO);
      setJobs(getStoredJobs() || []);
    } catch (e) {
      console.warn('Student portal refresh handled safely:', e);
    }
  };

  useEffect(() => {
    refresh();
    const unsubscribe = subscribeToLedgerSync(() => refresh());
    return () => unsubscribe();
  }, [router]);

  const onAddSkill = (skill: string) => {
    const s = skill.trim();
    if (!s || !candidate) return;
    const updated = addSkillToPortfolio(candidate.id, s);
    setPortfolio(updated);
    setNewSkill('');
    notify(`Added skill: "${s}"`);
  };

  const onRemoveSkill = (skill: string) => {
    if (!candidate) return;
    const updated = removeSkillFromPortfolio(candidate.id, skill);
    setPortfolio(updated);
    notify(`Removed skill: "${skill}"`);
  };

  if (!candidate) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0b2b6b] border-t-amber-500 rounded-full animate-spin" />
      </div>
    );
  }

  const clearance = calculateClearanceProgress(candidate);
  const skills = Array.isArray(portfolio?.skills) ? portfolio.skills : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700">
          <span className="text-amber-400 font-bold">✓</span>
          <span>{toast}</span>
        </div>
      )}

      {/* Institutional Header */}
      <header className="bg-[#0b2b6b] text-white sticky top-0 z-40 shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-9 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-sm font-bold text-white leading-tight">ExitFlow Portal</h1>
              <p className="text-[11px] text-blue-200">BlueCrest University College Ghana</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-xs font-bold text-white">{candidate.fullName}</p>
              <p className="text-[10px] text-amber-300 font-mono">{candidate.indexNumber}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('bcuc_exitflow_active_v7');
                router.push('/login');
              }}
              className="px-3 py-1 text-xs bg-blue-900/60 hover:bg-blue-900 rounded border border-blue-700 text-blue-100"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Workstation */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Candidate Summary Card */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex gap-2 flex-wrap text-[11px] font-bold">
              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-900 uppercase">{candidate.academicStanding || 'First Class Honours'}</span>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900">{candidate.classOf || 'Class of 2025'}</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono">GPA: {typeof candidate.gpa === 'number' ? candidate.gpa.toFixed(2) : '3.88'}</span>
            </div>
            <h2 className="text-xl font-black text-slate-900 pt-1">{candidate.fullName}</h2>
            <p className="text-xs text-slate-500">{candidate.programme} • <span className="font-mono">{candidate.indexNumber}</span> • {candidate.institutionalEmail}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/verify/${candidate.id}`);
                notify('Public link copied!');
              }}
              className="px-3 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg border border-slate-300 transition"
            >
              🔗 Copy Public Link
            </button>
            <Link
              href={`/verify/${candidate.id}`}
              className={`px-3 py-2 text-xs font-bold rounded-lg transition ${
                clearance.isFullyCleared ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm' : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              📜 Institutional Certificate {clearance.isFullyCleared ? '✓' : `(${clearance.percentage}%)`}
            </Link>
          </div>
        </section>

        {/* Pillar 1: Clearance Dossier */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>🏛️</span> Pillar 1: Institutional Clearance Dossier ({clearance.approvedCount}/4 Cleared)
            </h3>
            <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${clearance.isFullyCleared ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {clearance.isFullyCleared ? 'Fully Certified' : 'In Review'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DESKS.map((key) => {
              const desk = candidate?.clearanceStatus?.[key] || { status: 'pending', remarks: 'Awaiting audit.' };
              const meta = DESK_METADATA[key] || { name: key, icon: '📋', officerName: 'Officer' };
              const isApp = desk.status === 'approved';
              return (
                <div key={key} className={`p-4 rounded-xl border bg-white shadow-sm space-y-2 ${isApp ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-lg">{meta.icon}</span>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${isApp ? 'bg-emerald-100 text-emerald-800' : desk.status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'}`}>
                      {desk.status}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{meta.name}</h4>
                    <p className="text-[10px] text-slate-500">{meta.officerName}</p>
                  </div>
                  <p className="text-[11px] text-slate-600 italic border-t border-slate-100 pt-2">
                    &ldquo;{desk.remarks || 'Pending audit.'}&rdquo;
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pillar 2: Portfolio Studio */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>💼</span> Pillar 2: Graduate Portfolio Studio
            </h3>
            <p className="text-xs text-slate-500">Manage verified competencies for automated alumni placement</p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-slate-700 uppercase">Verified Skills ({skills.length})</label>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0b2b6b] border border-blue-200">
                  {s}
                  <button onClick={() => onRemoveSkill(s)} className="text-slate-400 hover:text-rose-600 font-bold">×</button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-sm pt-1">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAddSkill(newSkill); } }}
                placeholder="Enter skill (e.g. Next.js, Docker)"
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
              />
              <button onClick={() => onAddSkill(newSkill)} className="px-3 py-1.5 text-xs font-bold bg-[#0b2b6b] text-white rounded-lg hover:bg-blue-900 transition">
                Add
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-500 font-semibold">Suggested:</span>
              {SUGGESTIONS.filter((s) => !skills.includes(s)).map((s) => (
                <button key={s} onClick={() => onAddSkill(s)} className="px-2 py-0.5 rounded text-[10px] bg-slate-100 hover:bg-amber-100 text-slate-600 border border-slate-200 transition">
                  + {s}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Pillar 3: Alumni Career Matching */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>🎯</span> Pillar 3: Alumni Career Matching Radar
            </h3>
            <p className="text-xs text-slate-500">Live Jaccard similarity calculated against vacancies posted by Alumni Coordinator Prof. Kwame Boateng</p>
          </div>

          <div className="space-y-3">
            {jobs.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No active vacancies posted yet.</p>
            ) : (
              jobs.map((job) => {
                const match = calculateMatchScore(skills, job.requiredSkills);
                const isApp = applied[job.id];
                return (
                  <div key={job.id} className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 transition space-y-3 bg-white">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">{job.title}</h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">{job.jobType}</span>
                        </div>
                        <p className="text-xs text-slate-600">{job.company} • {job.location} • {formatGHS(job.salaryMinGhs, job.salaryMaxGhs)}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Jaccard Match</span>
                          <span className={`text-base font-black ${match.matchPercentage >= 70 ? 'text-emerald-600' : match.matchPercentage >= 40 ? 'text-amber-600' : 'text-slate-500'}`}>
                            {match.matchPercentage}%
                          </span>
                        </div>
                        <button
                          disabled={isApp}
                          onClick={() => { setApplied({ ...applied, [job.id]: true }); notify(`Applied for ${job.title} at ${job.company}!`); }}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${isApp ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-[#0b2b6b] hover:bg-blue-900 text-white'}`}
                        >
                          {isApp ? 'Applied ✓' : 'Apply Now'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600">{job.description}</p>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-bold text-slate-500">Matched ({match.matchedSkills.length}):</span>
                      {match.matchedSkills.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">✓ {s}</span>
                      ))}

                      {match.missingSkills.length > 0 && (
                        <>
                          <span className="font-bold text-amber-700 ml-2">Gaps ({match.missingSkills.length}):</span>
                          {match.missingSkills.map((s) => (
                            <button key={s} onClick={() => onAddSkill(s)} className="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-medium">
                              + {s}
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

      </main>
    </div>
  );
}