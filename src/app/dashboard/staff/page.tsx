'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  StudentProfile,
  ClearanceDeskKey,
  DESK_METADATA,
  getStoredCandidates,
  updateCandidateClearance,
  subscribeToLedgerSync,
  calculateClearanceProgress,
  resetLedgerToDefault,
} from '@/lib/clearance-ledger';
import {
  JobOpening,
  getStoredJobs,
  addJobOpening,
  deleteJobOpening,
  getStudentPortfolio,
  calculateMatchScore,
  formatGHS,
} from '@/lib/job-matching';

const DESKS: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

export default function StaffDashboardPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<StudentProfile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [activeDesk, setActiveDesk] = useState<ClearanceDeskKey>('registry');
  const [remarks, setRemarks] = useState('');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Alumni Job Terminal state
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('Accra, Ghana');
  const [jobType, setJobType] = useState<'Full-Time' | 'Remote' | 'National Service' | 'Contract'>('Full-Time');
  const [jobMin, setJobMin] = useState<number>(4000);
  const [jobMax, setJobMax] = useState<number>(7500);
  const [jobSkills, setJobSkills] = useState('TypeScript, Next.js, PostgreSQL');
  const [jobDesc, setJobDesc] = useState('');

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = () => {
    try {
      const list = getStoredCandidates();
      setCandidates(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
      }
      setJobs(getStoredJobs() || []);
    } catch (e) {
      console.warn('Staff portal load handled safely:', e);
    }
  };

  // Detect desk passed from login via query parameter or stored preference
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const deskParam = params.get('desk') as ClearanceDeskKey;
      const storedDesk = localStorage.getItem('bcuc_exitflow_active_staff_desk') as ClearanceDeskKey;
      const targetDesk = deskParam || storedDesk;

      if (targetDesk && DESKS.includes(targetDesk)) {
        setActiveDesk(targetDesk);
      }
    }
    loadData();
    const unsubscribe = subscribeToLedgerSync(() => loadData());
    return () => unsubscribe();
  }, []);

  const handleDeskSwitch = (desk: ClearanceDeskKey) => {
    setActiveDesk(desk);
    if (typeof window !== 'undefined') {
      localStorage.setItem('bcuc_exitflow_active_staff_desk', desk);
    }
  };

  const selected = candidates.find((c) => c.id === selectedId) || candidates[0] || null;
  const deskMeta = DESK_METADATA[activeDesk] || DESK_METADATA.registry;

  const handleClearance = (status: 'approved' | 'rejected') => {
    if (!selected) return;
    const finalRemarks = remarks.trim() || (status === 'approved' ? 'Liabilities cleared and validated.' : 'Clearance withheld.');
    const updated = updateCandidateClearance(selected.id, activeDesk, status, finalRemarks);
    setCandidates((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setRemarks('');
    notify(`Marked ${selected.fullName} as ${status.toUpperCase()} for ${deskMeta.name}`);
  };

  const handleAddJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobCompany.trim()) return;
    const skillsArr = jobSkills.split(',').map((s) => s.trim()).filter(Boolean);
    const created = addJobOpening({
      title: jobTitle.trim(),
      company: jobCompany.trim(),
      location: jobLocation.trim() || 'Accra, Ghana',
      jobType,
      salaryMinGhs: Number(jobMin) || 3000,
      salaryMaxGhs: Number(jobMax) || 6000,
      requiredSkills: skillsArr.length > 0 ? skillsArr : ['IT'],
      description: jobDesc.trim() || 'Career opportunity for BlueCrest graduates.',
    });
    setJobs(getStoredJobs());
    setJobTitle('');
    setJobCompany('');
    setJobDesc('');
    setShowForm(false);
    notify(`Posted vacancy: "${created.title}"`);
  };

  const handleDeleteJob = (id: string) => {
    deleteJobOpening(id);
    setJobs(getStoredJobs());
    notify('Vacancy removed');
  };

  const handleReset = () => {
    if (confirm('Reset cohort to initial BlueCrest registry demo state?')) {
      resetLedgerToDefault();
      loadData();
      notify('Cohort reset to defaults');
    }
  };

  const filtered = candidates.filter((c) =>
    (c.fullName || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.indexNumber || '').includes(search)
  );

  const portfolio = selected ? getStudentPortfolio(selected.id) : null;
  const candSkills = portfolio?.skills || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      {toast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700">
          <span className="text-amber-400 font-bold">✓</span>
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className="bg-[#0b2b6b] text-white sticky top-0 z-40 shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-9 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-sm font-bold text-white leading-tight">ExitFlow Administration</h1>
              <p className="text-[11px] text-blue-200">Departmental Officer Console</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-xs bg-rose-950/60 hover:bg-rose-900 rounded border border-rose-800 text-rose-200"
            >
              Reset Cohort
            </button>
            <Link
              href="/dashboard/student"
              className="px-3 py-1 text-xs bg-blue-900/60 hover:bg-blue-900 rounded border border-blue-700 text-blue-100"
            >
              Student Portal →
            </Link>
          </div>
        </div>
      </header>

      {/* Desk Switcher Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-[57px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex gap-2 py-2 overflow-x-auto">
          {DESKS.map((key) => {
            const meta = DESK_METADATA[key];
            const active = activeDesk === key;
            return (
              <button
                key={key}
                onClick={() => handleDeskSwitch(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  active ? 'bg-[#0b2b6b] text-white shadow-sm' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{meta.icon}</span>
                <span>{meta.name}</span>
                {key === 'alumni' && (
                  <span className="ml-1 px-1 py-0.2 rounded text-[9px] bg-amber-400 text-slate-900 font-black">
                    JOBS
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workstation */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        
        {/* Officer In-Charge Banner */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-xl p-4 text-white shadow flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{deskMeta.icon}</span>
            <div>
              <p className="text-[10px] uppercase font-bold text-amber-300">Active Operational Desk</p>
              <h2 className="text-lg font-black">{deskMeta.name} Review Workstation</h2>
              <p className="text-xs text-blue-200">Officer: <strong className="text-white">{deskMeta.officerName}</strong> ({deskMeta.officerTitle})</p>
            </div>
          </div>
          {activeDesk === 'alumni' && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg transition self-start md:self-auto"
            >
              {showForm ? '✕ Close Job Form' : '+ Post Industry Vacancy'}
            </button>
          )}
        </div>

        {/* Post Job Form (Alumni Desk) */}
        {activeDesk === 'alumni' && showForm && (
          <form onSubmit={handleAddJob} className="bg-white rounded-xl border border-amber-300 p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Post Graduate Opportunity (Alumni Relations Office)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Associate Web Developer"
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Organization / Employer *</label>
                <input
                  type="text"
                  required
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                  placeholder="e.g. Hubtel Ghana"
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  placeholder="Accra, Ghana"
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Job Type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Remote">Remote</option>
                  <option value="National Service">National Service (NSS)</option>
                  <option value="Contract">Contract</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Required Skills (Comma-Separated) *</label>
                <input
                  type="text"
                  required
                  value={jobSkills}
                  onChange={(e) => setJobSkills(e.target.value)}
                  placeholder="TypeScript, Next.js, Docker"
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Min (GHS)</label>
                  <input
                    type="number"
                    value={jobMin}
                    onChange={(e) => setJobMin(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Max (GHS)</label>
                  <input
                    type="number"
                    value={jobMax}
                    onChange={(e) => setJobMax(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Role Overview</label>
                <textarea
                  rows={2}
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value)}
                  placeholder="Key responsibilities and qualifications..."
                  className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold rounded-lg"
              >
                Publish Vacancy
              </button>
            </div>
          </form>
        )}

        {/* 2-Column Split: Roster & Workstation */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Cohort Roster (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Class of 2025 Cohort</h3>
              <span className="text-[10px] font-bold text-slate-400 font-mono">{candidates.length} Registered</span>
            </div>

            <input
              type="text"
              placeholder="Search by name or index..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
            />

            <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-1">
              {filtered.map((c) => {
                const isSel = selected?.id === c.id;
                const status = c?.clearanceStatus?.[activeDesk]?.status || 'pending';
                const progress = calculateClearanceProgress(c);

                return (
                  <button
                    key={c.id}
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full text-left p-2.5 rounded-lg border transition text-xs flex flex-col gap-1 ${
                      isSel ? 'border-[#0b2b6b] bg-blue-50/70 ring-1 ring-[#0b2b6b]' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 truncate max-w-[160px]">{c.fullName}</span>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        status === 'approved' ? 'bg-emerald-100 text-emerald-800' : status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>{c.indexNumber}</span>
                      <span>{progress.approvedCount}/4 Cleared</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Review Workstation & Talent Radar (8 Cols) */}
          <div className="lg:col-span-8 space-y-5">
            {selected ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex gap-2 items-center">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-900 uppercase">
                        {selected.programme}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        GPA: {typeof selected.gpa === 'number' ? selected.gpa.toFixed(2) : '3.88'}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 pt-1">{selected.fullName}</h3>
                    <p className="text-xs text-slate-500 font-mono">{selected.indexNumber} • {selected.institutionalEmail}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Desk Status</p>
                    <span className={`text-xs font-black uppercase px-2.5 py-1 rounded-full ${
                      selected?.clearanceStatus?.[activeDesk]?.status === 'approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selected?.clearanceStatus?.[activeDesk]?.status === 'rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {selected?.clearanceStatus?.[activeDesk]?.status || 'pending'}
                    </span>
                  </div>
                </div>

                {/* Clearance Decision Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase">
                    {deskMeta.name} Assessment & Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter audit remarks..."
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                  />
                  <div className="flex items-center justify-between pt-1">
                    <p className="text-[11px] text-slate-500 italic truncate max-w-xs">
                      Current: &ldquo;{selected?.clearanceStatus?.[activeDesk]?.remarks || 'Pending audit.'}&rdquo;
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleClearance('rejected')}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition"
                      >
                        Withhold
                      </button>
                      <button
                        onClick={() => handleClearance('approved')}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                      >
                        Approve Clearance
                      </button>
                    </div>
                  </div>
                </div>

                {/* Alumni Desk: Talent Match Radar */}
                {activeDesk === 'alumni' && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase text-slate-700 flex items-center gap-1.5">
                        <span>🎯</span> Candidate Talent Radar ({candSkills.length} Verified Skills)
                      </h4>
                      <span className="text-[11px] text-slate-500">{jobs.length} Active Vacancies</span>
                    </div>

                    <div className="space-y-2.5">
                      {jobs.length === 0 ? (
                        <p className="text-xs text-slate-400 py-3 text-center">No jobs posted yet.</p>
                      ) : (
                        jobs.map((j) => {
                          const match = calculateMatchScore(candSkills, j.requiredSkills);
                          return (
                            <div key={j.id} className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h5 className="text-xs font-bold text-slate-900">{j.title}</h5>
                                  <p className="text-[11px] text-slate-500">{j.company} • {formatGHS(j.salaryMinGhs, j.salaryMaxGhs)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <div className="text-right">
                                    <span className="text-[9px] uppercase font-bold text-slate-400 block">Match</span>
                                    <span className={`text-xs font-black ${
                                      match.matchPercentage >= 70 ? 'text-emerald-600' : match.matchPercentage >= 40 ? 'text-amber-600' : 'text-slate-500'
                                    }`}>
                                      {match.matchPercentage}%
                                    </span>
                                  </div>
                                  <button
                                    onClick={() => notify(`Endorsed ${selected.fullName} to ${j.company}!`)}
                                    className="px-2.5 py-1 text-xs font-bold rounded bg-[#0b2b6b] text-white hover:bg-blue-900 transition"
                                  >
                                    Endorse
                                  </button>
                                  <button
                                    onClick={() => handleDeleteJob(j.id)}
                                    className="text-slate-400 hover:text-rose-600 text-xs px-1"
                                    title="Delete job"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] pt-1 border-t border-slate-100">
                                <span className="font-bold text-slate-500">Matched:</span>
                                {match.matchedSkills.length === 0 ? (
                                  <span className="text-slate-400 italic">None</span>
                                ) : (
                                  match.matchedSkills.map((s) => (
                                    <span key={s} className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">✓ {s}</span>
                                  ))
                                )}

                                {match.missingSkills.length > 0 && (
                                  <>
                                    <span className="font-bold text-amber-700 ml-1.5">Gaps:</span>
                                    {match.missingSkills.map((s) => (
                                      <span key={s} className="px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200">{s}</span>
                                    ))}
                                  </>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-8 text-center text-slate-500 border border-slate-200">
                Select a candidate from the roster.
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}