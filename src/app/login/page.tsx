'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  getStoredCandidates,
  setActiveCandidate,
  DEFAULT_CANDIDATES,
  StudentProfile,
} from '@/lib/clearance-ledger';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'student' | 'staff'>('student');
  const [staffDesk, setStaffDesk] = useState('registry');

  useEffect(() => {
    try { getStoredCandidates(); } catch (e) {}
  }, []);

  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    const input = identifier.trim().toLowerCase();
    if (!input) {
      setErrorMessage('Please enter your 12-digit Student ID or university email.');
      setIsLoading(false);
      return;
    }

    const list = getStoredCandidates();
    let match = list.find((c) =>
      c.indexNumber.trim() === input ||
      c.institutionalEmail.trim().toLowerCase() === input
    );

    if (!match) {
      match = DEFAULT_CANDIDATES.find((c) =>
        c.indexNumber.trim() === input ||
        c.institutionalEmail.trim().toLowerCase() === input
      );
    }

    if (!match) {
      setErrorMessage('Identifier not found in Class of 2025 roster. Try index 300622032480 or click a student below.');
      setIsLoading(false);
      return;
    }

    setActiveCandidate(match.id);
    setTimeout(() => {
      router.push('/dashboard/student');
    }, 200);
  };

  const handleDemoStudent = (cand: StudentProfile) => {
    setActiveCandidate(cand.id);
    setIsLoading(true);
    setTimeout(() => {
      router.push('/dashboard/student');
    }, 200);
  };

  const handleStaffLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Persist authenticated desk so staff dashboard boots directly to this officer
    if (typeof window !== 'undefined') {
      localStorage.setItem('bcuc_exitflow_active_staff_desk', staffDesk);
    }

    setTimeout(() => {
      router.push(`/dashboard/staff?desk=${staffDesk}`);
    }, 200);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between text-slate-900">
      <header className="bg-[#0b2b6b] text-white py-3.5 px-6 shadow-md border-b border-blue-950">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueCrestLogo className="h-9 w-auto" />
            <div className="border-l border-blue-800 pl-3">
              <h1 className="text-sm font-bold text-white leading-tight">ExitFlow Portal</h1>
              <p className="text-[11px] text-blue-200">BlueCrest University College Ghana</p>
            </div>
          </div>
          <Link href="/" className="text-xs font-semibold text-blue-200 hover:text-white px-3 py-1.5 rounded bg-blue-900/60 border border-blue-800 transition">
            ← Home
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-900 text-white p-5 text-center">
            <h2 className="text-lg font-black tracking-tight">Institutional Single Sign-On</h2>
            <p className="text-xs text-slate-300">Clearance Ledger & Graduate Portfolio Access</p>
          </div>

          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 text-xs font-bold">
            <button
              type="button"
              onClick={() => { setActiveTab('student'); setErrorMessage(null); }}
              className={`py-3 transition ${activeTab === 'student' ? 'bg-white text-[#0b2b6b] border-b-2 border-[#0b2b6b]' : 'text-slate-500 hover:text-slate-800'}`}
            >
              🎓 Graduating Student
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('staff'); setErrorMessage(null); }}
              className={`py-3 transition ${activeTab === 'staff' ? 'bg-white text-[#0b2b6b] border-b-2 border-[#0b2b6b]' : 'text-slate-500 hover:text-slate-800'}`}
            >
              🏛️ Faculty & Staff
            </button>
          </div>

          <div className="p-6 space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {activeTab === 'student' ? (
              <form onSubmit={handleStudentLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Student ID or Institutional Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="300622032480 or name@bluecrest.edu.gh"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                  />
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
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-2"
                >
                  {isLoading ? <div className="w-4 h-4 border-2 border-white border-t-amber-400 rounded-full animate-spin" /> : 'Sign In as Student'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Select Your Assigned Clearance Desk *
                  </label>
                  <select
                    value={staffDesk}
                    onChange={(e) => setStaffDesk(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs font-semibold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-white"
                  >
                    <option value="registry">📜 Academic Registry (Mr. Godson)</option>
                    <option value="finance">💳 Finance & Accounts (Mrs. Linda Mensah, CFO)</option>
                    <option value="affairs">🏛️ Student Affairs (Dr. Samuel Quaye, Dean)</option>
                    <option value="alumni">🎓 Alumni Relations & Careers (Prof. Kwame Boateng)</option>
                  </select>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Authenticating will immediately load your department&apos;s specific workstation.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Faculty Passcode
                  </label>
                  <input
                    type="password"
                    defaultValue="2025"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0b2b6b]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs rounded-lg shadow transition flex items-center justify-center gap-2"
                >
                  {isLoading ? <div className="w-4 h-4 border-2 border-white border-t-amber-400 rounded-full animate-spin" /> : 'Enter Assigned Desk Console'}
                </button>
              </form>
            )}

            <div className="pt-3 border-t border-slate-200 space-y-1.5">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Quick Demo Student Login:</p>
              {DEFAULT_CANDIDATES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleDemoStudent(c)}
                  className="w-full text-left p-2 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/60 transition text-xs flex items-center justify-between group"
                >
                  <div>
                    <span className="font-bold text-slate-900 group-hover:text-[#0b2b6b] block">{c.fullName}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{c.indexNumber} • {c.programme}</span>
                  </div>
                  <span className="text-xs text-blue-900 font-bold opacity-0 group-hover:opacity-100 transition">Enter →</span>
                </button>
              ))}
            </div>

          </div>
        </div>
      </main>

      <footer className="py-3 text-center text-xs text-slate-500 border-t border-slate-200 bg-white">
        BlueCrest University College Ghana • BSc IT Final Year Project 2025 • Ayornu Derrick Otu (300622032480)
      </footer>
    </div>
  );
}