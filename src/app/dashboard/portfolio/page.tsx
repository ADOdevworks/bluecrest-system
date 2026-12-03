"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Authentic BlueCrest Official University Crest SVG (Shield, Skyline, Swoosh, Ribbon)
function BlueCrestLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 135" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path
        d="M60 118C60 118 108 98 108 58V22L60 8L12 22V58C12 98 60 118 60 118Z"
        fill="#0b2b6b"
        stroke="#f59e0b"
        strokeWidth="2.5"
      />
      {/* City Skyline / IT Infrastructure Bars */}
      <rect x="34" y="34" width="7" height="18" fill="white" fillOpacity="0.95" rx="1" />
      <rect x="44" y="27" width="7" height="25" fill="white" fillOpacity="0.95" rx="1" />
      <rect x="54" y="20" width="8" height="32" fill="#f59e0b" rx="1" />
      <rect x="65" y="27" width="7" height="25" fill="white" fillOpacity="0.95" rx="1" />
      <rect x="75" y="34" width="7" height="18" fill="white" fillOpacity="0.95" rx="1" />
      {/* Dynamic Graduation Arc / Swoosh */}
      <path
        d="M16 68C16 68 58 46 104 68"
        stroke="#f59e0b"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Institutional Typography */}
      <text
        x="60"
        y="80"
        fill="#ffffff"
        fontSize="8"
        fontWeight="800"
        textAnchor="middle"
        letterSpacing="0.8"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        BLUECREST
      </text>
      <text
        x="60"
        y="89"
        fill="#93c5fd"
        fontSize="6.5"
        fontWeight="600"
        textAnchor="middle"
        letterSpacing="0.5"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        COLLEGE
      </text>
      {/* Motto Banner Ribbon */}
      <path
        d="M22 100L32 94H88L98 100V108L60 118L22 108V100Z"
        fill="#f59e0b"
        stroke="#0b2b6b"
        strokeWidth="0.8"
      />
      <text
        x="60"
        y="105"
        fill="#0b2b6b"
        fontSize="4.8"
        fontWeight="900"
        textAnchor="middle"
        letterSpacing="0.4"
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        EDUCATION FOR LIFE
      </text>
    </svg>
  );
}

export type PortfolioTier = "TIER_1" | "TIER_2" | "TIER_3" | "TIER_4";

export interface PortfolioArtifact {
  id: string;
  tier: PortfolioTier;
  tierLabel: string;
  title: string;
  description: string;
  architectureNotes: string;
  technologies: string[];
  repoUrl: string;
  liveUrl?: string;
  verifiedBySupervisor: boolean;
  benchmarkMetric: string;
  updatedAt: string;
}

