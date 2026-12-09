import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { Stamp } from './Stamp';
import { btn, cx } from './primitives';

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-md bg-line-soft motion-reduce:animate-none', className)} />;
}

/** Placeholder for a page while its data loads. */
export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-6 w-2/5" />
      <Skeleton className="h-4 w-3/4" />
      <div className="flex gap-3.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-14 w-14 rounded-full" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3.5">
          <Skeleton className="h-10 w-10 flex-none rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-start gap-3 rounded-xl border border-danger-line bg-danger-bg px-4 py-3.5 text-[#7A1C1C]">
      <Icon name="hold" size={22} className="text-danger" />
      <div className="min-w-[200px] flex-1">
        <strong>We couldn’t load this</strong>
        <div className="text-sm">{message} Nothing you sent has been lost.</div>
      </div>
      {onRetry && (
        <button onClick={onRetry} className={cx(btn.base, btn.sm, 'bg-danger text-white hover:bg-[#861F1F]')}>
          <Icon name="refresh" size={16} />
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  body,
  children,
  stamp = 'done',
}: {
  title: string;
  body?: ReactNode;
  children?: ReactNode;
  stamp?: 'done' | 'none';
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3.5 px-6 py-14 text-center">
      {stamp === 'done' ? <Stamp state="cleared" initials="ALL" date="DONE" size={72} /> : <Stamp state="waiting" size={72} />}
      <div className="font-display text-2xl font-semibold text-ink">{title}</div>
      {body && <p className="max-w-[42ch] text-ink-muted">{body}</p>}
      {children && <div className="flex flex-wrap justify-center gap-2.5">{children}</div>}
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">
      {message && (
        <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-navy-deep px-4 py-3 text-[15px] font-medium text-white shadow-lift">
          <Icon name="check" size={18} className="text-mint" />
          {message}
        </div>
      )}
    </div>
  );
}
