'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import StudentShell, { useCertificateChecks, useStudent } from '@/components/StudentShell';
import { Icon, type IconName } from '@/components/ui/Icon';
import { EmptyState } from '@/components/ui/states';
import { Panel, PanelHeader, btn, cx } from '@/components/ui/primitives';
import { getNotifications, getReadIds, markRead, type NoteKind } from '@/lib/clearance-ledger';
import { relative } from '@/lib/format';

const FILTERS: { key: 'all' | 'clearance' | 'holds' | 'checks'; label: string; kinds: NoteKind[] }[] = [
  { key: 'all', label: 'All', kinds: ['cleared', 'hold', 'reply', 'check'] },
  { key: 'clearance', label: 'Clearance', kinds: ['cleared'] },
  { key: 'holds', label: 'Holds', kinds: ['hold', 'reply'] },
  { key: 'checks', label: 'Certificate checks', kinds: ['check'] },
];

const LOOK: Record<NoteKind, { icon: IconName; cls: string }> = {
  cleared: { icon: 'check', cls: 'bg-cleared-bg text-cleared-ink' },
  hold: { icon: 'hold', cls: 'bg-hold-bg text-hold-ink' },
  reply: { icon: 'mail', cls: 'bg-hold-bg text-hold-ink' },
  check: { icon: 'eye', cls: 'bg-waiting-bg text-navy' },
};

const PREFS_KEY = 'bcuc_exitflow_note_prefs_v8';
const PREF_ROWS = [
  { key: 'cleared', label: 'An office clears you' },
  { key: 'hold', label: 'An office places a hold or replies' },
  { key: 'jobs', label: 'New job matches' },
  { key: 'check', label: 'An employer checks your certificate' },
];
type Prefs = Record<string, { email: boolean; sms: boolean }>;
const DEFAULT_PREFS: Prefs = {
  cleared: { email: true, sms: false },
  hold: { email: true, sms: true },
  jobs: { email: true, sms: false },
  check: { email: false, sms: false },
};

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={cx('relative h-6 w-[42px] flex-none rounded-full transition-colors', on ? 'bg-cleared' : 'bg-[#C9D0DC]')}
    >
      <span className={cx('absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-all', on ? 'left-[21px]' : 'left-[3px]')} />
    </button>
  );
}

export default function NotificationsPage() {
  const { student, error, reload } = useStudent();
  const checks = useCertificateChecks(student?.certificateCode);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('all');
  const [read, setRead] = useState<Set<string>>(new Set());
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    setRead(getReadIds());
    try {
      setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') });
    } catch {}
  }, []);

  const notes = useMemo(() => (student ? getNotifications(student, checks.data || []) : []), [student, checks.data]);
  const kinds = FILTERS.find((f) => f.key === filter)!.kinds;
  const shown = notes.filter((n) => kinds.includes(n.kind));
  const unread = notes.filter((n) => !read.has(n.id)).length;
  const today = new Date().toDateString();
  const groups = [
    { label: 'Today', items: shown.filter((n) => new Date(n.at).toDateString() === today) },
    { label: 'Earlier', items: shown.filter((n) => new Date(n.at).toDateString() !== today) },
  ].filter((g) => g.items.length);

  const markAll = () => {
    markRead(notes.map((n) => n.id));
    setRead(getReadIds());
  };

  const toggle = (key: string, ch: 'email' | 'sms') => {
    const next = { ...prefs, [key]: { ...prefs[key], [ch]: !prefs[key][ch] } };
    setPrefs(next);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  };

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title="Notifications"
      actions={
        <button onClick={markAll} disabled={!unread} className={cx(btn.base, btn.sm, btn.ghost)}>
          Mark all as read
        </button>
      }
    >
      {student && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
          <Panel className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-4 py-3 sm:px-[22px]">
              <div role="tablist" aria-label="Filter notifications" className="flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={filter === f.key}
                    onClick={() => setFilter(f.key)}
                    className={cx('h-9 rounded-[9px] px-3 text-sm font-semibold', filter === f.key ? 'bg-white text-navy shadow-sm' : 'text-ink-muted hover:text-ink')}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <span className="text-sm text-ink-muted">{unread ? `${unread} unread` : 'All read'}</span>
            </div>
            {groups.length === 0 && <EmptyState stamp="none" title="Nothing here yet" body="Updates from the offices will appear here." />}
            {groups.map((g) => (
              <div key={g.label}>
                <div className="px-[22px] pb-1.5 pt-4 text-[13px] font-semibold text-ink-muted">{g.label}</div>
                <ul>
                  {g.items.map((n) => {
                    const isUnread = !read.has(n.id);
                    return (
                      <li key={n.id}>
                        <Link
                          href={n.href}
                          onClick={() => markRead([n.id])}
                          className={cx('flex items-start gap-3 border-t border-line-soft px-4 py-3.5 hover:bg-canvas sm:px-[22px]', isUnread && 'bg-[#FAFBFF]')}
                        >
                          <span className={cx('flex h-[38px] w-[38px] flex-none items-center justify-center rounded-[10px]', LOOK[n.kind].cls)}>
                            <Icon name={LOOK[n.kind].icon} size={18} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className={cx('text-ink', isUnread ? 'font-semibold' : 'font-medium')}>{n.title}</div>
                            <div className="text-sm text-ink-muted">{n.body}</div>
                          </div>
                          <div className="flex flex-col items-end gap-1.5">
                            <span className="tabular whitespace-nowrap text-[13px] text-ink-muted">{relative(n.at)}</span>
                            {isUnread && <span className="h-2 w-2 rounded-full bg-focus" aria-label="Unread" />}
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </Panel>

          <Panel>
            <PanelHeader title="How we reach you" />
            <div className="px-[22px]">
              <div className="flex justify-end gap-[22px] pb-1.5 pt-3 text-sm font-semibold text-ink-muted">
                <span className="w-[42px] text-center">Email</span>
                <span className="w-[42px] text-center">SMS</span>
              </div>
              {PREF_ROWS.map((row) => (
                <div key={row.key} className="flex items-center gap-[22px] border-t border-line-soft py-3">
                  <span className="flex-1 text-[15px]">{row.label}</span>
                  <Switch on={prefs[row.key].email} onChange={() => toggle(row.key, 'email')} label={`Email when ${row.label.toLowerCase()}`} />
                  <Switch on={prefs[row.key].sms} onChange={() => toggle(row.key, 'sms')} label={`SMS when ${row.label.toLowerCase()}`} />
                </div>
              ))}
            </div>
            <div className="border-t border-line-soft px-[22px] py-4 text-sm text-ink-muted">
              {student.phone ? `SMS goes to ${student.phone.replace(/(\d{3}) (\d{3}) (\d+)/, '$1 *** $3')}.` : 'Add a phone number at Student Affairs to get SMS.'}
            </div>
          </Panel>
        </div>
      )}
    </StudentShell>
  );
}
