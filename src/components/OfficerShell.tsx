'use client';

import type { ReactNode } from 'react';
import AppShell, { officerNav } from '@/components/AppShell';
import { ErrorBanner, PageSkeleton } from '@/components/ui/states';
import { DESK_METADATA, deskView, type ClearanceDeskKey } from '@/lib/clearance-ledger';
import { api, type StudentProfile } from '@/lib/data';
import { useLive, useSession } from '@/lib/hooks';

/** Signed-in office officer plus every student, live. */
export function useOffice() {
  const { session } = useSession('officer');
  const desk = session?.role === 'officer' ? session.desk : null;
  const live = useLive(desk ? () => api.students() : null, [desk]);
  return { session: session?.role === 'officer' ? session : null, desk, students: live.data, error: live.error, reload: live.reload };
}

export function toReviewCount(students: StudentProfile[] | null, desk: ClearanceDeskKey | null) {
  if (!students || !desk) return undefined;
  return students.filter((s) => ['waiting', 'resubmitted'].includes(deskView(s.clearanceStatus[desk]))).length || undefined;
}

export default function OfficerShell({
  desk,
  name,
  students,
  error,
  onRetry,
  title,
  subtitle,
  actions,
  children,
}: {
  desk: ClearanceDeskKey | null;
  name?: string;
  students: StudentProfile[] | null;
  error?: string | null;
  onRetry?: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <AppShell
      nav={officerNav(toReviewCount(students, desk))}
      roleLabel={desk ? `${DESK_METADATA[desk].name} office` : 'Office'}
      person={name || ' '}
      personSub={desk ? `${DESK_METADATA[desk].name} desk` : undefined}
      title={title}
      subtitle={subtitle}
      actions={actions}
    >
      {error && <ErrorBanner message={error} onRetry={onRetry} />}
      {!students && !error ? <PageSkeleton /> : students ? children : null}
    </AppShell>
  );
}
