'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import BlueCrestLogo from '@/components/BlueCrestLogo';
import { registerCandidate, resetTestEnvironment } from '@/lib/clearance-ledger';

export default function RegistrationPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [eduEmail, setEduEmail] = useState('');
  const [personalEmail, setPersonalEmail] = useState('');
  const [programme, setProgramme] = useState('BSc Information Technology');
  const [password, setPassword] = useState('');

  const [idError, setIdError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleStudentIdChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 12);
    setStudentId(cleaned);

    if (cleaned.length === 0) {
      setIdError(null);
    } else if (cleaned.length > 0 && cleaned.length < 12) {
      setIdError(`Must be exactly 12 digits (${cleaned.length}/12 entered)`);
    } else if (cleaned.length === 12) {
      if (!cleaned.startsWith('300') && !cleaned.startsWith('400')) {
        setIdError('BlueCrest roll numbers typically begin with 300 or 400.');
      } else {
        setIdError(null);
      }
    }
  };

  const handleEduEmailChange = (val: string) => {
    setEduEmail(val);
    const cleaned = val.trim().toLowerCase();
    if (cleaned.length === 0) {
      setEmailError(null);
    } else if (!cleaned.endsWith('@bluecrest.edu.gh')) {
      setEmailError('Official email must end strictly with @bluecrest.edu.gh');
    } else {
      setEmailError(null);
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setSuccessMessage(null);

    if (studentId.length !== 12) {
      setGeneralError('Invalid Student ID: Must be exactly 12 digits.');
      return;
    }

    if (!eduEmail.trim().toLowerCase().endsWith('@bluecrest.edu.gh')) {
      setGeneralError('Invalid Email: Official email must end with @bluecrest.edu.gh');
      return;
    }

    if (password.length < 6) {
      setGeneralError('Password must contain at least 6 characters.');
      return;
    }

    setIsLoading(true);

    try {
      const candidate = registerCandidate({
        name: fullName.trim(),
        indexNumber: studentId.trim(),
        email: eduEmail.trim().toLowerCase(),
        personalEmail: personalEmail.trim().toLowerCase(),
        programme: programme,
      });

      setSuccessMessage(`Account registered for ${candidate.name}! Initializing clearance desks...`);

      setTimeout(() => {
        router.push('/dashboard/student');
      }, 1000);
    } catch (err: any) {
      setGeneralError('Failed to initialize candidate account. Please retry.');
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm('Reset environment to clean fresh state? This re-seeds the default student registry.')) {
      resetTestEnvironment();
      setFullName('');
      setStudentId('');
      setEduEmail('');
      setPersonalEmail('');
      setPassword('');
      setIdError(null);
      setEmailError(null);
      setGeneralError(null);
      setSuccessMessage('Test environment reset. You can now register as a fresh individual.');
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16 pt-4 sm:pt-8 px-4 sm:px-6 flex flex-col items-center justify-center">
      
      <div className="w-full max-w-md text-center mb-5">
        <div className="flex justify-center mb-2">
          <BlueCrestLogo variant="shield" size="md" showText={false} />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-[#0b2b6b] tracking-tight">
          BlueCrest ExitFlow Registration
        </h1>
        <p className="text-[10px] sm:text-xs font-bold text-[#f59e0b] tracking-widest uppercase mt-0.5">
          Autonomous Exit Clearance & Portfolio Portal
        </p>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-8">
        
        {generalError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center justify-between">
            <span>&bull; {generalError}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3.5">
          
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
              Full Legal Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Kwesi Mensah"
              required
              autoCapitalize="words"
              className="w-full text-xs font-medium px-3.5 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-slate-50/50 min-h-[44px]"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                Student ID / Roll Number (12 Digits)
              </label>
              <span className={`text-[10px] font-mono font-bold ${studentId.length === 12 ? 'text-emerald-600' : 'text-slate-400'}`}>
                {studentId.length}/12
              </span>
            </div>
            <input
              type="text"
              inputMode="numeric"
              maxLength={12}
              value={studentId}
              onChange={(e) => handleStudentIdChange(e.target.value)}
              placeholder="e.g. 300622032480"
              required
              className={`w-full text-xs font-mono font-bold px-3.5 py-3 rounded-lg border focus:outline-none focus:ring-2 bg-slate-50/50 min-h-[44px] ${
                idError ? 'border-red-400 focus:ring-red-500 text-red-700' : 'border-slate-300 focus:ring-[#0b2b6b] text-[#0b2b6b]'
              }`}
            />
            {idError && <p className="text-[10px] text-red-600 mt-1 font-semibold">&bull; {idError}</p>}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                Official University Email
              </label>
              <span className="text-[9px] text-[#0b2b6b] font-bold">@bluecrest.edu.gh</span>
            </div>
            <input
              type="email"
              value={eduEmail}
              onChange={(e) => handleEduEmailChange(e.target.value)}
              placeholder="e.g. k.mensah@bluecrest.edu.gh"
              required
              className={`w-full text-xs font-medium px-3.5 py-3 rounded-lg border focus:outline-none focus:ring-2 bg-slate-50/50 min-h-[44px] ${
                emailError ? 'border-red-400 focus:ring-red-500' : 'border-slate-300 focus:ring-[#0b2b6b]'
              }`}
            />
            {emailError && <p className="text-[10px] text-red-600 mt-1 font-semibold">&bull; {emailError}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
              Degree Programme
            </label>
            <select
              value={programme}
              onChange={(e) => setProgramme(e.target.value)}
              className="w-full text-xs font-medium px-3 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-slate-50/50 min-h-[44px]"
            >
              <option value="BSc Information Technology">BSc Information Technology</option>
              <option value="BSc Business Administration">BSc Business Administration</option>
              <option value="BA Mass Communication">BA Mass Communication</option>
              <option value="BSc Fashion Design">BSc Fashion Design</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
              Personal Security Email (For Exit Token)
            </label>
            <input
              type="email"
              value={personalEmail}
              onChange={(e) => setPersonalEmail(e.target.value)}
              placeholder="e.g. kwesi.personal@gmail.com"
              required
              className="w-full text-xs font-medium px-3.5 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-slate-50/50 min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1">
              Create Password (Min. 6 Characters)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter secure password"
              required
              className="w-full text-xs font-medium px-3.5 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] bg-slate-50/50 min-h-[44px]"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0b2b6b] hover:bg-blue-900 text-white font-bold text-xs py-3.5 rounded-lg shadow-md transition flex items-center justify-center gap-2 min-h-[48px] disabled:opacity-60"
            >
              {isLoading ? (
                <span>Registering & Seeding Desks...</span>
              ) : (
                <span>Register Student & Initialize Clearance</span>
              )}
            </button>
          </div>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col gap-2 text-center text-xs text-slate-600">
          <div>
            Already registered?{' '}
            <Link href="/login" className="text-[#0b2b6b] font-bold hover:underline">
              Sign In to ExitFlow &rarr;
            </Link>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="text-[11px] text-slate-400 hover:text-red-600 font-semibold transition mt-2 underline"
          >
            Clear Database / Reset Test Environment (Fresh State)
          </button>
        </div>
      </div>
    </div>
  );
}
