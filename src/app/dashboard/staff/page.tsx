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

export default function StaffDashboardPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<StudentProfile[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>('');
  const [activeDesk, setActiveDesk] = useState<ClearanceDeskKey>('finance');
  const [remarksInput, setRemarksInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Alumni Coordinator Job Terminal State
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [showJobForm, setShowJobForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('Accra, Ghana');
  const [jobType, setJobType] = useState<'Full-Time' | 'Remote' | 'National Service' | 'Contract'>('Full-Time');
  const [jobMinSalary, setJobMinSalary] = useState<number>(3500);
  const [jobMaxSalary, setJobMaxSalary] = useState<number>(6000);
  const [jobSkills, setJobSkills] = useState('Next.js, TypeScript, Tailwind CSS');
  const [jobDescription, setJobDescription] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadAllData = () => {
    const list = getStoredCandidates();
    setCandidates(list);
    if (list.length > 0 && !selectedCandidateId) {
      setSelectedCandidateId(list[0].id);
    }
    const currentJobs = getStoredJobs();
    setJobs(currentJobs);
  };

  useEffect(() => {
    loadAllData();
    const unsubscribe = subscribeToLedgerSync(() => {
      loadAllData();
    });
    return () => unsubscribe();
  }, []);

  const selectedCandidate = candidates.find((c) => c.id === selectedCandidateId) || candidates[0];

  const handleClearanceAction = (status: 'approved' | 'rejected') => {
    if (!selectedCandidate) return;
    const finalRemarks = remarksInput.trim() || (status === 'approved' ? 'All liabilities cleared and validated.' : 'Clearance withheld due to outstanding liabilities.');
    const updated = updateCandidateClearance(selectedCandidate.id, activeDesk, status, finalRemarks);
    setCandidates((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setRemarksInput('');
    showToast(`Marked ${selectedCandidate.fullName} as ${status.toUpperCase()} for ${DESK_METADATA[activeDesk].name}`);
  };

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim() || !jobCompany.trim()) return;

    const skillsArray = jobSkills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newOpening = addJobOpening({
      title: jobTitle.trim(),
      company: jobCompany.trim(),
      location: jobLocation.trim() || 'Accra, Ghana',
      jobType,
      salaryMinGhs: Number(jobMinSalary),
      salaryMaxGhs: Number(jobMaxSalary),
      requiredSkills: skillsArray.length > 0 ? skillsArray : ['Information Technology'],
      description: jobDescription.trim() || 'Exciting career opportunity for BlueCrest graduates.',
    });

    setJobs((prev) => [newOpening, ...prev]);
    setJobTitle('');
    setJobCompany('');
    setJobDescription('');
    setShowJobForm(false);
    showToast(`Vacancy "${newOpening.title}" posted successfully!`);
  };

  const handleDeleteJob = (id: string) => {
    deleteJobOpening(id);
    setJobs((prev) => prev.filter((j) => j.id !== id));
    showToast('Job posting removed from alumni portal');
  };

  const handleEndorseCandidate = (job: JobOpening) => {
    if (!selectedCandidate) return;
    showToast(`Officially endorsed ${selectedCandidate.fullName} to ${job.company} for "${job.title}"!`);
  };

  const handleResetData = () => {
    if (confirm('Reset clearance database to initial BlueCrest cohort state?')) {
      resetLedgerToDefault();
      loadAllData();
      showToast('Database reset to initial BlueCrest cohort');
    }
  };

  const deskMeta = DESK_METADATA[activeDesk];
  const deskKeys: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

  const filteredCandidates = candidates.filter((c) =>
    c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.indexNumber.includes(searchQuery)
  );

  // Selected candidate portfolio & match radar calculations
  const candidatePortfolio = selectedCandidate ? getStudentPortfolio(selectedCandidate.id) : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 flex items-center gap-2 text-sm animate-fade-in">
          <span className="text-amber-400 font-bold">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Institutional Staff Header */}
      <header className="bg-[#0b2b6b] text-white border-b border-blue-950 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-10 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">ExitFlow Clearance Administration</h1>
              <p className="text-xs text-blue-200 font-medium">Faculty & Departmental Officer Console</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleResetData}
              className="px-3 py-1.5 text-xs font-semibold text-rose-200 hover:text-white bg-rose-950/60 hover:bg-rose-900 rounded border border-rose-800 transition"
              title="Reset all clearance records to original demo state"
            >
              Reset Cohort
            </button>
            <Link
              href="/dashboard/student"
              className="px-3 py-1.5 text-xs font-semibold text-blue-100 hover:text-white bg-blue-900/60 hover:bg-blue-900 rounded border border-blue-700 transition"
            >
              Switch to Student View
            </Link>
          </div>
        </div>
      </header>

      {/* Desk Switcher Tabs */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-[61px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex overflow-x-auto gap-2 py-2">
          {deskKeys.map((key) => {
            const meta = DESK_METADATA[key];
            const isActive = activeDesk === key;
            return (
              <button
                key={key}
                onClick={() => setActiveDesk(key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0b2b6b] text-white shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>{meta.icon}</span>
                <span>{meta.name}</span>
                {key === 'alumni' && (
                  <span className="ml-1 px-1.5 py-0.2 rounded text-[10px] bg-amber-400 text-slate-900 font-black">
                    CAREERS
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Staff Workstation */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Officer In-Charge Banner */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-xl p-5 text-white shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-2xl border border-white/20">
              {deskMeta.icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-extrabold tracking-wider text-amber-300">Active Operational Desk</span>
                <span className="text-xs text-blue-200">•</span>
                <span className="text-xs text-blue-200">{deskMeta.officerTitle}</span>
              </div>
              <h2 className="text-xl font-black">{deskMeta.name} Review Terminal</h2>
              <p className="text-xs text-blue-100">Officer In-Charge: <strong className="text-white">{deskMeta.officerName}</strong></p>
            </div>
          </div>

          {activeDesk === 'alumni' && (
            <button
              onClick={() => setShowJobForm(!showJobForm)}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-lg shadow-sm transition flex items-center gap-2 self-start md:self-auto"
            >
              <span>{showJobForm ? '✕ Close Job Form' : '+ Post Industry Vacancy'}</span>
            </button>
          )}
        </div>

        {/* Alumni Job Creator Drawer (Visible when activeDesk === 'alumni' & toggled) */}
        {activeDesk === 'alumni' && showJobForm && (
          <div className="bg-white rounded-xl shadow-md border border-amber-300 p-6 mb-6 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>💼</span> Post New Graduate Opportunity
                </h3>
                <p className="text-xs text-slate-500">
                  Published vacancies will be automatically matched against graduating student portfolio skill sets.
                </p>
              </div>
              <button
                onClick={() => setShowJobForm(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-700"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Associate Cloud Engineer"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Hiring Organization / Company *</label>
                <input
                  type="text"
                  required
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                  placeholder="e.g. Hubtel Ghana / Vodafone"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                  placeholder="Accra, Ghana (or Remote)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Employment Type</label>
                <select
                  value={jobType}
                  onChange={(e) => setJobType(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-white"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Remote">Remote</option>
                  <option value="National Service">National Service (NSS)</option>
                  <option value="Contract">Contract / Internship</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Min Salary (GHS)</label>
                  <input
                    type="number"
                    value={jobMinSalary}
                    onChange={(e) => setJobMinSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Max Salary (GHS)</label>
                  <input
                    type="number"
                    value={jobMaxSalary}
                    onChange={(e) => setJobMaxSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Required Skills (Comma-Separated) *</label>
                <input
                  type="text"
                  required
                  value={jobSkills}
                  onChange={(e) => setJobSkills(e.target.value)}
                  placeholder="TypeScript, Docker, AWS Cloud, Python"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Role Overview & Responsibilities</label>
                <textarea
                  rows={2}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Outline key expectations, tech stack, and qualifications..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowJobForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shadow-sm transition"
                >
                  Publish Vacancy
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 2-Column Split Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Candidate Roster (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Graduating Cohort ({candidates.length})
                </h3>
                <span className="text-[11px] font-bold text-slate-400">Class of 2025</span>
              </div>

              <input
                type="text"
                placeholder="Search index or candidate name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
              />

              <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                {filteredCandidates.map((c) => {
                  const deskStatus = c.clearanceStatus[activeDesk]?.status || 'pending';
                  const isSelected = selectedCandidate?.id === c.id;
                  const progress = calculateClearanceProgress(c);

                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCandidateId(c.id)}
                      className={`w-full text-left p-3 rounded-lg border transition flex flex-col gap-1.5 ${
                        isSelected
                          ? 'border-[#0b2b6b] bg-blue-50/70 ring-1 ring-[#0b2b6b]'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 truncate max-w-[170px]">
                          {c.fullName}
                        </span>
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                            deskStatus === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : deskStatus === 'rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {deskStatus}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-mono">{c.indexNumber}</span>
                        <span>{progress.approvedCount}/4 Cleared</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Clearance Workstation & Career Matching (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Candidate Review & Clearance Action Card */}
            {selectedCandidate ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 text-blue-900">
                        {selectedCandidate.programme}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                        GPA: {selectedCandidate.gpa ? selectedCandidate.gpa.toFixed(2) : '3.88'}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-slate-900 pt-1">{selectedCandidate.fullName}</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Index: {selectedCandidate.indexNumber} • {selectedCandidate.institutionalEmail}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-400 uppercase">Current Desk Status</p>
                    <span
                      className={`inline-block mt-1 text-xs font-black uppercase px-3 py-1 rounded-full ${
                        selectedCandidate.clearanceStatus[activeDesk]?.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : selectedCandidate.clearanceStatus[activeDesk]?.status === 'rejected'
                          ? 'bg-rose-100 text-rose-800 border border-rose-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {selectedCandidate.clearanceStatus[activeDesk]?.status || 'pending'}
                    </span>
                  </div>
                </div>

                {/* Desk-Specific Clearance Decision Box */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    {deskMeta.name} Clearance Assessment & Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={remarksInput}
                    onChange={(e) => setRemarksInput(e.target.value)}
                    placeholder={`Enter officer remarks (e.g. "Library books returned", "All outstanding fees audited", "Alumni registry profile endorsed")`}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-white"
                  />

                  <div className="flex items-center justify-between pt-1">
                    <p className="text-[11px] text-slate-500 italic">
                      Current: "{selectedCandidate.clearanceStatus[activeDesk]?.remarks || 'Pending audit.'}"
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleClearanceAction('rejected')}
                        className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                      >
                        Withhold Clearance
                      </button>
                      <button
                        onClick={() => handleClearanceAction('approved')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
                      >
                        Approve & Clear Candidate
                      </button>
                    </div>
                  </div>
                </div>

                {/* Alumni Coordinator Special Console: Candidate Job Match Radar */}
                {activeDesk === 'alumni' && candidatePortfolio && (
                  <div className="pt-4 border-t border-slate-200 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                          <span>🎯</span> Candidate Talent Match Radar ({selectedCandidate.fullName})
                        </h4>
                        <p className="text-xs text-slate-500">
                          Automated Jaccard index computation across active vacancies posted by the Alumni Relations Office
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">
                        {candidatePortfolio.skills.length} skills on file
                      </span>
                    </div>

                    <div className="space-y-3">
                      {jobs.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 text-center">No jobs posted yet. Use the top button to post a vacancy.</p>
                      ) : (
                        jobs.map((job) => {
                          const match = calculateMatchScore(candidatePortfolio.skills, job.requiredSkills);

                          return (
                            <div
                              key={job.id}
                              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition space-y-3"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-xs font-bold text-slate-900">{job.title}</h5>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-medium">
                                      {job.company}
                                    </span>
                                  </div>
                                  <p className="text-[11px] text-slate-500">{job.location} • {formatGHS(job.salaryMinGhs, job.salaryMaxGhs)}</p>
                                </div>

                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <span className="text-[10px] font-bold uppercase text-slate-400">Match</span>
                                    <p
                                      className={`text-sm font-black ${
                                        match.matchPercentage >= 70
                                          ? 'text-emerald-600'
                                          : match.matchPercentage >= 40
                                          ? 'text-amber-600'
                                          : 'text-slate-500'
                                      }`}
                                    >
                                      {match.matchPercentage}%
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleEndorseCandidate(job)}
                                    className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#0b2b6b] hover:bg-blue-900 text-white transition"
                                  >
                                    Endorse to Employer
                                  </button>
                                  <button
                                    onClick={() => handleDeleteJob(job.id)}
                                    className="text-slate-400 hover:text-rose-600 text-xs px-1"
                                    title="Delete job posting"
                                  >
                                    🗑️
                                  </button>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 text-[11px] pt-1 border-t border-slate-100">
                                <span className="font-bold text-slate-600">Matched:</span>
                                {match.matchedSkills.length === 0 ? (
                                  <span className="text-slate-400 italic">None</span>
                                ) : (
                                  match.matchedSkills.map((s) => (
                                    <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                                      ✓ {s}
                                    </span>
                                  ))
                                )}

                                {match.missingSkills.length > 0 && (
                                  <>
                                    <span className="font-bold text-amber-700 ml-2">Missing Gaps:</span>
                                    {match.missingSkills.map((s) => (
                                      <span key={s} className="px-2 py-0.5 rounded text-[10px] bg-amber-50 text-amber-800 border border-amber-200">
                                        {s}
                                      </span>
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
                Select a candidate from the roster on the left.
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}