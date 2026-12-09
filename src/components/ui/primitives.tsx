import type { ReactNode } from 'react';

/** Button styles shared by <button> and <Link>. */
export const btn = {
  base: 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[10px] font-semibold transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-line disabled:text-ink-muted',
  md: 'h-11 px-[18px] text-[15px]',
  sm: 'h-9 px-3 text-sm',
  lg: 'h-[52px] px-6 text-base',
  primary: 'bg-navy text-white hover:bg-navy-hover',
  success: 'bg-cleared text-white hover:bg-cleared-stamp',
  mint: 'bg-mint text-mint-ink hover:bg-[#2BC38C]',
  secondary: 'border border-line-input bg-white text-navy hover:bg-canvas',
  warn: 'border border-[#E9B98A] bg-white text-hold-ink hover:bg-hold-bg',
  ghost: 'px-2.5 text-navy hover:bg-canvas',
};

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

type TagTone = 'cleared' | 'hold' | 'waiting' | 'danger' | 'gray' | 'resubmitted';

const TAG: Record<TagTone, string> = {
  cleared: 'bg-cleared-bg text-cleared-ink',
  hold: 'bg-hold-bg text-hold-ink',
  waiting: 'bg-waiting-bg text-waiting-ink',
  danger: 'bg-danger-bg text-danger',
  gray: 'bg-[#F1F3F7] text-[#4A5468]',
  resubmitted: 'bg-[#E8EEFC] text-[#1E46A8]',
};

export function Tag({ tone, children, dot = true }: { tone: TagTone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold', TAG[tone])}>
      {dot && <i className="inline-block h-[7px] w-[7px] rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={cx('min-w-0 rounded-2xl border border-line bg-white', className)}>{children}</section>;
}

export function PanelHeader({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-[22px] py-4">
      <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
      {children}
    </div>
  );
}
