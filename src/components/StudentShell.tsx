'use client';

import { useEffect, useState, type ReactNode } from 'react';
import AppShell, { studentNav } from '@/components/AppShell';
import { PageSkeleton, ErrorBanner } from '@/components/ui/states';
import { api, type StudentProfile } from '@/lib/data';
import { useLive, useSession } from '@/lib/hooks';
import { DESK_ORDER, getNotifications, getReadIds } from '@/lib/clearance-ledger';

/** Loads the signed-in student, live. */
export function useStudent() {
  const { session } = useSession('student');
  const id = session?.role === 'student' ? session.studentId : null;
  const live = useLive(id ? () => api.student(id) : null, [id]);
  return { student: live.data, error: live.error, reload: live.reload, sessionReady: !!id };
}

export function useCertificateChecks(code?: string) {
  return useLive(code ? () => api.certificateChecks(code) : null, [code]);
}

export default function StudentShell({
  student,
  error,
  onRetry,
  title,
  subtitle,
  actions,
  children,
}: {
  student: StudentProfile | null;
  error?: string | null;
  onRetry?: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const checks = useCertificateChecks(student?.certificateCode);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!student) return;
    const read = getReadIds();
    setUnread(getNotifications(student, checks.data || []).filter((n) => !read.has(n.id)).length);
  }, [student, checks.data]);

  const holds = student ? DESK_ORDER.filter((d) => student.clearanceStatus[d].status === 'rejected').length : 0;

  return (
    <AppShell
      nav={studentNav({ holds, unread })}
      roleLabel={student?.classOf || 'Student'}
      person={student?.fullName || ' '}
      personSub={student?.indexNumber}
      title={title}
      subtitle={subtitle}
      actions={actions}
    >
      {error && <ErrorBanner message={error} onRetry={onRetry} />}
      {!student && !error ? <PageSkeleton /> : student ? children : null}
    </AppShell>
  );
}
