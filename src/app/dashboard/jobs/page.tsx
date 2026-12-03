'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCurrentUserSession, DEFAULT_JOB_ROLES } from '@/lib/supabase';
import { JobPosting, UserProfile } from '@/types/database';

interface MatchAnalysis {
  matchPercentage: number;
  matchedSkills: string[];
  gapSkills: string[];
}

export default function StudentCareerMatcherPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [studentSkills, setStudentSkills] = useState<string[]>([
    'React', 'Next.js', 'TypeScript', 'Tailwind CSS',
    'Node.js', 'Express', 'PostgreSQL', 'Supabase RLS',
    'REST APIs', 'Docker', 'Git', 'CI/CD', 'SQL Constraints'
  ]);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const [filterThreshold, setFilterThreshold] = useState<number>(0);

  useEffect(() => {
    const session = getCurrentUserSession();
    if (!session) {
      router.push('/login');
      return;
    }
    setCurrentUser(session);

    // Load portfolio skills
    try {
      const storedPortfolio = localStorage.getItem(`bcuc_portfolio_${session.student_id || session.id}`);
      if (storedPortfolio) {
        const parsed = JSON.parse(storedPortfolio);
        if (parsed.primarySkills && parsed.primarySkills.length > 0) {
          setStudentSkills(parsed.primarySkills);
        }
      }
    } catch {
      // Fallback to default skills
    }

    // Load jobs from master coordinator board or defaults
    try {
      const storedJobs = localStorage.getItem('bcuc_jobs_master_v2');
      if (storedJobs) {
        setJobs(JSON.parse(storedJobs));
      } else {
        setJobs(DEFAULT_JOB_ROLES);
        localStorage.setItem('bcuc_jobs_master_v2', JSON.stringify(DEFAULT_JOB_ROLES));
      }
    } catch {
      setJobs(DEFAULT_JOB_ROLES);
    }

    // Load applied jobs list
    try {
      const apps = localStorage.getItem(`bcuc_apps_${session.student_id || session.id}`);
      if (apps) {
        setAppliedJobIds(JSON.parse(apps));
      }
    } catch {
      // Fallback empty
    }
  }, [router]);

  /**
   * Discrete Set-Theoretic Skill Match Computation:
   * S = (|C ∩ R| / |R|) * 100%
   * Skill Gap = R \ C
   */
  const computeJobMatch = (job: JobPosting): MatchAnalysis => {
    const required = job.required_skills || job.skills || [];
    if (required.length === 0) {
      return { matchPercentage: 100, matchedSkills: [], gapSkills: [] };
    }

    const normalizedStudentSkills = studentSkills.map((s: string) => s.toLowerCase().trim());
    const matched: string[] = [];
    const gaps: string[] = [];

    required.forEach((req: string) => {
      if (normalizedStudentSkills.includes(req.toLowerCase().trim())) {
        matched.push(req);
      } else {
        gaps.push(req);
      }
    });

    const matchPercentage = Math.round((matched.length / required.length) * 100);
    return { matchPercentage, matchedSkills: matched, gapSkills: gaps };
  };

  const handleApply = (jobId: string, company: string, title: string) => {
    setApplyingJobId(jobId);
    setTimeout(() => {
      const updated = [...appliedJobIds, jobId];
      setAppliedJobIds(updated);
      const key = `bcuc_apps_${currentUser?.student_id || currentUser?.id || 'default'}`;
      localStorage.setItem(key, JSON.stringify(updated));
      setApplyingJobId(null);
      alert(`Application officially submitted to ${company} for '${title}' with your BlueCrest verified exit credentials and technical portfolio!`);
    }, 500);
  };

  const analyzedJobs = jobs.map((job) => {
    const analysis = computeJobMatch(job);
    return {
      ...job,
      matchPercentage: analysis.matchPercentage,
      matchedSkills: analysis.matchedSkills,
      gapSkills: analysis.gapSkills
    };
  });

  const filteredJobs = analyzedJobs
    .filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesThreshold = job.matchPercentage >= filterThreshold;
      return matchesSearch && matchesThreshold;
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <header className="bg-[#0b2b6b] text-white border-b border-blue-900 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded bg-[#f59e0b] text-[#0b2b6b] flex items-center justify-center font-bold text-lg shadow-sm">
              BC
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight">BlueCrest ExitFlow</h1>
              <p className="text-xs text-blue-200">Discrete Set-Theoretic Career Skill Matcher</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/dashboard/portfolio"
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-blue-900/60 hover:bg-blue-800 text-white border border-blue-700 transition flex items-center space-x-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Technical Portfolio</span>
            </Link>
            <Link
              href="/dashboard/student"
              className="px-3 py-1.5 text-xs font-semibold rounded-md bg-[#f59e0b] hover:bg-amber-600 text-slate-900 transition flex items-center space-x-1.5 cursor-pointer"
            >
              <span>Clearance Hub</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-[#f59e0b] uppercase tracking-wider">Algorithmic Career Alignment</span>
              <h2 className="text-xl font-black text-[#0b2b6b]">Set-Theoretic Skill Deficiency & Alignment Engine</h2>
              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                Calculates skill compatibility using set intersection S = (|C ∩ R| / |R|) × 100%,
                comparing your technical portfolio capabilities (C) with industry job requirements (R).
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 font-mono text-xs text-slate-700 space-y-1 shrink-0">
              <p className="font-bold text-[#0b2b6b]">Active Skills Registered: {studentSkills.length}</p>
              <p className="text-2xs text-slate-500 truncate max-w-xs">{studentSkills.join(', ')}</p>
              <Link href="/dashboard/portfolio" className="text-2xs text-blue-700 underline font-semibold block pt-1 cursor-pointer">
                Edit portfolio skills &rarr;
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <svg className="w-4 h-4 text-slate-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by role, company, or tech..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-slate-50"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
            <span className="text-xs font-bold text-slate-600">Min Match Score:</span>
            <div className="flex space-x-1.5">
              {[0, 50, 75, 90].map((threshold) => (
                <button
                  key={threshold}
                  onClick={() => setFilterThreshold(threshold)}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                    filterThreshold === threshold
                      ? 'bg-[#0b2b6b] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                  }`}
                >
                  {threshold === 0 ? 'All' : `${threshold}%+`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredJobs.length === 0 ? (
            <div className="col-span-full bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">No career opportunities match your criteria.</p>
              <button
                onClick={() => { setSearchQuery(''); setFilterThreshold(0); }}
                className="text-xs font-bold text-[#0b2b6b] underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const isApplied = appliedJobIds.includes(job.id);
              const isCurrentlyApplying = applyingJobId === job.id;

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-xs font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                          {job.type}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900 mt-1">{job.title}</h3>
                        <p className="text-xs font-semibold text-slate-600">{job.company} • {job.location}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className={`text-xl font-black ${
                          job.matchPercentage >= 75
                            ? 'text-emerald-700'
                            : job.matchPercentage >= 50
                            ? 'text-amber-600'
                            : 'text-rose-600'
                        }`}>
                          {job.matchPercentage}%
                        </div>
                        <span className="text-2xs font-semibold text-slate-400 block">Skill Match</span>
                      </div>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                      <div
                        className={`h-full transition-all duration-500 ${
                          job.matchPercentage >= 75
                            ? 'bg-emerald-500'
                            : job.matchPercentage >= 50
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${job.matchPercentage}%` }}
                      />
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div>
                        <span className="text-2xs font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                          Matched Skills (C ∩ R) — {job.matchedSkills.length}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {job.matchedSkills.length > 0 ? (
                            job.matchedSkills.map((s, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 text-2xs font-bold rounded bg-emerald-50 text-emerald-800 border border-emerald-300"
                              >
                                &#10003; {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-2xs text-slate-400 italic">No direct matches</span>
                          )}
                        </div>
                      </div>

                      {job.gapSkills.length > 0 && (
                        <div>
                          <span className="text-2xs font-bold text-amber-800 uppercase tracking-wider block mb-1">
                            Skill Gap (R \ C) — {job.gapSkills.length}
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {job.gapSkills.map((s, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 text-2xs font-semibold rounded bg-amber-50 text-amber-900 border border-amber-300"
                              >
                                + {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                    <span className="text-2xs text-slate-400">
                      Deadline: {new Date(job.deadline).toLocaleDateString()}
                    </span>

                    <button
                      onClick={() => handleApply(job.id, job.company, job.title)}
                      disabled={isApplied || isCurrentlyApplying}
                      className={`px-4 py-2 text-xs font-bold rounded-lg transition shadow-xs cursor-pointer ${
                        isApplied
                          ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                          : isCurrentlyApplying
                          ? 'bg-slate-400 text-white cursor-wait'
                          : 'bg-[#0b2b6b] hover:bg-blue-900 text-white'
                      }`}
                    >
                      {isApplied ? 'Application Submitted' : isCurrentlyApplying ? 'Submitting...' : 'Apply with Portfolio'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}