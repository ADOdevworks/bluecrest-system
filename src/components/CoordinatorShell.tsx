'use client';

import type { ReactNode } from 'react';
import AppShell, { COORDINATOR_NAV } from '@/components/AppShell';
import { ErrorBanner, PageSkeleton } from '@/components/ui/states';
import { api } from '@/lib/data';
import { useLive, useSession } from '@/lib/hooks';

export function useCoordinator() {
  const { session } = useSession('coordinator');
  const ok = session?.role === 'coordinator';
  const live = useLive(ok ? () => api.students() : null, [ok]);
  return { session: ok ? session : null, students: live.data, error: live.error, reload: live.reload };
}

export default function CoordinatorShell({
  name,
  ready,
  error,
  onRetry,
  title,
  subtitle,
  actions,
  children,
}: {
  name?: string;
  ready: boolean;
  error?: string | null;
  onRetry?: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AppShell nav={COORDINATOR_NAV} roleLabel="Clearance coordinator" person={name || ' '} personSub="Academic Registry" title={title} subtitle={subtitle} actions={actions}>
      {error && <ErrorBanner message={error} onRetry={onRetry} />}
      {!ready && !error ? <PageSkeleton /> : ready ? children : null}
    </AppShell>
  );
}
