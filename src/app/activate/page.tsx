'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ExitFlowLogo } from '@/components/ui/Brand';
import { btn, cx } from '@/components/ui/primitives';
import { api, BACKEND, type Session } from '@/lib/data';

type Step = 0 | 1 | 2;
const STEPS = ['Find account', 'Enter code', 'Set password'];

const HOME: Record<Session['role'], string> = { student: '/dashboard/student', officer: '/dashboard/staff', coordinator: '/dashboard/coordinator' };

const inputCls = 'h-[50px] w-full rounded-[10px] border border-line-input bg-white px-3.5 text-base font-normal text-ink';

export default function ActivatePage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(0);
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(60);
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const [reset, setReset] = useState(false);
  const isStaff = studentId.includes('@');

  useEffect(() => {
    setReset(new URLSearchParams(window.location.search).get('mode') === 'reset');
  }, []);

  useEffect(() => {
    if (step !== 1 || resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, resendIn]);

  const findAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      setEmail(await api.startActivation(studentId.trim()));
      setError(null);
      setStep(1);
      setResendIn(60);
      setTimeout(() => boxes.current[0]?.focus(), 0);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      await api.startActivation(studentId.trim());
      setResendIn(60);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const setDigit = (i: number, v: string) => {
    const clean = v.replace(/\D/g, '');
    if (clean.length > 1) {
      // pasted the whole code
      const next = clean.slice(0, 6).split('');
      setDigits([...next, ...Array(6 - next.length).fill('')]);
      boxes.current[Math.min(next.length, 5)]?.focus();
      return;
    }
    const next = [...digits];
    next[i] = clean;
    setDigits(next);
    if (clean && i < 5) boxes.current[i + 1]?.focus();
  };

  const checkCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (digits.some((d) => !d)) return setError('Enter all 6 digits of the code.');
    setBusy(true);
    try {
      // Demo store accepts any 6 digits; Supabase checks the emailed code.
      await api.verifyActivation(email!, digits.join(''));
      setError(null);
      setStep(2);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const finish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.length < 8) return setError('Use at least 8 characters.');
    if (pw !== pw2) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      const s = await api.setPassword(email!, pw);
      router.push(HOME[s.role]);
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink-body">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 py-6 sm:px-10">
        <ExitFlowLogo size={28} />
        <Link href="/login" className="text-[15px] font-semibold text-navy hover:text-navy-hover">Back to sign in</Link>
      </header>
      <main className="flex flex-1 justify-center px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
        <div className="flex h-fit w-full max-w-[520px] flex-col gap-7 rounded-[18px] border border-line bg-white p-6 shadow-card sm:p-10">
          <ol className="flex gap-2" aria-label="Progress">
            {STEPS.map((s, i) => (
              <li key={s} className="flex flex-1 flex-col gap-2" aria-current={i === step ? 'step' : undefined}>
                <div className={cx('h-1 rounded', i < step ? 'bg-cleared' : i === step ? 'bg-navy' : 'bg-line')} />
                <span className={cx('text-[13px]', i < step ? 'font-semibold text-cleared-stamp' : i === step ? 'font-semibold text-navy' : 'font-medium text-ink-muted')}>
                  {s}
                </span>
              </li>
            ))}
          </ol>

          {error && (
            <p role="alert" className="rounded-[10px] border border-danger-line bg-danger-bg px-3.5 py-3 text-[15px] text-danger">{error}</p>
          )}

          {step === 0 && (
            <form onSubmit={findAccount} className="flex flex-col gap-7" noValidate>
              <div className="flex flex-col gap-2.5">
                <h1 className="font-display text-[28px] font-bold tracking-display text-ink">{reset ? 'Reset your password' : 'Activate your account'}</h1>
                <p className="leading-relaxed text-ink-soft">
                  Enter your student ID, or your staff email if you work in an office. We will email a code to the address BlueCrest has on file.
                </p>
              </div>
              <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
                Student ID or staff email
                <input
                  className={cx(inputCls, 'tabular')}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="300622032480"
                />
              </label>
              <button disabled={busy} className={cx(btn.base, btn.lg, btn.primary)}>{busy ? 'Sending…' : 'Send my code'}</button>
            </form>
          )}

          {step === 1 && email && (
            <form onSubmit={checkCode} className="flex flex-col gap-7" noValidate>
              <div className="flex flex-col gap-2.5">
                <h1 className="font-display text-[28px] font-bold tracking-display text-ink">Check your {isStaff ? 'work' : 'student'} email</h1>
                <p className="leading-relaxed text-ink-soft">
                  We sent a 6-digit code to <strong className="break-words text-ink">{email}</strong>. It expires in 10 minutes.{BACKEND === 'local' && ' In this demo, any 6 digits work.'}
                </p>
              </div>
              <fieldset className="flex flex-col gap-2.5">
                <legend className="mb-2.5 text-[15px] font-semibold text-ink">Activation code</legend>
                <div className="flex gap-2 sm:gap-2.5">
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        boxes.current[i] = el;
                      }}
                      aria-label={`Digit ${i + 1}`}
                      inputMode="numeric"
                      autoComplete={i === 0 ? 'one-time-code' : 'off'}
                      value={d}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !d && i > 0) boxes.current[i - 1]?.focus();
                      }}
                      className="h-16 w-full min-w-0 max-w-[56px] rounded-[10px] border border-line-input text-center text-[26px] font-semibold text-ink focus:border-2 focus:border-navy focus:outline-none"
                    />
                  ))}
                </div>
              </fieldset>
              <button disabled={busy} className={cx(btn.base, btn.lg, btn.primary)}>{busy ? 'Checking…' : 'Continue'}</button>
              <p className="text-[15px] leading-relaxed text-ink-muted">
                Nothing arrived? Check spam, or{' '}
                {resendIn > 0 ? (
                  <>send a new code in <span className="tabular">{Math.floor(resendIn / 60)}:{String(resendIn % 60).padStart(2, '0')}</span>.</>
                ) : (
                  <button type="button" onClick={resend} className="font-semibold text-navy underline underline-offset-2">send a new code</button>
                )}{' '}
                Still stuck? Student Affairs can reset your account at the front desk.
              </p>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={finish} className="flex flex-col gap-7" noValidate>
              <div className="flex flex-col gap-2.5">
                <h1 className="font-display text-[28px] font-bold tracking-display text-ink">Set your password</h1>
                <p className="leading-relaxed text-ink-soft">At least 8 characters. You will use it with your {isStaff ? 'staff email' : 'student ID'}.</p>
              </div>
              <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
                New password
                <input type="password" autoComplete="new-password" className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} />
              </label>
              <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
                Type it again
                <input type="password" autoComplete="new-password" className={inputCls} value={pw2} onChange={(e) => setPw2(e.target.value)} />
              </label>
              <button disabled={busy} className={cx(btn.base, btn.lg, btn.success)}>{busy ? 'Saving…' : reset ? 'Save and sign in' : isStaff ? 'Activate and open my desk' : 'Activate and open my clearance'}</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
