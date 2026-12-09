// File: src/components/Navbar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { name: 'Student Clearance', href: '/dashboard/student' },
    { name: 'Technical Portfolio', href: '/dashboard/portfolio' },
    { name: 'Career Matcher', href: '/dashboard/jobs' },
    { name: 'Exit Certificate', href: '/dashboard/certificate' },
    { name: 'Staff Desk', href: '/dashboard/staff' },
    { name: 'Coordinator Hub', href: '/dashboard/coordinator' },
    { name: 'Public Verifier', href: '/verify' },
  ];

  return (
    <header className="bg-[#0b2b6b] text-white shadow-md border-b-4 border-[#f59e0b] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Name */}
          <Link href="/" className="flex items-center space-x-3 cursor-pointer">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-1 border-2 border-[#f59e0b] shadow">
              <svg className="w-7 h-7 text-[#0b2b6b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <div className="text-base font-bold tracking-tight leading-tight">BlueCrest University College</div>
              <div className="text-[10px] text-blue-200 uppercase tracking-widest font-semibold">
                ExitFlow Clearance & Portfolio
              </div>
            </div>
          </Link>

          {/* Quick Sign Out */}
          <button
            onClick={() => router.push('/')}
            className="text-xs bg-red-600/80 hover:bg-red-700 px-3 py-1.5 rounded font-semibold transition cursor-pointer"
          >
            Sign Out
          </button>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex space-x-1 overflow-x-auto py-2 border-t border-blue-900/60 scrollbar-none">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-[#f59e0b] text-slate-900 font-bold shadow'
                    : 'text-blue-100 hover:bg-blue-900/70 hover:text-white'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}