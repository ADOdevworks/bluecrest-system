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
  JobOpening,
  StudentPortfolio,
  getStoredJobs,
  getStudentPortfolio,
  calculateMatchScore,
  addSkillToPortfolio,
  removeSkillFromPortfolio,
  addProjectToPortfolio,
  deleteProjectFromPortfolio,
  formatGHS,
  INITIAL_PORTFOLIO,
} from '@/lib/job-matching';

const SUGGESTED_SKILLS = [
  'TypeScript', 'Next.js', 'React', 'Node.js', 'Python',
  'PostgreSQL', 'Docker', 'AWS Cloud', 'Tailwind CSS', 'Git & GitHub',
  'RESTful APIs', 'Cybersecurity', 'Financial Auditing', 'GraphQL'
];

export default function StudentDashboardPage() {
  const router = useRouter();
  const [candidate, setCandidate] = useState<StudentProfile | null>(null);
  const [portfolio, setPortfolio] = useState<StudentPortfolio>(INITIAL_PORTFOLIO);
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    technologies: '',
    liveUrl: '',
    githubUrl: '',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [appliedJobs, setAppliedJobs] = useState<Record<string, boolean>>({});

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const loadData = () => {
    const active = getActiveCandidate();
    if (!active) {
      router.push('/login');
      return;
    }
    setCandidate(active);
    const p = getStudentPortfolio(active.id);
    setPortfolio(p);
    const j = getStoredJobs();
    setJobs(j);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToLedgerSync(() => {
      loadData();
    });
    return () => unsubscribe();
  }, [router]);

  const handleAddSkill = (skillToAdd?: string) => {
    const skill = (skillToAdd || newSkillInput).trim();
    if (!skill || !candidate) return;
    const updated = addSkillToPortfolio(candidate.id, skill);
    setPortfolio(updated);
    setNewSkillInput('');
    showToast(`Added skill: "${skill}"`);
  };

  const handleRemoveSkill = (skill: string) => {
    if (!candidate) return;
    const updated = removeSkillFromPortfolio(candidate.id, skill);
    setPortfolio(updated);
    showToast(`Removed skill: "${skill}"`);
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidate || !newProject.title.trim()) return;

    const techArray = newProject.technologies
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const updated = addProjectToPortfolio(candidate.id, {
      title: newProject.title.trim(),
      description: newProject.description.trim(),
      technologies: techArray.length > 0 ? techArray : ['Web Development'],
      liveUrl: newProject.liveUrl.trim() || undefined,
      githubUrl: newProject.githubUrl.trim() || undefined,
    });

    setPortfolio(updated);
    setNewProject({ title: '', description: '', technologies: '', liveUrl: '', githubUrl: '' });
    setIsAddingProject(false);
    showToast(`Project "${newProject.title}" added to showcase!`);
  };

  const handleDeleteProject = (projectId: string) => {
    if (!candidate) return;
    const updated = deleteProjectFromPortfolio(candidate.id, projectId);
    setPortfolio(updated);
    showToast('Project removed from portfolio');
  };

  const handleApply = (job: JobOpening) => {
    setAppliedJobs((prev) => ({ ...prev, [job.id]: true }));
    showToast(`Application submitted for ${job.title} at ${job.company}!`);
  };

  const copyPortfolioLink = () => {
    if (!candidate) return;
    const url = `${window.location.origin}/verify/${candidate.id}`;
    navigator.clipboard.writeText(url);
    showToast('Public portfolio link copied to clipboard!');
  };

  if (isLoading || !candidate) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-amber-500 rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-700">Loading ExitFlow Dossier...</p>
        </div>
      </div>
    );
  }

  const clearance = calculateClearanceProgress(candidate);
  const desks: ClearanceDeskKey[] = ['finance', 'registry', 'affairs', 'alumni'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl border border-slate-700 flex items-center gap-2 text-sm">
          <span className="text-amber-400 font-bold">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Institutional Header */}
      <header className="bg-[#0b2b6b] text-white border-b border-blue-950 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-10 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">ExitFlow Portal</h1>
              <p className="text-xs text-blue-200 font-medium">BlueCrest University College Ghana</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-white">{candidate.fullName}</p>
              <p className="text-xs text-amber-300 font-mono">{candidate.indexNumber}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('bcuc_exitflow_active_v6');
                router.push('/login');
              }}
              className="px-3 py-1.5 text-xs font-semibold text-blue-100 hover:text-white bg-blue-900/60 hover:bg-blue-900 rounded border border-blue-700 transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Candidate Profile Summary Card */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-blue-100 text-blue-900">
                  {candidate.academicStanding || 'First Class Honours'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                  Class of 2025
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-slate-100 text-slate-700">
                  GPA: {candidate.gpa ? candidate.gpa.toFixed(2) : '3.88'} / 4.00
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight pt-1">
                {candidate.fullName}
              </h2>
              <p className="text-sm text-slate-600">
                {candidate.programme} • <span className="font-mono text-slate-700">{candidate.indexNumber}</span> • {candidate.institutionalEmail}
              </p>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={copyPortfolioLink}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg border border-slate-300 transition flex items-center gap-2"
              >
                <span>🔗</span> Copy Public Portfolio Link
              </button>
              {clearance.isFullyCleared ? (
                <Link
                  href={`/verify/${candidate.id}`}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-2"
                >
                  <span>📜</span> View Institutional Certificate
                </Link>
              ) : (
                <div className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold rounded-lg">
                  Clearance: {clearance.approvedCount} / 4 Approved ({clearance.percentage}%)
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Pillar 1: Institutional Clearance Dossier */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🏛️</span> Pillar 1: Institutional Clearance Dossier
              </h3>
              <p className="text-xs text-slate-500">
                Real-time clearance state synchronized across university department registries
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-700">Overall Status: </span>
              <span
                className={`text-xs font-extrabold uppercase px-2.5 py-1 rounded-full ${
                  clearance.isFullyCleared
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {clearance.isFullyCleared ? 'Fully Cleared & Certified' : 'In Progress'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {desks.map((deskKey) => {
              const status = candidate.clearanceStatus[deskKey];
              const meta = DESK_METADATA[deskKey];
              const isApproved = status.status === 'approved';
              const isRejected = status.status === 'rejected';

              return (
                <div
                  key={deskKey}
                  className={`p-4 rounded-xl border bg-white shadow-sm flex flex-col justify-between transition ${
                    isApproved
                      ? 'border-emerald-300 ring-1 ring-emerald-100'
                      : isRejected
                      ? 'border-rose-300 ring-1 ring-rose-100'
                      : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xl">{meta.icon}</span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                          isApproved
                            ? 'bg-emerald-100 text-emerald-800'
                            : isRejected
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {status.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{meta.name}</h4>
                    <p className="text-[11px] text-slate-500">{meta.officerTitle}</p>
                    <p className="text-[11px] text-slate-400 font-medium">{meta.officerName}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-600 space-y-1">
                    <p className="italic">
                      "{status.remarks || (isApproved ? 'No outstanding liabilities.' : 'Pending officer review.')}"
                    </p>
                    {status.clearedAt && (
                      <p className="text-[10px] font-mono text-slate-400">
                        Cleared: {new Date(status.clearedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pillar 2: Interactive Graduate Portfolio Studio */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>💼</span> Pillar 2: Graduate Portfolio Studio
              </h3>
              <p className="text-xs text-slate-500">
                Manage your verified technical competencies, capstone artifacts, and professional profile
              </p>
            </div>
            <button
              onClick={() => setIsAddingProject(true)}
              className="px-3.5 py-2 bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold rounded-lg shadow-sm transition flex items-center gap-1.5 self-start sm:self-auto"
            >
              <span>+</span> Add Capstone Project
            </button>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Verified Technical Skills ({portfolio.skills.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {portfolio.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-[#0b2b6b] border border-blue-200"
                >
                  {skill}
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-rose-600 transition font-bold"
                    title={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2 max-w-md pt-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Enter skill (e.g. Next.js, Docker, Python)"
                className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
              />
              <button
                onClick={() => handleAddSkill()}
                className="px-4 py-2 bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold rounded-lg transition"
              >
                Add Skill
              </button>
            </div>

            <div className="pt-2">
              <p className="text-[11px] font-semibold text-slate-500 mb-1.5">Quick Add Suggested Skills:</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter((s) => !portfolio.skills.includes(s)).slice(0, 8).map((s) => (
                  <button
                    key={s}
                    onClick={() => handleAddSkill(s)}
                    className="px-2.5 py-1 rounded text-[11px] font-medium bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-600 border border-slate-200 transition"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {isAddingProject && (
            <div className="p-5 bg-slate-50 border border-slate-300 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">Add Capstone Artifact</h4>
                <button
                  onClick={() => setIsAddingProject(false)}
                  className="text-xs text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
              </div>
              <form onSubmit={handleCreateProject} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="e.g. ExitFlow: Autonomous Exit Clearance & Graduate Portfolio System"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Description / Summary</label>
                  <textarea
                    rows={2}
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Briefly describe the problem solved, architectural approach, and impact..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Technologies (comma-separated)</label>
                  <input
                    type="text"
                    value={newProject.technologies}
                    onChange={(e) => setNewProject({ ...newProject, technologies: e.target.value })}
                    placeholder="Next.js, TypeScript, Tailwind CSS, LocalStorage, BroadcastChannel"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Live Demo URL</label>
                    <input
                      type="url"
                      value={newProject.liveUrl}
                      onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
                      placeholder="https://exitflow.vercel.app"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">GitHub Repo URL</label>
                    <input
                      type="url"
                      value={newProject.githubUrl}
                      onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                      placeholder="https://github.com/ADOdevworks/bluecrest-system"
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingProject(false)}
                    className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition"
                  >
                    Save Capstone
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Showcase Projects ({portfolio.projects.length})
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((proj) => (
                <div
                  key={proj.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-blue-200 transition flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{proj.title}</h4>
                      <button
                        onClick={() => handleDeleteProject(proj.id)}
                        className="text-slate-400 hover:text-rose-600 text-xs transition"
                        title="Delete project"
                      >
                        🗑️
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1 pt-1">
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

                  <div className="flex items-center gap-3 pt-2 text-xs font-semibold">
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#0b2b6b] hover:underline flex items-center gap-1"
                      >
                        <span>🔗</span> Live Demo
                      </a>
                    )}
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-700 hover:underline flex items-center gap-1"
                      >
                        <span>💻</span> Repository
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pillar 3: Alumni Career Matching Radar */}
        <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <span>🎯</span> Pillar 3: Alumni Career Matching Radar
            </h3>
            <p className="text-xs text-slate-500">
              Discrete mathematical matching against live vacancies posted by the Alumni Relations Office
            </p>
          </div>

          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs">
                No active vacancies currently posted by the Alumni Coordinator.
              </div>
            ) : (
              jobs.map((job) => {
                const match = calculateMatchScore(portfolio.skills, job.requiredSkills);
                const isApplied = appliedJobs[job.id];

                return (
                  <div
                    key={job.id}
                    className="p-5 rounded-xl border border-slate-200 hover:border-blue-300 bg-white transition space-y-4 shadow-sm"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-base font-bold text-slate-900">{job.title}</h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                            {job.jobType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 pt-0.5">
                          <span className="font-semibold text-slate-800">{job.company}</span> • {job.location} • {formatGHS(job.salaryMinGhs, job.salaryMaxGhs)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-[10px] uppercase font-bold text-slate-400">Jaccard Match</p>
                          <p
                            className={`text-lg font-black ${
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
                          disabled={isApplied}
                          onClick={() => handleApply(job)}
                          className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
                            isApplied
                              ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                              : 'bg-[#0b2b6b] hover:bg-blue-900 text-white shadow-sm'
                          }`}
                        >
                          {isApplied ? 'Application Sent ✓' : 'Apply Now'}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500">Matched Skills ({match.matchedSkills.length}):</span>
                        {match.matchedSkills.length === 0 ? (
                          <span className="text-[11px] text-slate-400 italic">None matched yet</span>
                        ) : (
                          match.matchedSkills.map((s) => (
                            <span
                              key={s}
                              className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                            >
                              ✓ {s}
                            </span>
                          ))
                        )}
                      </div>

                      {match.missingSkills.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold text-amber-700">Skill Gaps ({match.missingSkills.length}):</span>
                          {match.missingSkills.map((s) => (
                            <button
                              key={s}
                              onClick={() => handleAddSkill(s)}
                              title={`Click to add ${s} to your portfolio and recalculate match`}
                              className="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition flex items-center gap-1"
                            >
                              <span>+</span> {s}
                            </button>
                          ))}
                          <span className="text-[10px] text-slate-400 italic">(Click any gap tag to add it to your portfolio)</span>
                        </div>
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