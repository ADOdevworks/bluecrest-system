'use client';

import Link from 'next/link';
import StudentShell, { useStudent } from '@/components/StudentShell';
import { Icon } from '@/components/ui/Icon';
import { Stamp } from '@/components/ui/Stamp';
import { EmptyState } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_METADATA, DESK_ORDER, deskView } from '@/lib/clearance-ledger';
import { relative } from '@/lib/format';

export default function HoldsPage() {
  const { student, error, reload } = useStudent();
  const holds = student ? DESK_ORDER.filter((d) => student.clearanceStatus[d].status === 'rejected') : [];

  return (
    <StudentShell student={student} error={error} onRetry={reload} title="Holds" subtitle="Offices that need something from you before they can clear you">
      {student && (
        <Panel>
          {holds.length === 0 ? (
            <EmptyState title="No holds on your clearance" body="If an office needs something from you, it will show here and you will get an SMS.">
              <Link href="/dashboard/student" className={cx(btn.base, btn.md, btn.secondary)}>
                Back to home
              </Link>
            </EmptyState>
          ) : (
            <>
              <PanelHeader title={holds.length === 1 ? '1 hold to resolve' : `${holds.length} holds to resolve`} />
              <ul className="divide-y divide-line-soft">
                {holds.map((d, i) => {
                  const r = student.clearanceStatus[d];
                  const sent = deskView(r) === 'resubmitted';
                  return (
                    <li key={d}>
                      <Link href={`/dashboard/student/holds/${d}`} className="flex items-center gap-4 px-5 py-4 hover:bg-canvas sm:px-[22px]">
                        <Stamp state="hold" index={i} size={48} />
                        <div className="min-w-0 flex-1">
                          <div className="font-semibold text-ink">{DESK_METADATA[d].name}</div>
                          <div className="text-sm text-hold-ink">{r.remarks}</div>
                          <div className="pt-1 text-[13px] text-ink-muted">Placed {relative(r.heldAt)}</div>
                        </div>
                        {sent ? <Tag tone="resubmitted">Sent, awaiting office</Tag> : <Tag tone="hold">Needs you</Tag>}
                        <Icon name="chev" className="text-ink-muted" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Panel>
      )}
    </StudentShell>
  );
}
