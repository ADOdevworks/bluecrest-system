import Link from 'next/link';
import { ExitFlowLogo } from '@/components/ui/Brand';
import { Stamp, type StampState } from '@/components/ui/Stamp';
import { Icon } from '@/components/ui/Icon';
import { btn, cx } from '@/components/ui/primitives';
import SiteFooter from '@/components/SiteFooter';

// Placeholder photos (Pinterest, mock only). Replace with real BlueCrest photos before launch.
const SLIDES = [
  { src: '/images/placeholder/hero-family.jpg', position: '62% 30%' },
  { src: '/images/placeholder/hero-courtyard.jpg', position: 'center 40%' },
  { src: '/images/placeholder/hero-seated.jpg', position: 'center 35%' },
];
const DELAYS = ['-1s', '6s', '13s'];

const DEMO_STAMPS: { label: string; state: StampState; initials?: string; date?: string }[] = [
  { label: 'Finance', state: 'cleared', initials: 'LM', date: '10 MAY' },
  { label: 'Registry', state: 'cleared', initials: 'MG', date: '12 MAY' },
  { label: 'Student Affairs', state: 'cleared', initials: 'SQ', date: '14 MAY' },
  { label: 'Library', state: 'hold' },
  { label: 'Alumni', state: 'cleared', initials: 'KB', date: '15 MAY' },
];

