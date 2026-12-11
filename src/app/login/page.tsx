'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ExitFlowLogo } from '@/components/ui/Brand';
import { btn, cx } from '@/components/ui/primitives';
import { api, BACKEND, DEMO_LOGINS, type Session } from '@/lib/data';

const inputCls =
  'h-[50px] w-full rounded-[10px] border border-line-input bg-white px-3.5 text-base font-normal text-ink placeholder:text-[#8A93A6]';

const AREAS: Record<Session['role'], string[]> = {
  student: ['/dashboard/student', '/dashboard/certificate', '/dashboard/portfolio', '/dashboard/jobs'],
  officer: ['/dashboard/staff'],
  coordinator: ['/dashboard/coordinator'],
};
const HOME: Record<Session['role'], string> = { student: '/dashboard/student', officer: '/dashboard/staff', coordinator: '/dashboard/coordinator' };

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

function Login() {
  const router = useRouter();
  const next = useSearchParams().get('next');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const go = async (id: string, pw: string) => {
    setBusy(true);
    setError(null);
    try {
      const s = await api.signIn(id, pw);
      // Only follow ?next= into the signed-in user's own area.
      const safe = next && next.startsWith('/') && !next.startsWith('//') && AREAS[s.role].some((p) => next.startsWith(p));
      router.push(safe ? next! : HOME[s.role]);
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = identifier.trim().toLowerCase();
    if (!input) return setError('Enter your 12-digit student ID or your staff email.');
    if (!password) return setError('Enter your password.');
    go(input, password);
  };

  return (
    <div className="flex min-h-screen flex-wrap bg-white text-ink-body">
      <aside
        className="flex min-h-0 flex-[1_1_420px] flex-col justify-between gap-7 px-6 py-7 sm:gap-12 text-white sm:px-14 sm:py-12"
        style={{
          background:
            'linear-gradient(180deg,rgba(18,48,107,.55) 0%,rgba(18,48,107,.92) 62%,#12306B 100%),#12306B url(/images/placeholder/signin-crowd.jpg) center 25%/cover no-repeat',
        }}
      >
        <ExitFlowLogo tone="light" size={30} />
        <div className="flex max-w-[440px] flex-col gap-4 sm:gap-7">
          <div className="flex gap-3.5" aria-hidden="true">
            <div className="flex h-[72px] w-[72px] -rotate-[9deg] flex-col items-center justify-center rounded-full border-2 border-mint text-[11px] font-bold leading-tight text-mint">
              <span>CLEARED</span>
              <span>2025</span>
            </div>
            <div className="flex h-[72px] w-[72px] rotate-6 flex-col items-center justify-center rounded-full border-2 border-[#7F95C7] text-[11px] font-bold leading-tight text-[#A9B8DA]">
              <span>REGISTRY</span>
              <span>BCUC</span>
            </div>
          </div>
          <p className="font-display text-[25px] font-semibold leading-tight tracking-display sm:text-[34px]">
            One sign-in for students, office staff and coordinators.
          </p>
          <p className="text-[17px] leading-relaxed text-[#C9D4EC]">We open the right workspace for you from your ID or email.</p>
        </div>
        <p className="text-sm text-[#A9B8DA]">BlueCrest University College, Accra</p>
      </aside>

      <main className="flex min-w-0 flex-[999_1_560px] items-center justify-center px-6 py-12 sm:px-8">
        <form onSubmit={submit} noValidate className="flex w-full max-w-[420px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[32px] font-bold tracking-display text-ink">Sign in</h1>
            <p className="leading-normal text-ink-muted">Use your student ID, or your staff email if you work in an office.</p>
          </div>

          {error && (
            <p role="alert" className="rounded-[10px] border border-danger-line bg-danger-bg px-3.5 py-3 text-[15px] text-danger">
              {error}
            </p>
          )}

          <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
            Student ID or staff email
            <input
              className={cx(inputCls, 'tabular')}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder="300622032480"
              aria-invalid={!!error}
            />
          </label>

          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <label htmlFor="pw" className="text-[15px] font-semibold text-ink">Password</label>
              <Link href="/activate?mode=reset" className="text-[15px] font-medium text-navy hover:text-navy-hover">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                id="pw"
                type={showPw ? 'text' : 'password'}
                className={cx(inputCls, 'pr-[72px]')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-1.5 top-1.5 h-[38px] rounded-lg bg-canvas px-3 text-sm font-semibold text-navy"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-[15px] text-ink-soft">
            <input type="checkbox" defaultChecked className="h-[18px] w-[18px] accent-navy" />
            Keep me signed in on this device
          </label>

          <button type="submit" disabled={busy} className={cx(btn.base, btn.lg, btn.primary)}>
            {busy ? 'Opening your workspace…' : 'Sign in'}
          </button>

          <div className="flex flex-col gap-2.5 border-t border-line pt-5 text-[15px] leading-normal text-ink-muted">
            <p>
              First time here?{' '}
              <Link href="/activate" className="font-semibold text-navy hover:text-navy-hover">Activate your account</Link> with a code sent to
              your BlueCrest email.
            </p>
            {BACKEND === 'local' && (
              <p>
                Demo workspaces, any password:{' '}
                <button type="button" className="text-navy underline underline-offset-2" onClick={() => go(DEMO_LOGINS.student, 'demo')}>Student</button>,{' '}
                <button type="button" className="text-navy underline underline-offset-2" onClick={() => go(DEMO_LOGINS.officer, 'demo')}>Library office</button>,{' '}
                <button type="button" className="text-navy underline underline-offset-2" onClick={() => go(DEMO_LOGINS.coordinator, 'demo')}>Coordinator</button>
              </p>
            )}
          </div>
        </form>
      </main>
    </div>
  );
}
