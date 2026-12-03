'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import BlueCrestLogo from '@/components/BlueCrestLogo';

interface ClearanceDesk {
  key: 'finance' | 'academic' | 'affairs';
  officerName: string;
  officerRole: string;
  departmentTitle: string;
  statusBadge: string;
}

function StaffConsoleContent() {
  const searchParams = useSearchParams();
  const deskParam = searchParams.get('desk') as 'finance' | 'academic' | 'affairs' | null;

  const [activeDeskKey, setActiveDeskKey] = useState<'finance' | 'academic' | 'affairs'>(deskParam || 'finance');
  const [candidateStatus, setCandidateStatus] = useState({
    finance: 'APPROVED',
    academic: 'APPROVED',
    affairs: 'APPROVED',
  });
  const [feeBalance, setFeeBalance] = useState('0.00');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const deskConfigs: Record<'finance' | 'academic' | 'affairs', ClearanceDesk> = {
    finance: {
      key: 'finance',
      officerName: 'Mrs. Linda Mensah',
      officerRole: 'Chief Financial Officer',
      departmentTitle: 'Finance & Accounts Department',
      statusBadge: 'Fee Balance Reconciled & Certified',
    },
    academic: {
      key: 'academic',
      officerName: 'Mr. Godson',
      officerRole: 'Head of Academic Registry',
      departmentTitle: 'Academic Registry & Examinations',
      statusBadge: '132 Credits Verified & Standing Certified',
    },
    affairs: {
      key: 'affairs',
      officerName: 'Dr. Samuel Quaye',
      officerRole: 'Dean of Student Affairs',
      departmentTitle: 'Student Affairs & Library Registry',
      statusBadge: 'Asset Reconciliation & Conduct Clearance Certified',
    },
  };

  useEffect(() => {
    if (deskParam && (deskParam === 'finance' || deskParam === 'academic' || deskParam === 'affairs')) {
      setActiveDeskKey(deskParam);
    }
  }, [deskParam]);

  const currentDesk = deskConfigs[activeDeskKey];

  const handleApprove = () => {
    setCandidateStatus((prev) => ({ ...prev, [activeDeskKey]: 'APPROVED' }));
    setActionFeedback(`Clearance APPROVED by ${currentDesk.officerName}`);
    
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel('bcuc_exitflow_sync');
        channel.postMessage({
          type: 'CLEARANCE_STAGE_COMMITTED',
          payload: { desk: activeDeskKey, officer: currentDesk.officerName, status: 'APPROVED' },
        });
        channel.close();
      } catch (e) {
        console.error('BroadcastChannel sync notice:', e);
      }
    }

    setTimeout(() => setActionFeedback(null), 3000);
  };

  const handleHold = () => {
    setCandidateStatus((prev) => ({ ...prev, [activeDeskKey]: 'HELD' }));
    setActionFeedback(`Clearance placed on HOLD by ${currentDesk.officerName}`);
    setTimeout(() => setActionFeedback(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* Mobile-Optimized Top Navbar */}
      <header className="bg-[#0b2b6b] text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Logo Brand with strict responsive bounds */}
          <div className="flex items-center gap-2 min-w-0 shrink">
            <BlueCrestLogo variant="shield" size="sm" showText={true} />
            <span className="hidden md:inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-blue-900 text-amber-300 border border-blue-700 uppercase tracking-wider">
              Staff Console
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 text-xs">
            <Link
              href="/dashboard/student"
              className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded text-[11px] sm:text-xs transition shadow whitespace-nowrap"
            >
              Student View &rarr;
            </Link>
            <Link
              href="/login"
              className="bg-blue-900 hover:bg-blue-800 text-white font-medium px-2 sm:px-3 py-1 sm:py-1.5 rounded text-[11px] sm:text-xs transition border border-blue-700 whitespace-nowrap"
            >
              Switch Officer
            </Link>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mt-4 sm:mt-6">
        {/* Officer Switcher Bar */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4 sm:mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Logged In Authority Desk
              </span>
              <h1 className="text-base sm:text-lg font-black text-[#0b2b6b] mt-0.5">{currentDesk.departmentTitle}</h1>
              <p className="text-xs text-slate-600 font-medium">
                Officer In Charge: <span className="font-bold text-slate-900">{currentDesk.officerName}</span> ({currentDesk.officerRole})
              </p>
            </div>

            {/* Desk Selection Tabs */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                onClick={() => setActiveDeskKey('finance')}
                className={`text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded transition border ${
                  activeDeskKey === 'finance'
                    ? 'bg-[#0b2b6b] text-white border-[#0b2b6b]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Finance (Mrs. Mensah)
              </button>
              <button
                onClick={() => setActiveDeskKey('academic')}
                className={`text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded transition border ${
                  activeDeskKey === 'academic'
                    ? 'bg-[#0b2b6b] text-white border-[#0b2b6b]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Registry (Mr. Godson)
              </button>
              <button
                onClick={() => setActiveDeskKey('affairs')}
                className={`text-xs font-bold px-2.5 sm:px-3 py-1.5 rounded transition border ${
                  activeDeskKey === 'affairs'
                    ? 'bg-[#0b2b6b] text-white border-[#0b2b6b]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Student Affairs (Dr. Quaye)
              </button>
            </div>
          </div>
        </div>

        {/* Action Feedback Banner */}
        {actionFeedback && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold px-4 py-3 rounded-lg mb-4 sm:mb-6 shadow-sm flex items-center justify-between">
            <span>&bull; {actionFeedback}</span>
            <span className="text-emerald-600 text-[10px]">Real-Time Sync Emitted</span>
          </div>
        )}

        {/* Candidate Evaluation Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6">
          <div className="border-b border-slate-100 pb-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                Graduation Candidate Record #001
              </span>
              <h2 className="text-lg sm:text-xl font-black text-[#0b2b6b] mt-1">Ayornu Derrick Otu</h2>
              <p className="text-xs text-slate-600 font-medium">
                Index: <span className="font-mono font-bold text-slate-900">300622032480</span> &bull; BSc Information Technology &bull; Standing:{' '}
                <span className="font-bold text-emerald-700">First Class Honours (GPA 3.88)</span>
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-xs text-slate-400 block font-semibold">Desk Status:</span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded inline-block mt-0.5 ${
                  candidateStatus[activeDeskKey] === 'APPROVED'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {candidateStatus[activeDeskKey]}
              </span>
            </div>
          </div>

          {/* Desk-Specific Checklist */}
          <div className="space-y-4 text-xs mb-6">
            {activeDeskKey === 'finance' && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Financial Reconciliations</h3>
                <p className="text-slate-600">
                  Total Institutional Tuition & Lab Arrears: <strong className="text-emerald-700 font-mono">GHS {feeBalance}</strong>
                </p>
                <p className="text-slate-500 text-[11px]">
                  Verified through BlueCrest Central Accounts Ledger. Receipt audit signature matched against bank batch.
                </p>
              </div>
            )}

            {activeDeskKey === 'academic' && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Academic Registry Audit</h3>
                <p className="text-slate-600">
                  Completed Credits: <strong className="text-slate-900">132 / 132 Required</strong> &bull; Capstone Thesis: <strong className="text-emerald-700">Submitted & Passed</strong>
                </p>
                <p className="text-slate-500 text-[11px]">
                  All semester grade sheets verified and ratified by the Academic Board.
                </p>
              </div>
            )}

            {activeDeskKey === 'affairs' && (
              <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">Student Affairs & Library Clearances</h3>
                <p className="text-slate-600">
                  Library Books Overdue: <strong className="text-emerald-700">0 Items</strong> &bull; Sports Equipment / Union Flags: <strong className="text-emerald-700">None</strong>
                </p>
                <p className="text-slate-500 text-[11px]">
                  Disciplinary standing: Clean record. Approved for graduate alumni conferral.
                </p>
              </div>
            )}
          </div>

          {/* Officer Approval Controls */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-100 flex-wrap">
            <button
              onClick={handleApprove}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 sm:px-5 py-2.5 rounded shadow transition flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Commit Desk Approval Stamp</span>
            </button>
            <button
              onClick={handleHold}
              className="bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs px-3 sm:px-4 py-2.5 rounded transition border border-amber-300"
            >
              Place Administrative Hold
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function StaffConsolePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-sans">
          Loading Staff Clearance Console...
        </div>
      }
    >
      <StaffConsoleContent />
    </Suspense>
  );
}