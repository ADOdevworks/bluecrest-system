'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  getStoredCandidates,
  setActiveCandidate,
  StudentProfile,
  DEFAULT_CANDIDATES,
} from '@/lib/clearance-ledger';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'staff'>('student');

  // Staff login states
  const [staffRole, setStaffRole] = useState('finance');
  const [staffPasscode, setStaffPasscode] = useState('');

  // Sanitize and ensure fresh ledger state on load
  useEffect(() => {
    try {
      getStoredCandidates();
    } catch (e) {
      console.warn('ExitFlow: Storage initialized on login mount');
    }
  }, []);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const cleanInput = identifier.trim().toLowerCase();
      if (!cleanInput) {
        setErrorMessage('Please enter your 12-digit Student ID or institutional email.');
        setIsLoading(false);
        return;
      }

      const candidates = getStoredCandidates();
      
      // Match by 12-digit index or bluecrest email
      let matched = candidates.find((c) => 
        c.indexNumber.trim() === cleanInput ||
        c.institutionalEmail.trim().toLowerCase() === cleanInput
      );

      // If not in storage yet, check default cohort
      if (!matched) {
        matched = DEFAULT_CANDIDATES.find((c) =>
          c.indexNumber.trim() === cleanInput ||
          c.institutionalEmail.trim().toLowerCase() === cleanInput
        );
      }

      if (!matched) {
        setErrorMessage(
          'Identifier not recognized in Class of 2025 roster. Try index "300622032480" or click a demo student below.'
        );
        setIsLoading(false);
        return;
      }

      // Set active candidate safely
      setActiveCandidate(matched.id);
      
      // Smooth redirect
      setTimeout(() => {
        router.push('/dashboard/student');
      }, 300);

    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage('An unexpected error occurred during authentication. Please retry.');
      setIsLoading(false);
    }
  };

  const handleQuickDemoSelect = (candidate: StudentProfile) => {
    setIdentifier(candidate.indexNumber);
    setPassword('••••••••');
    setActiveCandidate(candidate.id);
    setErrorMessage(null);
    setIsLoading(true);
    setTimeout(() => {
      router.push('/dashboard/student');
    }, 250);
  };

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Institutional staff desk redirect
    setTimeout(() => {
      router.push('/dashboard/staff');
    }, 300);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between text-slate-900">
      
      {/* Header */}
      <header className="bg-[#0b2b6b] text-white py-4 px-6 shadow-md border-b border-blue-950">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-10 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-base font-bold tracking-tight text-white leading-tight">ExitFlow Portal</h1>
              <p className="text-xs text-blue-200 font-medium">BlueCrest University College Ghana</p>
            </div>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-blue-200 hover:text-white px-3 py-1.5 rounded bg-blue-900/60 border border-blue-800 transition"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          
          {/* Institution Header Card */}
          <div className="bg-slate-900 text-white p-6 text-center space-y-1">
            <h2 className="text-xl font-black tracking-tight">Institutional Single Sign-On</h2>
            <p className="text-xs text-slate-300">
              Clearance Ledger & Graduate Portfolio Access
            </p>
          </div>

          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setActiveTab('student'); setErrorMessage(null); }}
              className={`py-3 transition ${
                activeTab === 'student'
                  ? 'bg-white text-[#0b2b6b] border-b-2 border-[#0b2b6b]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🎓 Graduating Student
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('staff'); setErrorMessage(null); }}
              className={`py-3 transition ${
                activeTab === 'staff'
                  ? 'bg-white text-[#0b2b6b] border-b-2 border-[#0b2b6b]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              🏛️ Faculty & Staff Desks
            </button>
          </div>

          <div className="p-6 space-y-5">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium leading-relaxed">
                {errorMessage}
              </div>
            )}

            {activeTab === 'student' ? (
              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Student ID or University Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. 300622032480 or name@bluecrest.edu.gh"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Accepts 12-digit Student ID (300... / 400...) or @bluecrest.edu.gh email.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Institutional Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter student portal password"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-amber-400 rounded-full animate-spin" />
                  ) : (
                    'Authenticate & Open ExitFlow Dossier'
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Assigned Clearance Desk
                  </label>
                  <select
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-white"
                  >
                    <option value="finance">Finance & Accounts (Linda Mensah, CFO)</option>
                    <option value="registry">Academic Registry (Mr. Godson)</option>
                    <option value="affairs">Student Affairs (Dr. Samuel Quaye, Dean)</option>
                    <option value="alumni">Alumni Relations & Careers (Prof. Kwame Boateng)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Faculty Passcode
                  </label>
                  <input
                    type="password"
                    value={staffPasscode}
                    onChange={(e) => setStaffPasscode(e.target.value)}
                    placeholder="Enter institutional clearance PIN (e.g. 2025)"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-amber-400 rounded-full animate-spin" />
                  ) : (
                    'Sign In to Staff Workstation'
                  )}
                </button>
              </form>
            )}

            {/* Quick Demo Candidate Selector (Evaluator Shortcut) */}
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Quick-Access Class of 2025 Cohort:
              </p>
              <div className="space-y-1.5">
                {DEFAULT_CANDIDATES.map((cand) => (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => handleQuickDemoSelect(cand)}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/60 transition text-xs flex items-center justify-between group"
                  >
                    <div>
                      <span className="font-bold text-slate-900 group-hover:text-[#0b2b6b] block">
                        {cand.fullName}
                      </span>
                      <span className="text-[11px] text-slate-500 font-mono">
                        {cand.indexNumber} • {cand.programme}
                      </span>
                    </div>
                    <span className="text-xs text-blue-900 font-bold opacity-0 group-hover:opacity-100 transition">
                      Sign In →
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        BlueCrest University College Ghana • BSc IT Final Year Project 2025 • Ayornu Derrick Otu (300622032480)
      </footer>

    </div>
  );
}