function Hero() {
  return (
    <section aria-label="ExitFlow" className="group relative bg-navy-deep text-white">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {SLIDES.map((s, i) => (
          <div
            key={s.src}
            className="motion-safe-only absolute inset-0 animate-xf bg-cover bg-no-repeat opacity-0 group-hover:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:first:opacity-100"
            style={{ backgroundImage: `url(${s.src})`, backgroundPosition: s.position, animationDelay: DELAYS[i] }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg,rgba(11,26,58,.7) 0,rgba(11,26,58,0) 150px),linear-gradient(90deg,rgba(11,26,58,.95) 0%,rgba(11,26,58,.9) 38%,rgba(11,26,58,.5) 60%,rgba(11,26,58,.08) 100%),linear-gradient(0deg,rgba(11,26,58,.85) 0%,rgba(11,26,58,0) 32%)',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[640px] max-w-[1264px] flex-col px-5 sm:px-8 md:min-h-[820px] lg:min-h-[880px]">
        <header className="flex items-center justify-between gap-4 py-[22px]">
          <ExitFlowLogo tone="light" size={30} />
          <nav aria-label="Main" className="flex flex-wrap items-center gap-7 text-[15px] font-medium">
            <a href="#how" className="hidden text-[#E6ECF8] hover:text-white md:inline">How it works</a>
            <Link href="/verify" className="hidden text-[#E6ECF8] hover:text-white md:inline">Verify a graduate</Link>
            <Link href="/login" className="rounded-[10px] bg-white px-5 py-[11px] font-semibold text-navy hover:bg-canvas">
              Sign in
            </Link>
          </nav>
        </header>

        <div className="flex max-w-[640px] flex-1 flex-col justify-center gap-6 pb-12 pt-6 md:pb-[170px] md:pt-10">
          <h1 className="text-balance font-display text-5xl font-bold leading-[1.02] tracking-tightest text-white md:text-[68px]">
            Every office signs you off. You never join a queue.
          </h1>
          <p className="max-w-[540px] text-[19px] leading-relaxed text-[#DCE4F5]">
            Finance, Registry, Student Affairs, Library and Alumni clear BlueCrest&apos;s final-year students online. Watch each
            stamp land, fix holds from your phone, and leave with a certificate any employer can check.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/login" className={cx(btn.base, btn.lg, btn.mint)}>Start my clearance</Link>
            <Link href="/verify" className={cx(btn.base, btn.lg, 'border border-white/55 bg-navy-deep/35 text-white hover:bg-navy-deep/60')}>
              Verify a certificate
            </Link>
          </div>
          <div className="flex items-center gap-3.5 pt-8" aria-hidden="true">
            <div className="flex gap-2">
              {DELAYS.map((d) => (
                <span key={d} className="relative h-1 w-10 overflow-hidden rounded bg-white/30">
                  <i
                    className="motion-safe-only absolute inset-0 origin-left scale-x-0 animate-dp bg-mint group-hover:[animation-play-state:paused]"
                    style={{ animationDelay: d }}
                  />
                </span>
              ))}
            </div>
            <span className="text-xs text-[#B7C3DA]">Placeholder photos</span>
          </div>
        </div>
      </div>

      {/* Live status strip that straddles the photo edge */}
      <div className="relative z-[2] mx-auto max-w-[1264px] px-5 pb-8 sm:px-8 md:absolute md:inset-x-0 md:-bottom-16 md:pb-0">
        <div className="flex flex-wrap items-center gap-x-9 gap-y-5 rounded-[18px] bg-white px-7 py-[22px] text-ink-body shadow-lift">
          <div className="flex min-w-[240px] flex-1 flex-col gap-1">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-cleared-stamp">
              <span className="h-2 w-2 rounded-full bg-cleared" aria-hidden="true" />
              Live clearance, updated 2 min ago
            </span>
            <span className="font-display text-xl font-semibold text-ink">Ayornu Derrick Otu</span>
            <span className="text-[15px] text-ink-muted">4 of 5 offices cleared. Library is waiting on one book.</span>
          </div>
          <ul className="flex flex-wrap gap-1.5" aria-label="Office stamps">
            {DEMO_STAMPS.map((s, i) => (
              <li key={s.label} className="flex w-[84px] flex-col items-center gap-1.5">
                <Stamp state={s.state} initials={s.initials} date={s.date} index={i} size={52} />
                <span className={cx('text-center text-[13px] leading-tight', s.state === 'hold' ? 'text-hold-ink' : 'text-ink-soft')}>
                  {s.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function StepCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[200px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas p-5" aria-hidden="true">
      {children}
    </div>
  );
}

const STEPS = [
  {
    title: 'Sign in with your student ID',
    body: 'Your clearance opens with all five offices already listed. Nothing to fill in.',
    when: 'Day 1',
    art: (
      <div className="flex w-full max-w-[230px] flex-col gap-2.5 rounded-xl bg-white p-4 shadow-card">
        <div className="text-xs font-semibold text-ink">Student ID or staff email</div>
        <div className="tabular flex h-[38px] items-center rounded-lg border-2 border-navy px-2.5 text-sm text-ink">
          300622032480<span className="ml-0.5 h-[18px] w-[1.5px] bg-navy" />
        </div>
        <div className="flex h-[38px] items-center justify-center rounded-lg bg-navy text-[13px] font-semibold text-white">Sign in</div>
      </div>
    ),
  },
  {
    title: 'Offices review you at the same time',
    body: 'Each office stamps you cleared or places a hold with its reason. You get an SMS either way.',
    when: 'Days 1 to 5',
    art: (
      <div className="flex flex-col items-center gap-3.5">
        <div className="flex gap-2">
          {(['cleared', 'cleared', 'cleared', 'hold', 'waiting'] as StampState[]).map((s, i) => (
            <Stamp key={i} state={s} initials={['LM', 'MG', 'SQ', '', ''][i]} date={['10 MAY', '12 MAY', '14 MAY', '', ''][i]} index={i} size={40} />
          ))}
        </div>
        <div className="flex max-w-[240px] items-center gap-2.5 rounded-[10px] bg-white px-3 py-2.5 shadow-card">
          <span className="h-2 w-2 flex-none rounded-full bg-cleared" />
          <span className="text-xs leading-snug text-ink-body">
            <strong className="text-ink">Student Affairs cleared you.</strong> SMS sent to 024 *** 4417
          </span>
        </div>
      </div>
    ),
  },
  {
    title: 'Clear holds without leaving home',
    body: 'Upload a receipt or return slip and it goes straight back to that office.',
    when: 'Same day',
    art: (
      <div className="flex w-full max-w-[240px] flex-col gap-2.5">
        <div className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-3 shadow-card">
          <Icon name="file" size={22} className="text-navy" />
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-ink">momo-receipt.jpg</div>
            <div className="mt-1.5 h-[5px] overflow-hidden rounded bg-line-soft"><div className="h-full w-full bg-cleared" /></div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 self-end rounded-full bg-navy px-3 py-[7px] text-xs font-semibold text-white">
          Sent to Library <Icon name="check" size={14} className="text-mint" />
        </div>
      </div>
    ),
  },
  {
    title: 'Download a certificate that proves itself',
    body: 'Signed by the Registry, with a QR code any employer can scan.',
    when: 'When all five clear',
    art: (
      <div className="relative flex aspect-[1.414/1] w-[220px] -rotate-2 flex-col gap-[7px] rounded-md bg-white p-3.5 shadow-lift">
        <div className="pointer-events-none absolute inset-[5px] rounded-[3px] border border-navy" />
        <div className="pt-0.5 text-center text-[7px] font-bold tracking-[.06em] text-ink-muted">CERTIFICATE OF EXIT CLEARANCE</div>
        <div className="text-center font-display text-[13px] font-bold text-ink">Ayornu Derrick Otu</div>
        <div className="flex justify-center gap-1">
          {['LM', 'MG', 'SQ', 'AA', 'KB'].map((x, i) => (
            <Stamp key={x} state="cleared" initials={x} index={i} size={20} />
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between">
          <div className="w-[60px] border-t border-waiting-dot" />
          <svg viewBox="0 0 7 7" width="30" height="30" shapeRendering="crispEdges">
            <path fill="#0F1B3D" d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM4 4h1v1H4zM6 4h1v2H6zM5 6h1v1H5zM4 5h1v1H4z" />
            <path fill="#fff" d="M1 1h1v1H1zM5 1h1v1H5zM1 5h1v1H1z" />
          </svg>
        </div>
      </div>
    ),
  },
];

function HowItWorks() {
  return (
    <section id="how" className="mx-auto flex max-w-[1264px] scroll-mt-8 flex-col gap-14 px-5 pb-20 pt-16 sm:px-8 md:pb-28 md:pt-44">
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
        <h2 className="max-w-[560px] font-display text-[34px] font-semibold leading-[1.1] md:text-[44px] tracking-display text-ink">
          From last exam to certificate in four moves
        </h2>
        <p className="max-w-[380px] text-lg leading-relaxed text-ink-soft">
          No forms to print and no offices to walk to. At any moment you can see exactly which office you are waiting on.
        </p>
      </div>
      <ol className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <li aria-hidden="true" className="absolute left-3.5 right-3.5 top-3.5 hidden h-0.5 lg:block" style={{ background: 'linear-gradient(90deg,#12306B 0%,#12306B 66%,#0E9F6E 100%)' }} />
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative flex flex-col gap-[18px]">
            <div className="flex items-center justify-between gap-2">
              <span className={cx('flex h-[30px] w-[30px] items-center justify-center rounded-full font-display text-sm font-semibold text-white ring-[6px] ring-white', i === 3 ? 'bg-cleared' : 'bg-navy')}>
                {i + 1}
              </span>
              <span className={cx('-mr-2.5 bg-white px-2.5 text-[13px] font-semibold', i === 3 ? 'text-cleared-stamp' : 'text-ink-muted')}>{s.when}</span>
            </div>
            <StepCard>{s.art}</StepCard>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
              <p className="leading-relaxed text-ink-soft">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const ROLES = [
  { t: 'Students', d: 'Track every office, build a portfolio from your projects and find jobs that fit your skills.' },
  { t: 'Office staff', d: 'Work one queue, stamp students in batches and see who has waited longest.' },
  { t: 'Coordinators', d: 'Import the cohort, set up offices, find the slowest desk and post jobs.' },
  { t: 'Employers', d: 'Scan the QR on a certificate to confirm a graduate really cleared.', accent: true },
];

export default function LandingPage() {
  return (
    <div className="bg-white text-[17px] text-ink-body">
      <Hero />
      <HowItWorks />

      <section className="border-y border-line bg-canvas">
        <div className="mx-auto flex max-w-[1264px] flex-col gap-9 px-5 py-16 sm:px-8 md:py-[88px]">
          <h2 className="font-display text-[30px] font-semibold leading-tight md:text-[38px] tracking-display text-ink">Built for everyone who touches clearance</h2>
          <div className="grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
            {ROLES.map((r) => (
              <div key={r.t} className={cx('flex flex-col gap-2 border-t-2 py-5', r.accent ? 'border-cleared' : 'border-navy')}>
                <h3 className="font-display text-xl font-semibold text-ink">{r.t}</h3>
                <p className="leading-relaxed text-ink-soft">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1264px] flex-wrap items-center justify-between gap-8 px-5 py-16 sm:px-8 md:py-[88px]">
        <div className="flex min-w-[min(300px,100%)] flex-1 flex-col gap-3">
          <h2 className="font-display text-[30px] font-semibold leading-tight md:text-[38px] tracking-display text-ink">Hiring a BlueCrest graduate?</h2>
          <p className="text-lg leading-relaxed text-ink-soft">Type the code printed under the QR on their certificate.</p>
        </div>
        <form action="/verify" method="get" className="flex min-w-[min(300px,100%)] flex-1 flex-wrap items-end gap-3">
          <label className="flex min-w-[240px] flex-1 flex-col gap-2 text-[15px] font-semibold text-ink">
            Certificate code
            <input
              name="code"
              type="text"
              placeholder="EXF-2025-7Q4M-K2PD"
              className="h-[50px] rounded-[10px] border border-line-input px-3.5 font-normal text-ink"
            />
          </label>
          <button type="submit" className={cx(btn.base, 'h-[50px] px-6', btn.primary)}>Verify</button>
        </form>
      </section>

      <SiteFooter />
    </div>
  );
}
