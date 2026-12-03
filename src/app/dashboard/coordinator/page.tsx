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

export type DeskApprovalStatus = "CLEARED" | "PENDING" | "FLAGGED";
export type ConferralStatus = "AWAITING_DESKS" | "READY_FOR_CONFERRAL" | "CONFERRED";

export interface GraduatingCandidate {
  id: string;
  fullName: string;
  studentId: string;
  email: string;
  programme: string;
  department: string;
  financeStatus: DeskApprovalStatus;
  academicStatus: DeskApprovalStatus;
  affairsStatus: DeskApprovalStatus;
  conferralStatus: ConferralStatus;
  alumniId?: string;
  token: string;
  updatedAt: string;
}

export default function CoordinatorDashboardPage() {
  const router = useRouter();

  const loggedOfficer = {
    name: "Prof. Kwame Boateng",
    role: "Dean of Alumni Relations & Exit Certification",
    email: "coordinator@bluecrest.edu.gh",
    affiliation: "Affiliated: University of Education, Winneba (UEW)",
    academicSession: "2024/25",
  };

  const initialCandidates: GraduatingCandidate[] = [
    {
      id: "cand-001",
      fullName: "Ayornu Derrick Otu",
      studentId: "300622032480",
      email: "derrick@bluecrest.edu.gh",
      programme: "BSc Information Technology",
      department: "School of Technology",
      financeStatus: "CLEARED",
      academicStatus: "CLEARED",
      affairsStatus: "CLEARED",
      conferralStatus: "READY_FOR_CONFERRAL",
      token: "BCUC-CLR-300622032480-2025-VALID",
      updatedAt: "Today, 10:15 AM",
    },
    {
      id: "cand-002",
      fullName: "Emmanuella Boateng",
      studentId: "300622031940",
      email: "e.boateng@bluecrest.edu.gh",
      programme: "BSc Software Engineering",
      department: "School of Technology",
      financeStatus: "CLEARED",
      academicStatus: "CLEARED",
      affairsStatus: "PENDING",
      conferralStatus: "AWAITING_DESKS",
      token: "BCUC-CLR-300622031940-2025-VALID",
      updatedAt: "Yesterday, 03:20 PM",
    },
    {
      id: "cand-003",
      fullName: "Kwesi Arthur Prempeh",
      studentId: "300622038812",
      email: "k.prempeh@bluecrest.edu.gh",
      programme: "BSc Information Technology",
      department: "School of Technology",
      financeStatus: "CLEARED",
      academicStatus: "CLEARED",
      affairsStatus: "CLEARED",
      conferralStatus: "CONFERRED",
      alumniId: "ALM-2025-BCUC-0018",
      token: "BCUC-CLR-300622038812-2025-VALID",
      updatedAt: "2 days ago",
    },
    {
      id: "cand-004",
      fullName: "Priscilla Adjei-Sarpong",
      studentId: "300622034110",
      email: "p.adjei@bluecrest.edu.gh",
      programme: "BBA Banking & Finance",
      department: "School of Business",
      financeStatus: "PENDING",
      academicStatus: "CLEARED",
      affairsStatus: "CLEARED",
      conferralStatus: "AWAITING_DESKS",
      token: "BCUC-CLR-300622034110-2025-VALID",
      updatedAt: "3 days ago",
    },
  ];

  const [candidates, setCandidates] = useState<GraduatingCandidate[]>(initialCandidates);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<"ALL" | "CLEARED" | "CONFERRED" | "PENDING">("ALL");
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Sync Derrick Otu's real-time clearance status from master storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("bcuc_clearance_master_v3");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const fin = parsed.find(
            (p: { desk_type?: string; deskType?: string }) =>
              (p.desk_type || p.deskType) === "FINANCE"
          );
          const acad = parsed.find(
            (p: { desk_type?: string; deskType?: string }) =>
              (p.desk_type || p.deskType) === "ACADEMIC"
          );
          const aff = parsed.find(
            (p: { desk_type?: string; deskType?: string }) =>
              (p.desk_type || p.deskType) === "STUDENT_AFFAIRS"
          );

          const finStatus: DeskApprovalStatus =
            fin?.status === "APPROVED" ? "CLEARED" : fin?.status === "REJECTED" ? "FLAGGED" : "PENDING";
          const acadStatus: DeskApprovalStatus =
            acad?.status === "APPROVED" ? "CLEARED" : acad?.status === "REJECTED" ? "FLAGGED" : "PENDING";
          const affStatus: DeskApprovalStatus =
            aff?.status === "APPROVED" ? "CLEARED" : aff?.status === "REJECTED" ? "FLAGGED" : "PENDING";

          const allThreeCleared =
            finStatus === "CLEARED" && acadStatus === "CLEARED" && affStatus === "CLEARED";

          setCandidates((prev) =>
            prev.map((c) => {
              if (c.studentId === "300622032480") {
                const currentConferral =
                  c.conferralStatus === "CONFERRED"
                    ? "CONFERRED"
                    : allThreeCleared
                    ? "READY_FOR_CONFERRAL"
                    : "AWAITING_DESKS";

                return {
                  ...c,
                  financeStatus: finStatus,
                  academicStatus: acadStatus,
                  affairsStatus: affStatus,
                  conferralStatus: currentConferral,
                };
              }
              return c;
            })
          );
        }
      }
    } catch {
      // Fallback
    }
  }, []);

  // Confer Alumni Action
  const handleConferAlumni = (candidateId: string) => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newAlumniId = `ALM-2025-BCUC-${randomSuffix}`;

    setCandidates((prev) =>
      prev.map((c) => {
        if (c.id === candidateId) {
          return {
            ...c,
            conferralStatus: "CONFERRED",
            alumniId: newAlumniId,
            updatedAt: "Just now",
          };
        }
        return c;
      })
    );

    const target = candidates.find((c) => c.id === candidateId);
    setAlertMessage(
      `✓ Official Alumni Status Conferred upon ${target?.fullName}. Permanent Registration ID: ${newAlumniId}`
    );
    setTimeout(() => setAlertMessage(null), 5000);
  };

  // Export Graduation Roll as CSV
  const handleExportCSV = () => {
    const headers = [
      "Student ID",
      "Full Legal Name",
      "Email Address",
      "Programme",
      "Department",
      "Finance Desk",
      "Academic Registry",
      "Student Affairs",
      "Conferral Status",
      "Alumni ID",
      "Cryptographic Exit Token",
    ];

    const rows = candidates.map((c) => [
      c.studentId,
      `"${c.fullName}"`,
      c.email,
      `"${c.programme}"`,
      `"${c.department}"`,
      c.financeStatus,
      c.academicStatus,
      c.affairsStatus,
      c.conferralStatus,
      c.alumniId || "N/A",
      c.token,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BCUC_Graduation_Clearance_Roll_2024_25.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSignOut = () => {
    localStorage.removeItem("bcuc_user_session");
    router.push("/login");
  };

  // Metric Computations
  const totalCandidates = candidates.length;
  const fullyClearedCount = candidates.filter(
    (c) =>
      c.financeStatus === "CLEARED" &&
      c.academicStatus === "CLEARED" &&
      c.affairsStatus === "CLEARED"
  ).length;
  const conferredCount = candidates.filter((c) => c.conferralStatus === "CONFERRED").length;

  // Filter Pipeline
  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.studentId.includes(searchQuery) ||
      c.programme.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === "CLEARED") {
      return (
        c.financeStatus === "CLEARED" &&
        c.academicStatus === "CLEARED" &&
        c.affairsStatus === "CLEARED"
      );
    }
    if (filterMode === "CONFERRED") {
      return c.conferralStatus === "CONFERRED";
    }
    if (filterMode === "PENDING") {
      return (
        c.financeStatus !== "CLEARED" ||
        c.academicStatus !== "CLEARED" ||
        c.affairsStatus !== "CLEARED"
      );
    }
    return true;
  });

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
                <span>BlueCrest University College</span>
              </div>
              <div className="text-xs text-blue-200 font-medium">
                ExitFlow Clearance &amp; Alumni Coordinator Hub
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-blue-950/80 border border-blue-400/30 text-xs text-blue-200">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>
                Coordinator: <strong className="text-white">{loggedOfficer.name}</strong>
              </span>
            </div>

            <button
              onClick={handleSignOut}
              className="px-3.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-xs font-semibold text-white transition-colors shadow-sm cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Global Hub Navigation Sub-Bar */}
        <div className="bg-[#081e4a] border-t border-blue-900/60 px-4 sm:px-6 lg:px-8 py-2">
          <div className="max-w-7xl mx-auto flex items-center space-x-1 sm:space-x-2 overflow-x-auto text-xs">
            <Link
              href="/dashboard/student"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Student Clearance
            </Link>
            <Link
              href="/dashboard/portfolio"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Technical Portfolio
            </Link>
            <Link
              href="/dashboard/jobs"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Career Matcher
            </Link>
            <Link
              href="/dashboard/certificate"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Exit Certificate
            </Link>
            <Link
              href="/dashboard/staff"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Staff Desk
            </Link>
            <span className="px-3 py-1.5 rounded-md bg-[#f59e0b] text-slate-950 font-black shadow-sm whitespace-nowrap">
              Coordinator Hub
            </span>
            <Link
              href="/verify"
              className="px-3 py-1.5 rounded-md text-blue-200 hover:text-white hover:bg-blue-900/50 transition-colors whitespace-nowrap"
            >
              Public Verifier
            </Link>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        {/* Banner Alert for Action Confirmation */}
        {alertMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center space-x-2 shadow-sm">
            <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>{alertMessage}</span>
          </div>
        )}

        {/* 4 Metric KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Final Year Candidates */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Final Year Candidates
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-black text-[#0b2b6b]">{totalCandidates}</div>
              <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#0b2b6b] border border-blue-200 text-xs font-bold">
                BSc IT &amp; BBA Cohort
              </span>
            </div>
          </div>

          {/* Card 2: Fully Cleared */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Fully Cleared (3/3)
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-black text-emerald-600">{fullyClearedCount}</div>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                {Math.round((fullyClearedCount / totalCandidates) * 100)}% Cleared
              </span>
            </div>
          </div>

          {/* Card 3: Conferred Alumni */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Conferred Alumni
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-black text-[#0b2b6b]">{conferredCount}</div>
              <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-800 border border-purple-200 text-xs font-bold">
                {conferredCount > 0 ? "Roll Active" : "Awaiting Action"}
              </span>
            </div>
          </div>

          {/* Card 4: Academic Session & Institutional Affiliation */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Academic Session
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-black text-slate-900">{loggedOfficer.academicSession}</div>
              <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
                Affiliated: UEW
              </span>
            </div>
          </div>
        </div>

        {/* Graduating Class Roll Master Table Container */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Header & Controls */}
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-[#0b2b6b] tracking-tight">
                Graduating Class Clearance &amp; Alumni Roll
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Logged Officer: <strong className="text-slate-800">{loggedOfficer.name}</strong> ({loggedOfficer.role})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleExportCSV}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-300 transition-colors flex items-center space-x-1.5 shadow-sm cursor-pointer"
              >
                <svg className="w-4 h-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export CSV Roll</span>
              </button>

              <Link
                href="/verify"
                className="px-4 py-2 rounded-xl bg-[#0b2b6b] hover:bg-blue-900 text-white text-xs font-bold transition-colors flex items-center space-x-1.5 shadow-sm"
              >
                <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Public Verifier</span>
              </Link>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="p-4 bg-slate-50/60 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                placeholder="Search candidate name, ID, or programme..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-white"
              />
              <svg className="w-4 h-4 text-slate-400 absolute left-3 top-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <div className="flex items-center space-x-1">
              {(["ALL", "CLEARED", "CONFERRED", "PENDING"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterMode(mode)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filterMode === mode
                      ? "bg-[#0b2b6b] text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-extrabold tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Student Candidate</th>
                  <th className="py-3 px-4">ID &amp; Programme</th>
                  <th className="py-3 px-4 text-center">Finance</th>
                  <th className="py-3 px-4 text-center">Academic</th>
                  <th className="py-3 px-4 text-center">Affairs</th>
                  <th className="py-3 px-4 text-center">Conferred Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((candidate) => {
                  const isAllCleared =
                    candidate.financeStatus === "CLEARED" &&
                    candidate.academicStatus === "CLEARED" &&
                    candidate.affairsStatus === "CLEARED";
                  const isConferred = candidate.conferralStatus === "CONFERRED";

                  return (
                    <tr key={candidate.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Col 1: Student Name & Email */}
                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900 text-sm">
                          {candidate.fullName}
                        </div>
                        <div className="text-slate-500 text-[11px]">{candidate.email}</div>
                      </td>

                      {/* Col 2: Student ID & Programme */}
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold text-[#0b2b6b] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-[11px]">
                          {candidate.studentId}
                        </span>
                        <div className="text-slate-600 font-medium text-[11px] mt-1">
                          {candidate.programme}
                        </div>
                      </td>

                      {/* Col 3: Finance Status */}
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            candidate.financeStatus === "CLEARED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : candidate.financeStatus === "FLAGGED"
                              ? "bg-rose-100 text-rose-800 border border-rose-300"
                              : "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {candidate.financeStatus === "CLEARED" ? "✓ CLEARED" : candidate.financeStatus}
                        </span>
                      </td>

                      {/* Col 4: Academic Status */}
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            candidate.academicStatus === "CLEARED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : candidate.academicStatus === "FLAGGED"
                              ? "bg-rose-100 text-rose-800 border border-rose-300"
                              : "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {candidate.academicStatus === "CLEARED" ? "✓ CLEARED" : candidate.academicStatus}
                        </span>
                      </td>

                      {/* Col 5: Affairs Status */}
                      <td className="py-4 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            candidate.affairsStatus === "CLEARED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : candidate.affairsStatus === "FLAGGED"
                              ? "bg-rose-100 text-rose-800 border border-rose-300"
                              : "bg-amber-100 text-amber-800 border border-amber-300"
                          }`}
                        >
                          {candidate.affairsStatus === "CLEARED" ? "✓ CLEARED" : candidate.affairsStatus}
                        </span>
                      </td>

                      {/* Col 6: Conferred Status */}
                      <td className="py-4 px-4 text-center">
                        {isConferred ? (
                          <div className="space-y-0.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800 border border-purple-300">
                              ALUMNI CONFERRED
                            </span>
                            <div className="font-mono text-[10px] text-purple-900 font-bold">
                              {candidate.alumniId}
                            </div>
                          </div>
                        ) : isAllCleared ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            READY FOR CONFERRAL
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
                            AWAITING DESKS
                          </span>
                        )}
                      </td>

                      {/* Col 7: Actions */}
                      <td className="py-4 px-4 text-right">
                        {isConferred ? (
                          <span className="text-purple-700 font-bold text-xs flex items-center justify-end space-x-1">
                            <span>Conferred ✓</span>
                          </span>
                        ) : isAllCleared ? (
                          <button
                            onClick={() => handleConferAlumni(candidate.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
                          >
                            Confer Alumni Status
                          </button>
                        ) : (
                          <span className="text-slate-400 font-medium italic text-[11px]">
                            Desk Audit Incomplete
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredCandidates.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-xs">
              No graduating candidates matched the filter query.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 pt-6 text-center text-xs text-slate-500 space-y-1">
          <div className="font-semibold text-slate-700">
            BlueCrest University College • Directorate of Alumni Relations &amp; Exit Affairs
          </div>
          <div>Kokomlemle Campus, Accra • Affiliated to University of Education, Winneba (UEW)</div>
        </div>
      </main>
    </div>
  );
}