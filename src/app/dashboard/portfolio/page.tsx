'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import BlueCrestLogo from '@/components/BlueCrestLogo';

interface ProjectItem {
  id: string;
  title: string;
  category: string;
  abstract: string;
  technologies: string[];
  liveDemoUrl: string;
  repoUrl: string;
  verifiedBySupervisor: boolean;
  supervisorName: string;
  benchmarkMetric: string;
  updatedAt: string;
}

export default function GraduatePortfolioPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'capstone' | 'projects' | 'skills' | 'credentials'>('capstone');
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const projects: ProjectItem[] = [
    {
      id: 'proj-01',
      title: 'ExitFlow: Autonomous Exit Clearance & Graduate Portfolio System',
      category: 'Final Year Capstone Project',
      abstract:
        'A reactive multi-desk institutional clearance and graduate credential verification platform utilizing discrete Jaccard skill alignment and zero-knowledge verification tokens.',
      technologies: ['Next.js 14', 'TypeScript', 'Tailwind CSS', 'HTML5 BroadcastChannel', 'Set Theory Math'],
      liveDemoUrl: 'https://bluecrest-exitflow.vercel.app',
      repoUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      verifiedBySupervisor: true,
      supervisorName: 'Dr. Samuel Quaye (Supervisor Approved)',
      benchmarkMetric: '100% Automated Multi-Desk Signoff & Sub-250ms TTI',
      updatedAt: 'Apr 2025',
    },
    {
      id: 'proj-02',
      title: 'Intelligent Academic Timetable & Examination Allocator',
      category: 'Departmental Research Project',
      abstract:
        'Constraint-satisfaction scheduling engine optimizing lecture hall utility, faculty availability, and student cohort overlaps for tertiary colleges.',
      technologies: ['React', 'TypeScript', 'Python', 'FastAPI', 'Genetic Algorithms'],
      liveDemoUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      repoUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      verifiedBySupervisor: true,
      supervisorName: 'Mr. Godson (Academic Registry Verified)',
      benchmarkMetric: '98.4% Conflict Reduction Across 42 Cohorts',
      updatedAt: 'Jan 2025',
    },
    {
      id: 'proj-03',
      title: 'Automated CI/CD Tertiary Deployment Engine',
      category: 'Cloud Infrastructure System',
      abstract:
        'Zero-downtime continuous deployment pipeline integrated with automated linting, unit testing, and edge CDN distribution for university portals.',
      technologies: ['Docker', 'GitHub Actions', 'Vercel Edge', 'Node.js', 'Bash'],
      liveDemoUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      repoUrl: 'https://github.com/ADOdevworks/bluecrest-system',
      verifiedBySupervisor: true,
      supervisorName: 'School of Technology Audit',
      benchmarkMetric: '100% Automated Deployment Success Rate',
      updatedAt: 'Mar 2025',
    },
  ];

  const candidate = {
    name: 'Ayornu Derrick Otu',
    indexNumber: '300622032480',
    programme: 'BSc Information Technology',
    school: 'School of Technology',
    institution: 'BlueCrest University College Ghana',
    classYear: 'Class of 2025',
    cgpa: '3.88 / 4.00',
    honours: 'First Class Honours (Distinction)',
    verificationToken: 'BCUC-CLR-300622032480-2025-VALID',
    skills: [
      'Next.js 14 / React',
      'TypeScript / JavaScript',
      'Tailwind CSS / UI Engineering',
      'Node.js / Express',
      'Python / Discrete Mathematics',
      'PostgreSQL / SQLite',
      'System Architecture & Security',
      'Git / CI/CD DevOps',
    ],
  };

  const handleCopyShareLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-sans">
        Loading Graduate Portfolio...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* Top Navigation */}
      <header className="bg-[#0b2b6b] text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo variant="shield" size="sm" showText={true} />
            <span className="hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded bg-blue-900 text-amber-300 border border-blue-700">
              Verified Graduate Portfolio
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <button
              onClick={handleCopyShareLink}
              className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded transition shadow flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {copiedLink ? 'Link Copied!' : 'Share Portfolio'}
            </button>
            <Link
              href="/dashboard/student"
              className="bg-blue-900 hover:bg-blue-800 text-white font-medium px-3 py-1.5 rounded transition border border-blue-700"
            >
              Student Portal &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        {/* Candidate Banner */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-[#0b2b6b] text-amber-400 font-extrabold text-2xl flex items-center justify-center shadow border-2 border-amber-400 shrink-0">
                AD
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-[#0b2b6b]">{candidate.name}</h1>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                    Exit Clearance Verified
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-700 mt-0.5">
                  {candidate.programme} &bull; {candidate.school}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Index No: <span className="font-mono font-bold text-slate-700">{candidate.indexNumber}</span> &bull; Standing: <span className="font-bold text-amber-600">{candidate.honours} (GPA: {candidate.cgpa})</span>
                </p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs md:text-right shrink-0">
              <span className="text-slate-500 block">Cryptographic Verification Token:</span>
              <span className="font-mono font-bold text-[#0b2b6b] block text-xs mt-0.5 select-all">
                {candidate.verificationToken}
              </span>
              <Link
                href={`/verify?token=${candidate.verificationToken}`}
                className="text-xs text-blue-700 hover:text-blue-900 font-semibold underline mt-1 inline-block"
              >
                Inspect Public Authenticator &rarr;
              </Link>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 mt-6 gap-2 sm:gap-4 text-xs font-bold">
            <button
              onClick={() => setActiveTab('capstone')}
              className={`pb-2.5 px-2 transition border-b-2 ${
                activeTab === 'capstone'
                  ? 'border-[#0b2b6b] text-[#0b2b6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Featured Capstone
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`pb-2.5 px-2 transition border-b-2 ${
                activeTab === 'projects'
                  ? 'border-[#0b2b6b] text-[#0b2b6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Project Repository ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`pb-2.5 px-2 transition border-b-2 ${
                activeTab === 'skills'
                  ? 'border-[#0b2b6b] text-[#0b2b6b]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Technical Skills & Competencies
            </button>
          </div>
        </div>

        {/* Tab 1: Capstone */}
        {activeTab === 'capstone' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                <div className="space-y-3 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2 py-0.5 rounded border border-amber-300">
                      BSc IT Final Year Project
                    </span>
                    <span className="text-xs text-slate-400">&bull;</span>
                    <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      {projects[0].supervisorName}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#0b2b6b]">{projects[0].title}</h2>
                  <p className="text-sm text-slate-600 leading-relaxed text-justify">
                    {projects[0].abstract}
                  </p>

                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Core Technology Stack & Paradigms:
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {projects[0].technologies.map((tech) => (
                        <span key={tech} className="bg-slate-100 text-slate-800 text-xs font-medium px-2.5 py-1 rounded border border-slate-200">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-50 border-l-4 border-[#0b2b6b] p-3 text-xs text-blue-950 font-medium">
                    <strong>Measured Performance Benchmark:</strong> {projects[0].benchmarkMetric}
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0 lg:w-48">
                  <a
                    href={projects[0].liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs py-2.5 px-4 rounded text-center transition shadow flex items-center justify-center gap-2"
                  >
                    <span>Launch Live Demo</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                  <a
                    href={projects[0].repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs py-2.5 px-4 rounded text-center transition border border-slate-300 flex items-center justify-center gap-2"
                  >
                    <span>GitHub Repository</span>
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: All Projects */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj) => (
              <div key={proj.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {proj.category}
                    </span>
                    <span className="text-slate-400 font-mono">{proj.updatedAt}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 text-base mb-2">{proj.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                    {proj.abstract}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-4">
                    {proj.technologies.slice(0, 4).map((tech) => (
                      <span key={tech} className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 font-semibold text-[11px] truncate max-w-[200px]">
                    &bull; {proj.supervisorName}
                  </span>
                  <a
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#0b2b6b] hover:text-blue-800 font-bold"
                  >
                    View Code &rarr;
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Skills */}
        {activeTab === 'skills' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-[#0b2b6b] mb-4">Verified Technical Competencies</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {candidate.skills.map((skill) => (
                <div key={skill} className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-center">
                  <span className="text-xs font-bold text-slate-800 block">{skill}</span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-1">
                    &bull; Verified by School of Technology
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}