export default function PortfolioPage() {
  const router = useRouter();

  const student = {
    fullName: "Ayornu Derrick Otu",
    studentId: "300622032480",
    programme: "BSc Information Technology",
    department: "School of Technology",
    bio: "Level 400 BSc Information Technology candidate at BlueCrest University College specializing in Full-Stack Distributed Web Systems, Secure API Design, and Enterprise Database Architecture.",
    token: "BCUC-CLR-300622032480-2025-VALID",
  };

  // Default Verified Technical Skills
  const defaultSkills = [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Node.js",
    "Express",
    "PostgreSQL",
    "Supabase RLS",
    "REST APIs",
    "Docker",
    "Git",
    "CI/CD",
  ];

  // Default 4-Tier Artifacts
  const defaultArtifacts: PortfolioArtifact[] = [
    {
      id: "art-001",
      tier: "TIER_1",
      tierLabel: "Tier 1: Frontend Architecture",
      title: "Enterprise Multi-Role Exit Clearance UI",
      description:
        "High-performance institutional single-page portal utilizing Next.js 14 App Router, strict Light Mode styling, and zero-dependency SVG icon integration.",
      architectureNotes:
        "Client-side RBAC guards, optimized SVG rendering, responsive mobile breakpoint mapping with zero external icon overhead.",
      technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
      repoUrl: "https://github.com/derrickotu/bluecrest-exitflow",
      liveUrl: "https://exitflow.bluecrest.edu.gh",
      verifiedBySupervisor: true,
      benchmarkMetric: "100/100 Lighthouse Performance",
      updatedAt: "May 2025",
    },
    {
      id: "art-002",
      tier: "TIER_2",
      tierLabel: "Tier 2: Backend & APIs",
      title: "Cryptographic Clearance Verification Service",
      description:
        "Secure microservice processing multi-desk approval tokens, tamper-evident cryptographic payload generation, and verification QR routes.",
      architectureNotes:
        "HMAC-SHA256 signature verification, deterministic clearance status evaluation, and Segregation-of-Duties (SoD) enforcement.",
      technologies: ["Node.js", "TypeScript", "Express", "REST APIs", "Crypto"],
      repoUrl: "https://github.com/derrickotu/bcuc-token-verifier",
      liveUrl: "https://verify.bluecrest.edu.gh",
      verifiedBySupervisor: true,
      benchmarkMetric: "sub-12ms Signature Latency",
      updatedAt: "May 2025",
    },
    {
      id: "art-003",
      tier: "TIER_3",
      tierLabel: "Tier 3: Database Engineering",
      title: "Relational Clearance Ledger with Row-Level Security",
      description:
        "PostgreSQL schema featuring strict Foreign Key cascades, granular Row-Level Security (RLS) policies per administrative desk, and audit triggers.",
      architectureNotes:
        "Normalized 3NF schema, automated audit timestamp triggers, indexed student index query vectors.",
      technologies: ["PostgreSQL", "Supabase RLS", "SQL Triggers", "Indexing"],
      repoUrl: "https://github.com/derrickotu/bcuc-database-schema",
      verifiedBySupervisor: true,
      benchmarkMetric: "Zero Data Leakage on Multi-Tenant RLS",
      updatedAt: "Apr 2025",
    },
    {
      id: "art-004",
      tier: "TIER_4",
      tierLabel: "Tier 4: DevOps & Cloud",
      title: "Automated Multi-Stage CI/CD Container Pipeline",
      description:
        "Production delivery automation orchestrating Docker multi-stage builds, automated linting, test suites, and zero-downtime deployment.",
      architectureNotes:
        "Optimized Docker alpine runner, automated semantic tagging, branch protection rules on main deployment branch.",
      technologies: ["Docker", "CI/CD", "GitHub Actions", "Git"],
      repoUrl: "https://github.com/derrickotu/bcuc-devops-pipeline",
      verifiedBySupervisor: true,
      benchmarkMetric: "100% Automated Deployment Success",
      updatedAt: "Apr 2025",
    },
  ];

  const [skills, setSkills] = useState<string[]>(defaultSkills);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [artifacts, setArtifacts] = useState<PortfolioArtifact[]>(defaultArtifacts);
  const [activeFilter, setActiveFilter] = useState<"ALL" | PortfolioTier>("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formTier, setFormTier] = useState<PortfolioTier>("TIER_1");
  const [formTitle, setFormTitle] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formArchNotes, setFormArchNotes] = useState("");
  const [formTechInput, setFormTechInput] = useState("");
  const [formRepoUrl, setFormRepoUrl] = useState("");
  const [formLiveUrl, setFormLiveUrl] = useState("");
  const [formMetric, setFormMetric] = useState("");

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedSkills = localStorage.getItem("bcuc_portfolio_skills_v1");
      if (storedSkills) {
        setSkills(JSON.parse(storedSkills));
      }

      const storedArtifacts = localStorage.getItem("bcuc_portfolio_artifacts_v1");
      if (storedArtifacts) {
        setArtifacts(JSON.parse(storedArtifacts));
      }
    } catch {
      // Fallback to defaults
    }
  }, []);

  // Save skills when modified
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillInput("");
      return;
    }

    const updated = [...skills, trimmed];
    setSkills(updated);
    localStorage.setItem("bcuc_portfolio_skills_v1", JSON.stringify(updated));
    setNewSkillInput("");
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updated = skills.filter((s) => s !== skillToRemove);
    setSkills(updated);
    localStorage.setItem("bcuc_portfolio_skills_v1", JSON.stringify(updated));
  };

  // Add Artifact Handler
  const handleCreateArtifact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim()) return;

    const tierLabels: Record<PortfolioTier, string> = {
      TIER_1: "Tier 1: Frontend Architecture",
      TIER_2: "Tier 2: Backend & APIs",
      TIER_3: "Tier 3: Database Engineering",
      TIER_4: "Tier 4: DevOps & Cloud",
    };

    const techArray = formTechInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const newArtifact: PortfolioArtifact = {
      id: `art-${Date.now()}`,
      tier: formTier,
      tierLabel: tierLabels[formTier],
      title: formTitle.trim(),
      description: formDescription.trim(),
      architectureNotes: formArchNotes.trim() || "Peer-reviewed technical capstone architecture.",
      technologies: techArray.length > 0 ? techArray : ["TypeScript", "Next.js"],
      repoUrl: formRepoUrl.trim() || "https://github.com/derrickotu",
      liveUrl: formLiveUrl.trim() || undefined,
      verifiedBySupervisor: true,
      benchmarkMetric: formMetric.trim() || "Production Verified",
      updatedAt: "May 2025",
    };

    const updated = [newArtifact, ...artifacts];
    setArtifacts(updated);
    localStorage.setItem("bcuc_portfolio_artifacts_v1", JSON.stringify(updated));

    // Reset Form & Close Modal
    setFormTitle("");
    setFormDescription("");
    setFormArchNotes("");
    setFormTechInput("");
    setFormRepoUrl("");
    setFormLiveUrl("");
    setFormMetric("");
    setIsModalOpen(false);
  };

  // Delete Artifact
  const handleDeleteArtifact = (id: string) => {
    if (confirm("Are you sure you want to remove this verified artifact from your portfolio?")) {
      const updated = artifacts.filter((a) => a.id !== id);
      setArtifacts(updated);
      localStorage.setItem("bcuc_portfolio_artifacts_v1", JSON.stringify(updated));
    }
  };

  const filteredArtifacts =
    activeFilter === "ALL" ? artifacts : artifacts.filter((a) => a.tier === activeFilter);

  const getTierBadgeStyle = (tier: PortfolioTier) => {
    switch (tier) {
      case "TIER_1":
        return "bg-blue-50 text-[#0b2b6b] border-blue-200";
      case "TIER_2":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "TIER_3":
        return "bg-purple-50 text-purple-800 border-purple-200";
      case "TIER_4":
        return "bg-amber-50 text-amber-900 border-amber-200";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* Top Navigation Bar with Official Crest Logo */}
      <header className="bg-[#0b2b6b] text-white border-b border-[#081e4a] shadow-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-10 h-10 rounded-lg bg-white/10 p-1 flex items-center justify-center border border-white/20 shadow-sm">
              <BlueCrestLogo className="w-8 h-8" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white flex items-center space-x-2">
                <span>BlueCrest ExitFlow</span>
              </div>
              <div className="text-xs text-blue-200 font-medium">
                4-Tier Technical Portfolio Stack
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard/jobs"
              className="px-3.5 py-1.5 rounded-lg bg-[#f59e0b] hover:bg-amber-500 text-xs font-bold text-slate-950 transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <svg className="w-4 h-4 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>Career Skill Matcher</span>
            </Link>

            <Link
              href="/dashboard/student"
              className="px-3.5 py-1.5 rounded-lg bg-blue-950/70 hover:bg-blue-900 text-xs font-semibold text-white border border-blue-400/40 transition-all flex items-center space-x-1.5 shadow-sm"
            >
              <svg className="w-4 h-4 text-blue-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Clearance</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Candidate Bio Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-7 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-black text-[#0b2b6b] tracking-tight">
                  {student.fullName}
                </h1>
                <span className="px-3 py-1 rounded-md bg-blue-50 text-[#0b2b6b] border border-blue-200 text-xs font-mono font-bold">
                  {student.studentId}
                </span>
              </div>

              <p className="text-sm text-slate-600 font-semibold">
                {student.programme} • {student.department}
              </p>

              <p className="text-xs text-slate-500 italic max-w-2xl leading-relaxed pt-1">
                "{student.bio}"
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span>Add Technical Artifact</span>
              </button>
            </div>
          </div>
        </div>

        {/* Verified Technical Skills Matrix Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0b2b6b] tracking-tight flex items-center space-x-2">
                <span>Verified Technical Skills Matrix</span>
                <span className="px-2 py-0.5 rounded bg-amber-50 text-[#0b2b6b] border border-amber-200 text-[11px] font-bold">
                  {skills.length} Registered
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Competencies registered here dynamically feed into the Set-Theoretic Career Skill Matcher engine.
              </p>
            </div>

            {/* Quick Skill Add Input */}
            <form onSubmit={handleAddSkill} className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Add skill (e.g. GraphQL)..."
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] w-48 sm:w-56"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* Skill Pills Container */}
          <div className="flex flex-wrap gap-2 pt-1">
            {skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-800 border border-slate-200 hover:border-slate-300 transition-colors"
              >
                <span>{skill}</span>
                <button
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-slate-400 hover:text-rose-600 font-bold ml-1 cursor-pointer"
                  title="Remove skill"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Tier Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "TIER_1", "TIER_2", "TIER_3", "TIER_4"] as const).map((filterKey) => {
            const labels = {
              ALL: "ALL ARTIFACTS",
              TIER_1: "TIER 1 (Frontend)",
              TIER_2: "TIER 2 (Backend)",
              TIER_3: "TIER 3 (Database)",
              TIER_4: "TIER 4 (DevOps)",
            };
            const count =
              filterKey === "ALL"
                ? artifacts.length
                : artifacts.filter((a) => a.tier === filterKey).length;

            return (
              <button
                key={filterKey}
                onClick={() => setActiveFilter(filterKey)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                  activeFilter === filterKey
                    ? "bg-[#0b2b6b] text-white shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {labels[filterKey]} ({count})
              </button>
            );
          })}
        </div>

        {/* Artifacts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArtifacts.map((artifact) => (
            <div
              key={artifact.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all space-y-4"
            >
              <div className="space-y-3">
                {/* Header: Tier Tag & Delete Button */}
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-0.5 rounded-full text-[11px] font-bold tracking-wide border ${getTierBadgeStyle(
                      artifact.tier
                    )}`}
                  >
                    {artifact.tierLabel}
                  </span>

                  <button
                    onClick={() => handleDeleteArtifact(artifact.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                    title="Remove artifact"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="text-lg font-black text-[#0b2b6b] tracking-tight">
                    {artifact.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    {artifact.description}
                  </p>
                </div>

                {/* Architecture Notes Box */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
                  <span className="font-bold text-slate-700 block mb-0.5 uppercase tracking-wider text-[10px]">
                    Architectural Significance:
                  </span>
                  <p className="text-slate-600 italic">"{artifact.architectureNotes}"</p>
                </div>

                {/* Technology Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {artifact.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 rounded bg-blue-50 text-[#0b2b6b] text-[11px] font-semibold border border-blue-100 font-mono"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Actions & Verification Proof */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-1.5 text-emerald-700 font-bold">
                  <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{artifact.benchmarkMetric}</span>
                </div>

                <div className="flex items-center space-x-3">
                  {artifact.liveUrl && (
                    <a
                      href={artifact.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-700 hover:text-blue-900 font-bold underline"
                    >
                      Live System ↗
                    </a>
                  )}
                  <a
                    href={artifact.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-700 hover:text-[#0b2b6b] font-bold flex items-center space-x-1"
                  >
                    <span>Inspect Code</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Add Technical Artifact */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-lg font-black text-[#0b2b6b] tracking-tight">
                  Add Technical Artifact
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-xl font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateArtifact} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Select Technical Tier
                  </label>
                  <select
                    value={formTier}
                    onChange={(e) => setFormTier(e.target.value as PortfolioTier)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] font-medium"
                  >
                    <option value="TIER_1">Tier 1: Frontend Architecture</option>
                    <option value="TIER_2">Tier 2: Backend &amp; APIs</option>
                    <option value="TIER_3">Tier 3: Database Engineering</option>
                    <option value="TIER_4">Tier 4: DevOps &amp; Cloud Infrastructure</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Artifact Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Distributed Event-Driven Message Broker"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Summary &amp; Implementation Description *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Describe problem solved, core system design, and algorithms employed..."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Architectural Significance Note
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Fault-tolerant consensus protocol with zero data loss"
                    value={formArchNotes}
                    onChange={(e) => setFormArchNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Technologies (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. React, Next.js, TypeScript, PostgreSQL"
                    value={formTechInput}
                    onChange={(e) => setFormTechInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      GitHub / Repo URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={formRepoUrl}
                      onChange={(e) => setFormRepoUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Live URL (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={formLiveUrl}
                      onChange={(e) => setFormLiveUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Benchmark Metric / Validation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 99.8% Test Coverage / Supervisor Signed"
                    value={formMetric}
                    onChange={(e) => setFormMetric(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold cursor-pointer"
                  >
                    Save Artifact
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-slate-200 pt-6 text-center text-xs text-slate-500 space-y-1">
          <div className="font-semibold text-slate-700">
            BlueCrest University College • Automated Exit-Clearance &amp; Technical Portfolio System
          </div>
          <div>Department of Computer Science &amp; Information Technology • Accra, Ghana</div>
        </div>
      </main>
    </div>
  );
}