'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import {
  getStudentByIdOrEmail,
  setActiveCandidateId,
  resetToDefaultDatabase,
  PRE_ENROLLED_STUDENTS,
  DESK_METADATA,
  ClearanceDeskKey,
} from '@/lib/clearance-ledger';

export default function LoginPage() {
  const router = useRouter();

  // Tab State: 'student' | 'officer'
  const [activeTab, setActiveTab] = useState<'student' | 'officer'>('student');

  // Student Form State
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [studentError, setStudentError] = useState('');
  const [isStudentSubmitting, setIsStudentSubmitting] = useState(false);

  // Officer Form State
  const [selectedDesk, setSelectedDesk] = useState<ClearanceDeskKey>('finance');
  const [officerPasscode, setOfficerPasscode] = useState('');
  const [officerError, setOfficerError] = useState('');
  const [isOfficerSubmitting, setIsOfficerSubmitting] = useState(false);

  // Toast / Reset Banner State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Handle Student Login
  const handleStudentLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError('');

    const query = studentIdentifier.trim();
    if (!query) {
      setStudentError('Please enter your 12-digit Student ID or institutional email.');
      return;
    }

    // Format validation
    const isEmail = query.includes('@');
    if (isEmail) {
      const emailLower = query.toLowerCase();
      if (!emailLower.endsWith('@bluecrest.edu.gh')) {
        setStudentError('Invalid domain. Please enter your official @bluecrest.edu.gh email.');
        return;
      }
    } else {
      const cleanDigits = query.replace(/\D/g, '');
      if (cleanDigits.length !== 12 || !(cleanDigits.startsWith('300') || cleanDigits.startsWith('400'))) {
        setStudentError('Student ID must be exactly 12 digits starting with 300 or 400 (e.g., 300622032480).');
        return;
      }
    }

    setIsStudentSubmitting(true);

    try {
      const found = getStudentByIdOrEmail(query);
      if (!found) {
        setStudentError(
          'No candidate record found matching these credentials. Please check your details or complete Initial Registration.'
        );
        setIsStudentSubmitting(false);
        return;
      }

      // Set active candidate
      setActiveCandidateId(found.id);
      showToast(`Welcome back, ${found.fullName}! Redirecting to candidate dossier...`);
      setTimeout(() => {
        router.push('/dashboard/student');
      }, 600);
    } catch {
      setStudentError('Authentication service encountered a local storage error. Please retry.');
      setIsStudentSubmitting(false);
    }
  };

  // Handle Officer Login
  const handleOfficerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setOfficerError('');

    if (!officerPasscode.trim()) {
      setOfficerError('Please enter your institutional staff authentication key.');
      return;
    }

    setIsOfficerSubmitting(true);
    showToast(`Authenticated as ${DESK_METADATA[selectedDesk].officerName}. Opening clearance terminal...`);
    setTimeout(() => {
      router.push(`/dashboard/staff?desk=${selectedDesk}`);
    }, 600);
  };

  // Quick-fill helper for Panellist testing
  const handleQuickFillStudent = (studentId: string) => {
    setStudentIdentifier(studentId);
    setStudentError('');
  };

  const handleResetEnvironment = () => {
    if (confirm('Reset mock clearance registry to default state? All newly registered test candidates will be purged.')) {
      resetToDefaultDatabase();
      showToast('Environment successfully reset to pre-enrolled cohort state.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-800 antialiased selection:bg-[#0b2b6b] selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0b2b6b] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl border border-amber-400/30 flex items-center gap-2 animate-bounce">
          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Institutional Header */}
      <header className="bg-[#0b2b6b] border-b border-amber-500/20 text-white sticky top-0 z-40 backdrop-blur-md shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <BlueCrestLogo variant="light" className="h-7 w-7 shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-amber-400 group-hover:text-amber-300 transition-colors">
                ExitFlow
              </span>
              <span className="text-[10px] text-slate-300 tracking-wider uppercase font-medium">
                BlueCrest University College
              </span>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetEnvironment}
              type="button"
              className="text-[11px] font-medium text-slate-300 hover:text-amber-400 px-2.5 py-1.5 rounded-md hover:bg-white/10 transition border border-transparent hover:border-amber-400/30"
              title="Reset mock clearance ledger to default"
            >
              Reset Mock DB
            </button>
            <Link
              href="/register"
              className="text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-lg shadow-sm transition active:scale-95"
            >
              New Registration
            </Link>
          </div>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden">
          {/* Card Top Banner */}
          <div className="bg-gradient-to-r from-[#0b2b6b] via-[#103a8a] to-[#0b2b6b] p-6 text-white text-center">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold tracking-widest uppercase mb-2 border border-amber-400/30">
              Identity & Access Management
            </span>
            <h1 className="text-xl font-bold tracking-tight">Institutional Clearance Portal</h1>
            <p className="text-xs text-slate-200 mt-1 max-w-xs mx-auto">
              Sign in with your verified credentials to access graduation clearance or administrative desks.
            </p>
          </div>

          {/* Role Navigation Tabs */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 border-b border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setActiveTab('student');
                setStudentError('');
              }}
              className={`py-2.5 text-center rounded-xl transition ${
                activeTab === 'student'
                  ? 'bg-white text-[#0b2b6b] shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Graduating Candidate
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('officer');
                setOfficerError('');
              }}
              className={`py-2.5 text-center rounded-xl transition ${
                activeTab === 'officer'
                  ? 'bg-white text-[#0b2b6b] shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Clearance Officer
            </button>
          </div>

          <div className="p-6">
            {/* STUDENT PORTAL TAB */}
            {activeTab === 'student' && (
              <form onSubmit={handleStudentLogin} className="space-y-4">
                {studentError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <svg className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{studentError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="studentIdentifier" className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    12-Digit Student ID or Official Email
                  </label>
                  <input
                    id="studentIdentifier"
                    type="text"
                    value={studentIdentifier}
                    onChange={(e) => setStudentIdentifier(e.target.value)}
                    placeholder="300622032480 or student@bluecrest.edu.gh"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                    autoComplete="username"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Accepts 12-digit institutional roll number or your <code className="text-[#0b2b6b] font-mono">@bluecrest.edu.gh</code> address.
                  </p>
                </div>

                {/* Quick-switch demo pills for panellists */}
                <div className="pt-1">
                  <div className="text-[11px] font-semibold text-slate-600 mb-1.5 flex items-center justify-between">
                    <span>Panellist Demo Cohort:</span>
                    <span className="text-[10px] text-amber-600 font-bold uppercase">Click to Autofill</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {PRE_ENROLLED_STUDENTS.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => handleQuickFillStudent(st.id)}
                        className={`text-left px-2.5 py-1.5 rounded-md text-xs border transition flex items-center justify-between ${
                          studentIdentifier === st.id
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-semibold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="truncate">
                          <span className="font-mono font-bold text-[#0b2b6b]">{st.id}</span>
                          <span className="text-slate-500 mx-1.5">•</span>
                          <span>{st.fullName}</span>
                        </div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0 ml-1">
                          {st.programme.split(' ')[1] || 'IT'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isStudentSubmitting}
                  className="w-full mt-2 bg-[#0b2b6b] hover:bg-[#103a8a] text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isStudentSubmitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      <span>Verifying Credentials...</span>
                    </>
                  ) : (
                    <span>Access Candidate Dossier &rarr;</span>
                  )}
                </button>

                <div className="text-center pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-600">
                    Not yet enrolled in the clearance registry?{' '}
                    <Link href="/register" className="font-semibold text-[#0b2b6b] hover:underline">
                      Register Student Profile
                    </Link>
                  </p>
                </div>
              </form>
            )}

            {/* CLEARANCE OFFICER TAB */}
            {activeTab === 'officer' && (
              <form onSubmit={handleOfficerLogin} className="space-y-4">
                {officerError && (
                  <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <svg className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{officerError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="deskSelector" className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Operational Clearance Desk
                  </label>
                  <select
                    id="deskSelector"
                    value={selectedDesk}
                    onChange={(e) => setSelectedDesk(e.target.value as ClearanceDeskKey)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                  >
                    <option value="finance">Finance &amp; Student Accounts (Mrs. Linda Mensah)</option>
                    <option value="registry">Academic Registry &amp; Records (Mr. Godson)</option>
                    <option value="affairs">Student Affairs &amp; Conduct (Dr. Samuel Quaye)</option>
                    <option value="alumni">Alumni Relations &amp; Career Office (Prof. Kwame Boateng)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="officerPasscode" className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                    Officer Security Token / PIN
                  </label>
                  <input
                    id="officerPasscode"
                    type="password"
                    value={officerPasscode}
                    onChange={(e) => setOfficerPasscode(e.target.value)}
                    placeholder="Enter institutional key (e.g., admin123)"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] focus:border-transparent transition"
                  />
                  <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
                    <span>Mock PIN: any 4+ characters</span>
                    <button
                      type="button"
                      onClick={() => setOfficerPasscode('bcuc2025')}
                      className="text-[#0b2b6b] font-semibold hover:underline"
                    >
                      Autofill Mock PIN
                    </button>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600 space-y-1">
                  <div className="font-bold text-[#0b2b6b]">{DESK_METADATA[selectedDesk].title}</div>
                  <div>Lead Officer: <span className="font-semibold text-slate-800">{DESK_METADATA[selectedDesk].officerName}</span></div>
                  <div>Jurisdiction: <span className="text-slate-600">{DESK_METADATA[selectedDesk].department}</span></div>
                </div>

                <button
                  type="submit"
                  disabled={isOfficerSubmitting}
                  className="w-full bg-[#0b2b6b] hover:bg-[#103a8a] text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition shadow-md hover:shadow-lg active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {isOfficerSubmitting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      <span>Authenticating Officer Terminal...</span>
                    </>
                  ) : (
                    <span>Open Clearance Queue &rarr;</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      {/* Institutional Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College Ghana. All rights reserved.</span>
          <span className="font-mono text-[11px] text-slate-400">ExitFlow v2.4 • Production Architecture</span>
        </div>
      </footer>
    </div>
  );
}