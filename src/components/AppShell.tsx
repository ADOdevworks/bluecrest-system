'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/data';
import type { ReactNode } from 'react';
import { ExitFlowLogo } from '@/components/ui/Brand';
import { Icon, type IconName } from '@/components/ui/Icon';
import { cx } from '@/components/ui/primitives';

export type NavItem = { icon: IconName; label: string; href: string; count?: number; exact?: boolean; phone?: boolean };

export function studentNav(counts: { holds?: number; unread?: number } = {}): NavItem[] {
  return [
    { icon: 'home', label: 'Home', href: '/dashboard/student', exact: true, phone: true },
    { icon: 'hold', label: 'Holds', href: '/dashboard/student/holds', count: counts.holds, phone: true },
    { icon: 'award', label: 'Certificate', href: '/dashboard/certificate', phone: true },
    { icon: 'user', label: 'Portfolio', href: '/dashboard/portfolio', phone: true },
    { icon: 'jobs', label: 'Jobs', href: '/dashboard/jobs', phone: true },
    { icon: 'bell', label: 'Notifications', href: '/dashboard/student/notifications', count: counts.unread },
  ];
}
export const STUDENT_NAV = studentNav();

export function officerNav(toReview?: number): NavItem[] {
  return [
    { icon: 'inbox', label: 'Queue', href: '/dashboard/staff', exact: true, count: toReview, phone: true },
    { icon: 'users', label: 'All students', href: '/dashboard/staff/all', phone: true },
    { icon: 'search', label: 'Verify a certificate', href: '/verify', phone: true },
  ];
}

export const COORDINATOR_NAV: NavItem[] = [
  { icon: 'chart', label: 'Overview', href: '/dashboard/coordinator', exact: true, phone: true },
  { icon: 'users', label: 'Students', href: '/dashboard/coordinator/students', phone: true },
  { icon: 'setup', label: 'Cohort & offices', href: '/dashboard/coordinator/setup', phone: true },
  { icon: 'jobs', label: 'Job board', href: '/dashboard/coordinator/jobs', phone: true },
];

function initials(name: string) {
  const p = name.split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] || '') + (p[1]?.[0] || '')).toUpperCase();
}

/**
 * Signed-in layout: a navy rail on large screens, a compact top bar with bottom tabs on phones.
 */
export default function AppShell({
  nav,
  roleLabel,
  person,
  personSub,
  title,
  subtitle,
  actions,
  children,
}: {
  nav: NavItem[];
  roleLabel: string;
  person: string;
  personSub?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  const router = useRouter();
  const isOn = (n: NavItem) => path === n.href || (!n.exact && path.startsWith(n.href + '/'));
  const signOut = async () => {
    await api.signOut();
    router.push('/login');
  };
  const phoneNav = nav.filter((n) => n.phone);

  return (
    <div className="flex min-h-screen bg-canvas text-[16px] text-ink-body">
      <nav aria-label="Main" className="sticky top-0 hidden h-screen w-[252px] flex-none flex-col gap-0.5 bg-navy px-3.5 py-5 text-[#DCE4F5] lg:flex">
        <ExitFlowLogo tone="light" size={28} className="px-2.5 pb-5" />
        <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-[.06em] text-[#8FA3CF]">{roleLabel}</div>
        {nav.map((n) => (
          <Link
            key={n.href + n.label}
            href={n.href}
            aria-current={isOn(n) ? 'page' : undefined}
            className={cx(
              'flex h-11 items-center gap-3 rounded-[10px] px-3',
              isOn(n) ? 'bg-white font-semibold text-navy' : 'font-medium text-[#C9D4EC] hover:bg-white/[.08] hover:text-white'
            )}
          >
            <Icon name={n.icon} />
            <span>{n.label}</span>
            {n.count ? (
              <span className={cx('tabular ml-auto rounded-full px-2 py-px text-xs font-bold', isOn(n) ? 'bg-navy text-white' : 'bg-mint text-mint-ink')}>
                {n.count}
              </span>
            ) : null}
          </Link>
        ))}
        <div className="mt-auto flex items-center gap-2.5 border-t border-white/10 px-2 pt-4">
          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-[#2A4A8F] text-[13px] font-bold text-white" aria-hidden="true">
            {initials(person)}
          </div>
          <div className="flex min-w-0 flex-col text-sm">
            <strong className="truncate font-semibold text-white">{person}</strong>
            {personSub && <span className="tabular truncate text-[#A9B8DA]">{personSub}</span>}
          </div>
          <button onClick={signOut} aria-label="Sign out" className="ml-auto flex h-9 items-center rounded-[10px] px-2 text-[#C9D4EC] hover:bg-white/[.08] hover:text-white">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col pb-[68px] lg:pb-0">
        <div className="flex items-center justify-between bg-navy px-5 py-3 lg:hidden">
          <ExitFlowLogo tone="light" size={24} />
          <div className="flex items-center gap-1">
            {nav.filter((n) => !n.phone).map((n) => (
              <Link key={n.href} href={n.href} aria-label={n.label} className="relative flex h-10 w-10 items-center justify-center rounded-[10px] text-[#C9D4EC] hover:bg-white/10">
                <Icon name={n.icon} size={20} />
                {n.count ? <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-mint" aria-label={`${n.count} new`} /> : null}
              </Link>
            ))}
            <button onClick={signOut} aria-label="Sign out" className="flex h-10 w-10 items-center justify-center rounded-[10px] text-[#C9D4EC] hover:bg-white/10">
              <Icon name="logout" size={18} />
            </button>
          </div>
        </div>
        <header className="flex min-h-[72px] flex-wrap items-center gap-4 border-b border-line bg-white px-5 py-3 sm:px-8">
          <div className="min-w-0">
            <h1 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-ink">{title}</h1>
            {subtitle && <div className="text-sm text-ink-muted">{subtitle}</div>}
          </div>
          {actions && <div className="ml-auto flex flex-wrap items-center gap-2.5">{actions}</div>}
        </header>
        <main className="flex flex-col gap-6 px-4 pb-12 pt-6 sm:px-8 sm:pt-7">{children}</main>
      </div>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 grid border-t border-line bg-white lg:hidden" style={{ gridTemplateColumns: `repeat(${phoneNav.length}, minmax(0,1fr))` }}>
        {phoneNav.map((n) => (
          <Link
            key={n.href + n.label}
            href={n.href}
            aria-current={isOn(n) ? 'page' : undefined}
            className={cx('flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-semibold', isOn(n) ? 'text-navy' : 'text-[#6A7489]')}
          >
            <span className="relative">
              <Icon name={n.icon} size={22} />
              {n.count ? <span className="tabular absolute -right-2.5 -top-1.5 rounded-full bg-hold px-1.5 text-[10px] font-bold text-white">{n.count}</span> : null}
            </span>
            <span className="max-w-full truncate px-1">{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
