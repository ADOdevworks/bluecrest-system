'use client';

import React, { useState } from 'react';
import BlueCrestLogo from '../../components/BlueCrestLogo';

export default function PublicVerifyPage() {
  const [tokenInput, setTokenInput] = useState('BCUC-CLR-300622032480-2025-VALID');
  const [hasQueried, setHasQueried] = useState(true);

  const isValidToken =
    tokenInput.trim().toUpperCase() === 'BCUC-CLR-300622032480-2025-VALID' ||
    tokenInput.trim() === '300622032480';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16 font-sans">
      {/* Top Header */}
      <header className="bg-[#0b2b6b] text-white border-b-4 border-[#f59e0b] shadow-md">
        <div className="max-w-5xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3.5">
            <BlueCrestLogo size={46} />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-lg tracking-wider text-white">BLUECREST</span>
                <span className="bg-[#f59e0b] text-[#0b2b6b] text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded">
                  VERIFIER
                </span>
              </div>
              <p className="text-[11px] text-blue-200 font-medium">
                Autonomous Credential & Clearance Authenticator
              </p>
            </div>
          </div>
          <a
            href="/dashboard/student"
            className="text-xs font-bold text-blue-200 hover:text-white underline"
          >
            ← Back to Student View
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 mt-8 space-y-6">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 bg-blue-50 rounded-2xl border border-blue-200 flex items-center justify-center mx-auto">
            <BlueCrestLogo size={36} />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Institutional Exit Credential Verification
          </h1>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            Enter candidate Index Number or zero-knowledge clearance verification token to confirm graduation legitimacy.
          </p>

          {/* Search Box */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="e.g. BCUC-CLR-300622032480-2025-VALID or 300622032480"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
            />
            <button
              onClick={() => setHasQueried(true)}
              className="bg-[#0b2b6b] hover:bg-blue-900 text-white font-extrabold text-xs px-6 py-3 rounded-xl transition cursor-pointer"
            >
              Verify Record
            </button>
          </div>
        </div>

        {/* Verification Result Card */}
        {hasQueried && (
          <div>
            {isValidToken ? (
              <div className="bg-white rounded-3xl border-2 border-emerald-500 shadow-lg p-6 sm:p-8 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-black">
                      ✓
                    </div>
                    <div>
                      <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wider block">
                        Verified Valid Clearance Record
                      </span>
                      <h2 className="text-xl font-black text-slate-900">Ayornu Derrick Otu</h2>
                    </div>
                  </div>
                  <BlueCrestLogo size={42} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold block uppercase text-[10px]">Index Number</span>
                    <span className="font-mono font-bold text-slate-800">300622032480</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block uppercase text-[10px]">Programme</span>
                    <span className="font-bold text-slate-800">BSc. Info Tech</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block uppercase text-[10px]">Graduation GPA</span>
                    <span className="font-black text-emerald-700">3.88 / 4.00</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold block uppercase text-[10px]">Standing</span>
                    <span className="font-bold text-[#0b2b6b]">First Class</span>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
                  <span className="text-[10px] font-black uppercase text-slate-400 block">
                    Institutional Sign-Off Trace
                  </span>
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono">
                    <span className="text-emerald-700 font-bold">✓ Finance Cleared</span>
                    <span className="text-emerald-700 font-bold">✓ Registry Cleared</span>
                    <span className="text-emerald-700 font-bold">✓ Affairs Cleared</span>
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-mono text-[11px]">BCUC-CLR-300622032480-2025-VALID</span>
                  <a
                    href="https://github.com/ADOdevworks/bluecrest-system"
                    target="_blank"
                    className="font-bold text-[#0b2b6b] hover:underline"
                  >
                    Inspect Capstone Portfolio ↗
                  </a>
                </div>
              </div>
            ) : (
              <div className="bg-rose-50 border-2 border-rose-300 rounded-3xl p-6 text-center space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-rose-800">
                  Record Not Found or Unapproved
                </span>
                <p className="text-xs text-rose-700">
                  The verification token provided does not match any fully approved institutional clearance record.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
