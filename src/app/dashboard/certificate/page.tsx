// File: src/app/dashboard/certificate/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getCurrentUserProfile,
  fetchStudentClearance,
  generateVerificationCode,
  Profile,
  ClearanceRecord,
} from '@/lib/supabase';

export default function CertificatePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [records, setRecords] = useState<ClearanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const user = await getCurrentUserProfile();
      const recs = await fetchStudentClearance(user?.student_id);
      setProfile(user);
      setRecords(recs);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-700 font-sans">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-[#0b2b6b] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-semibold">Validating Tri-Desk Digital Endorsements...</p>
        </div>
      </div>
    );
  }

  const approvedCount = records.filter((r) => r.status === 'APPROVED').length;
  const isFullyCleared = approvedCount === 3;
  const verificationHash = generateVerificationCode(profile?.student_id, '2025');

  // Locked State Guard
  if (!isFullyCleared) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
        <div className="bg-white max-w-md w-full p-6 sm:p-8 rounded-xl shadow-md border border-slate-200 text-center space-y-4">
          <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            🔒
          </div>
          <h1 className="text-xl font-bold text-slate-900">Certificate Generation Locked</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Institutional clearance requires digital verification signatures from all three statutory desks before the Exit Certificate is released.
          </p>

          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700">
            Clearance Progress: {approvedCount} of 3 Desks Approved
          </div>

          <div className="pt-2">
            <Link
              href="/dashboard/student"
              className="inline-block bg-[#0b2b6b] hover:bg-[#081e4b] text-white text-xs font-bold px-5 py-2.5 rounded-lg transition cursor-pointer"
            >
              Return to Student Clearance Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 font-sans text-slate-900 flex flex-col items-center">
      {/* Top Action Header (Hidden in Print) */}
      <div className="max-w-4xl w-full mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/dashboard/student"
          className="text-xs font-bold text-[#0b2b6b] hover:underline flex items-center space-x-1 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center space-x-3">
          <Link
            href={`/verify?hash=${verificationHash}`}
            target="_blank"
            className="text-xs font-semibold bg-white hover:bg-slate-50 text-[#0b2b6b] border border-slate-300 px-3.5 py-2 rounded-lg transition cursor-pointer shadow-sm"
          >
            Verify Online
          </Link>

          <button
            onClick={() => window.print()}
            className="bg-[#0b2b6b] hover:bg-[#081e4b] text-white text-xs font-bold px-4 py-2 rounded-lg transition flex items-center space-x-2 shadow cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Print Official A4 Certificate</span>
          </button>
        </div>
      </div>

      {/* Printable A4 Certificate Canvas */}
      <div className="bg-white max-w-4xl w-full p-8 sm:p-12 rounded-xl shadow-lg border-8 border-double border-[#0b2b6b] relative print:border-8 print:shadow-none print:m-0 print:p-8">
        {/* Seal Watermark Background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
          <div className="w-96 h-96 rounded-full border-8 border-[#0b2b6b] flex items-center justify-center font-serif text-8xl font-black">
            BCUC
          </div>
        </div>

        {/* Certificate Header */}
        <div className="text-center border-b-2 border-slate-200 pb-6 mb-8 relative z-10">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mx-auto mb-3 p-1 border-2 border-[#f59e0b] shadow-sm">
            <svg className="w-10 h-10 text-[#0b2b6b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-wide text-[#0b2b6b] uppercase">
            BlueCrest University College
          </h1>
          <p className="text-xs uppercase tracking-widest text-[#f59e0b] font-bold mt-1">
            Office of the Registrar & Academic Affairs
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Accredited by GTEC Ghana • Affiliated to University of Education, Winneba (UEW)
          </p>
        </div>

        {/* Certificate Body */}
        <div className="text-center space-y-6 my-8 relative z-10">
          <p className="text-xs font-serif italic text-slate-600">This is to certify that</p>

          <div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight underline decoration-[#f59e0b] decoration-4 underline-offset-8">
              {profile?.full_name}
            </h2>
            <p className="text-xs font-mono font-bold text-slate-600 mt-2">
              Student ID: {profile?.student_id}
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed">
            Has successfully fulfilled all institutional requirements and administrative clearances for the completion of the
          </p>

          <div className="text-lg sm:text-xl font-bold uppercase tracking-wide text-[#0b2b6b] border-y py-2 border-slate-200 inline-block px-8">
            {profile?.programme}
          </div>

          <p className="text-xs text-slate-600">
            degree program for the 2024/2025 Academic Session.
          </p>
        </div>

        {/* Tri-Desk Clearance Signatures Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t-2 border-slate-200 mt-10 relative z-10">
          {records.map((c) => (
            <div key={c.id} className="text-center">
              <span className="text-[11px] font-bold text-[#0b2b6b] block uppercase mb-1">
                {c.desk}
              </span>
              <div className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 py-1 rounded border border-emerald-200 inline-block px-3 mb-2">
                ✓ CLEARED
              </div>
              <p className="text-xs font-serif italic text-slate-800 font-semibold">
                {c.signed_by || c.officer_name || 'Authorized Signatory'}
              </p>
              <p className="text-[10px] text-slate-400">
                {c.signed_at ? new Date(c.signed_at).toLocaleDateString() : 'Signed & Sealed'}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Security Hash & Token Metadata */}
        <div className="pt-8 border-t border-slate-200 mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 relative z-10">
          <div>
            <span className="block font-semibold text-slate-700">Digital Verification Hash:</span>
            <code className="text-[11px] font-mono font-bold text-[#0b2b6b] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
              {verificationHash}
            </code>
          </div>

          <div className="text-center sm:text-right text-[11px]">
            <span className="block font-semibold text-slate-700">Conferred Status: 🎓 GRADUATE ALUMNI</span>
            <span>BlueCrest ExitFlow System Verification Stamp</span>
          </div>
        </div>
      </div>
    </div>
  );
}