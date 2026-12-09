'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { ClearanceDesk, UserRole } from '@/types/database';

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [fullName, setFullName] = useState('Ayornu Derrick Otu');
  const [email, setEmail] = useState('derrick@bluecrest.edu.gh');
  const [studentId, setStudentId] = useState('300622032480');
  const [department, setDepartment] = useState('BSc Information Technology');
  const [academicLevel, setAcademicLevel] = useState('Level 400 (Final Year)');
  const [graduatingYear, setGraduatingYear] = useState('2024/2025');
  const [assignedDesk, setAssignedDesk] = useState<ClearanceDesk>('Finance Desk');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters in length.');
      return;
    }

    if (role === 'STUDENT' && !studentId.trim()) {
      setErrorMessage('Student ID Number is mandatory for Final Year Exit Clearance.');
      return;
    }

    setLoading(true);

    try {
      const metadata: Record<string, any> = {
        full_name: fullName.trim(),
        role: role,
      };

      if (role === 'STUDENT') {
        metadata.student_id = studentId.trim();
        metadata.department = department;
        metadata.academic_level = academicLevel;
        metadata.graduating_year = graduatingYear;
      } else {
        metadata.assigned_desk = assignedDesk;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
        options: {
          data: metadata,
        },
      });

      if (error) {
        throw error;
      }

      if (data?.user) {
        setSuccessMessage('Registration successful! Redirecting to dashboard...');
        setTimeout(() => {
          if (role === 'STUDENT') {
            router.push('/dashboard/student');
          } else {
            router.push('/dashboard/staff');
          }
        }, 1200);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-14 h-14 rounded-xl bg-[#0b2b6b] flex items-center justify-center text-white font-bold text-2xl mx-auto mb-3 shadow-md">
          BC
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          BlueCrest ExitFlow Registration
        </h2>
        <p className="mt-1 text-xs font-semibold text-[#0b2b6b] uppercase tracking-wider">
          Final Year Graduating Exit-Clearance Portal
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4">
        <div className="bg-white py-8 px-6 shadow-md rounded-xl border border-slate-200 sm:px-8">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 font-medium">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Account Type Selector */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Account Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRole('STUDENT')}
                  className={`py-2.5 px-3 text-xs font-bold rounded-lg border transition-all ${
                    role === 'STUDENT'
                      ? 'border-[#0b2b6b] bg-[#0b2b6b] text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Final-Year Student
                </button>
                <button
                  type="button"
                  onClick={() => setRole('STAFF')}
                  className={`py-2.5 px-3 text-xs font-bold rounded-lg border transition-all ${
                    role === 'STAFF'
                      ? 'border-[#0b2b6b] bg-[#0b2b6b] text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Clearance Desk Officer
                </button>
              </div>
            </div>

            {/* Full Legal Name */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Full Legal Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ayornu Derrick Otu"
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
              />
            </div>

            {/* Final Year Student Specifics */}
            {role === 'STUDENT' ? (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    BlueCrest Student ID Number
                  </label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="300622032480"
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Academic Level
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={academicLevel}
                      className="mt-1 block w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Degree Program
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={department}
                      className="mt-1 block w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md text-xs font-semibold text-slate-700"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Assigned Clearance Authority
                </label>
                <select
                  value={assignedDesk}
                  onChange={(e) => setAssignedDesk(e.target.value as ClearanceDesk)}
                  className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
                >
                  <option value="Finance Desk">Finance Desk</option>
                  <option value="Academic Department Desk">Academic Department Desk</option>
                  <option value="Student Affairs Desk">Student Affairs Desk</option>
                </select>
              </div>
            )}

            {/* Email Address */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Institutional Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="derrick@bluecrest.edu.gh"
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Password (min. 6 characters)
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-[#0b2b6b]"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-xs font-bold text-white bg-[#0b2b6b] hover:bg-[#092257] focus:outline-none focus:ring-2 focus:ring-[#0b2b6b] disabled:opacity-50 transition-colors"
            >
              {loading ? 'Creating Account & Seeding Desks...' : 'Register Student & Seed 3 Clearance Desks'}
            </button>
          </form>

          <div className="mt-5 text-center border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-600">
              Already registered?{' '}
              <Link href="/login" className="font-bold text-[#0b2b6b] hover:underline">
                Sign in to your dashboard
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}