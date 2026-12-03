'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

interface OfficerLoginOption {
  id: string;
  name: string;
  email: string;
  deskKey: 'finance' | 'academic' | 'affairs' | 'coordinator';
  roleTitle: string;
  badgeText: string;
  badgeColor: string;
  destination: string;
  avatarLetter: string;
}

const OFFICERS: OfficerLoginOption[] = [
  {
    id: 'linda',
    name: 'Mrs. Linda Mensah',
    email: 'finance@bluecrest.edu.gh',
    deskKey: 'finance',
    roleTitle: 'Chief Financial Officer',
    badgeText: 'FINANCE',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    destination: '/dashboard/staff?desk=finance',
    avatarLetter: 'L',
  },
  {
    id: 'godson',
    name: 'Mr. Godson',
    email: 'academic@bluecrest.edu.gh',
    deskKey: 'academic',
    roleTitle: 'Head of Academic Registry',
    badgeText: 'ACADEMIC',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    destination: '/dashboard/staff?desk=academic',
    avatarLetter: 'G',
  },
  {
    id: 'samuel',
    name: 'Dr. Samuel Quaye',
    email: 'affairs@bluecrest.edu.gh',
    deskKey: 'affairs',
    roleTitle: 'Dean of Student Affairs & Library',
    badgeText: 'STUDENT_AFFAIRS',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    destination: '/dashboard/staff?desk=affairs',
    avatarLetter: 'S',
  },
  {
    id: 'boateng',
    name: 'Prof. Kwame Boateng',
    email: 'alumni@bluecrest.edu.gh',
    deskKey: 'coordinator',
    roleTitle: 'Dean of Alumni & Conferral',
    badgeText: 'COORDINATOR',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    destination: '/coordinator',
    avatarLetter: 'B',
  },
];

export default function LoginPage() {
  const router = useRouter();

  const handleSelectOfficer = (officer: OfficerLoginOption) => {
    // 1. Persist active officer session to LocalStorage
    try {
      localStorage.setItem('bcuc_active_officer', officer.deskKey);
      localStorage.setItem('bcuc_officer_name', officer.name);
      localStorage.setItem('bcuc_officer_role', officer.roleTitle);
    } catch (e) {
      console.warn('Session write error:', e);
    }

    // 2. Route directly to specific destination with desk parameter
    router.push(officer.destination);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Institutional Branding Banner (5 Cols) */}
        <div className="md:col-span-5 bg-[#0b2b6b] p-8 sm:p-10 text-white flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#f59e0b]/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#f59e0b]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 shadow-inner">
              <svg className="w-8 h-8 text-[#f59e0b]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-[#f59e0b]">
                BlueCrest University College
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
                Centralized Exit Hub
              </h1>
              <p className="text-xs font-bold text-blue-200 uppercase tracking-widest mt-1">
                Education for Life
              </p>
            </div>
          </div>

          <div className="space-y-4 my-8 relative z-10 text-xs">
            <div className="flex items-start space-x-3">
              <span className="w-6 h-6 rounded-full bg-white/10 text-[#f59e0b] font-black flex items-center justify-center shrink-0 border border-white/20">
                1
              </span>
              <div>
                <strong className="block text-white font-bold">DIGITAL APPROVAL</strong>
                <p className="text-blue-200/80">Real-time multi-desk review by Finance, Registry, and Student Affairs.</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <span className="w-6 h-6 rounded-full bg-white/10 text-[#f59e0b] font-black flex items-center justify-center shrink-0 border border-white/20">
                2
              </span>
              <div>
                <strong className="block text-white font-bold">VERIFIED CERTIFICATION</strong>
                <p className="text-blue-200/80">Tamper-proof certificates with unique zero-knowledge hashes.</p>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-blue-300 font-mono relative z-10 pt-4 border-t border-white/10 flex justify-between items-center">
            <span>ExitFlow Platform v4.0</span>
            <span className="text-emerald-400 font-bold">SYSTEM ACTIVE</span>
          </div>
        </div>

        {/* Right Officer Selection List (7 Cols) */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              Select Officer Persona
            </h2>
            <div className="bg-blue-50 border border-blue-200/60 rounded-xl p-3 flex items-start space-x-2.5 text-xs text-blue-900">
              <svg className="w-4 h-4 text-[#0b2b6b] shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                Select any desk officer to open their specific audit console with proper role-segregated authorization.
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {OFFICERS.map((officer) => (
              <button
                key={officer.id}
                onClick={() => handleSelectOfficer(officer)}
                className="w-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#0b2b6b] rounded-2xl p-4 text-left transition-all duration-200 shadow-sm hover:shadow group flex items-center justify-between cursor-pointer"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 group-hover:bg-[#0b2b6b] group-hover:text-white text-slate-700 font-extrabold text-base flex items-center justify-center transition-colors">
                    {officer.avatarLetter}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm group-hover:text-[#0b2b6b] transition-colors">
                      {officer.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{officer.email}</p>
                    <p className="text-[11px] text-slate-400 font-semibold">{officer.roleTitle}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md border ${officer.badgeColor}`}>
                    {officer.badgeText}
                  </span>
                  <svg className="w-4 h-4 text-slate-300 group-hover:text-[#0b2b6b] transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </button>
            ))}
          </div>

          <div className="pt-2 text-center">
            <a
              href="/dashboard/student"
              className="text-xs font-bold text-slate-500 hover:text-[#0b2b6b] transition underline"
            >
              Switch to Student Candidate View (Ayornu Derrick Otu) →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
