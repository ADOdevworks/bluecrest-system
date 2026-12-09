'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import OfficerShell, { useOffice } from '@/components/OfficerShell';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_METADATA, deskView, waitingDays, type DeskView } from '@/lib/clearance-ledger';
import { api, type StudentProfile } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { ghs } from '@/lib/format';

type Filter = 'review' | 'resubmitted' | 'hold' | 'cleared' | 'all';
const FILTERS: { key: Filter; label: string; views: DeskView[] }[] = [
  { key: 'review', label: 'To review', views: ['waiting', 'resubmitted'] },
  { key: 'resubmitted', label: 'Resubmitted', views: ['resubmitted'] },
  { key: 'hold', label: 'On hold', views: ['hold'] },
  { key: 'cleared', label: 'Cleared', views: ['cleared'] },
  { key: 'all', label: 'All', views: ['waiting', 'resubmitted', 'hold', 'cleared'] },
];
const PAGE = 10;
const control = 'h-11 rounded-[10px] border border-line-input bg-white px-3 text-[15px] text-ink';

function StatusTag({ v }: { v: DeskView }) {
  if (v === 'waiting') return <Tag tone="waiting">Waiting</Tag>;
  if (v === 'resubmitted') return <Tag tone="resubmitted">Resubmitted</Tag>;
  if (v === 'hold') return <Tag tone="hold">On hold</Tag>;
  return <Tag tone="cleared">Cleared</Tag>;
}

function onRecord(s: StudentProfile, desk: keyof StudentProfile['clearanceStatus']) {
  const r = s.clearanceStatus[desk];
  if (r.status === 'approved' || !r.items?.length) return null;
  const fee = r.items.reduce((n, i) => n + (i.feeGhs || 0), 0);
  return `${r.items.length === 1 ? r.items[0].label : `${r.items.length} items`}${fee ? `, ${ghs(fee)}` : ''}`;
}

export default function OfficeQueue({ initial = 'review' }: { initial?: Filter }) {
  const { session, desk, students, error, reload } = useOffice();
  const { toast, notify } = useToast();
  const [filter, setFilter] = useState<Filter>(initial);
  const [q, setQ] = useState('');
  const [programme, setProgramme] = useState('');
  const [sort, setSort] = useState<'wait' | 'new' | 'name'>('wait');
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [holdOpen, setHoldOpen] = useState(false);
  const [holdReason, setHoldReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPage(0);
    setSelected([]);
  }, [filter, q, programme, sort]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { review: 0, resubmitted: 0, hold: 0, cleared: 0, all: 0 };
    if (!students || !desk) return c;
    students.forEach((s) => {
      const v = deskView(s.clearanceStatus[desk]);
      FILTERS.forEach((f) => f.views.includes(v) && c[f.key]++);
    });
    return c;
  }, [students, desk]);

  const programmes = useMemo(() => Array.from(new Set((students || []).map((s) => s.programme))).sort(), [students]);

  const rows = useMemo(() => {
    if (!students || !desk) return [];
    const views = FILTERS.find((f) => f.key === filter)!.views;
    const needle = q.trim().toLowerCase();
    return students
      .filter((s) => views.includes(deskView(s.clearanceStatus[desk])))
      .filter((s) => !needle || s.fullName.toLowerCase().includes(needle) || s.indexNumber.includes(needle))
      .filter((s) => !programme || s.programme === programme)
      .sort((a, b) => {
        if (sort === 'name') return a.fullName.localeCompare(b.fullName);
        const d = waitingDays(b, desk) - waitingDays(a, desk);
        return sort === 'wait' ? d : -d;
      });
  }, [students, desk, filter, q, programme, sort]);

  const shown = rows.slice(page * PAGE, page * PAGE + PAGE);
  const selectable = (s: StudentProfile) => !!desk && deskView(s.clearanceStatus[desk]) !== 'cleared';
  const pageSelectable = shown.filter(selectable).map((s) => s.id);
  const allOnPage = pageSelectable.length > 0 && pageSelectable.every((id) => selected.includes(id));
  const selectedRows = (students || []).filter((s) => selected.includes(s.id));
  const nothingOnRecord = desk && selectedRows.every((s) => !onRecord(s, desk));

  const clearIds = async (ids: string[]) => {
    if (!desk || !session) return;
    setBusy(true);
    await api.clearMany(ids, desk, session.name);
    setBusy(false);
    setSelected([]);
    notify(ids.length === 1 ? 'Student cleared and notified' : `${ids.length} students cleared and notified`);
    reload();
  };

  const holdIds = async () => {
    if (!desk || !session || !holdReason.trim()) return;
    setBusy(true);
    for (const id of selected) await api.decide(id, desk, 'rejected', holdReason.trim(), session.name);
    setBusy(false);
    notify(`Hold placed on ${selected.length} ${selected.length === 1 ? 'student' : 'students'}`);
    setSelected([]);
    setHoldOpen(false);
    setHoldReason('');
    reload();
  };

  const exportCsv = () => {
    if (!desk) return;
    const head = ['Student ID', 'Name', 'Programme', 'Status', 'Days waiting', 'On record'];
    const lines = rows.map((s) => [s.indexNumber, s.fullName, s.programme, deskView(s.clearanceStatus[desk]), waitingDays(s, desk), onRecord(s, desk) || 'None']);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `${desk}-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const officeName = desk ? DESK_METADATA[desk].name : '';
  const cohort = students?.length ?? 0;

  return (
    <OfficerShell
      desk={desk}
      name={session?.name}
      students={students}
      error={error}
      onRetry={reload}
      title={initial === 'all' ? 'All students' : `${officeName} queue`}
      subtitle={`Class of 2025 clearance, ${cohort.toLocaleString('en-GB')} students`}
      actions={
        <button onClick={exportCsv} className={cx(btn.base, btn.sm, btn.secondary)}>
          <Icon name="download" size={18} />
          Export CSV
        </button>
      }
    >
      {desk && students && (
        <>
          <div className="flex flex-wrap items-center gap-2.5">
            <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  onClick={() => setFilter(f.key)}
                  className={cx('h-9 rounded-[9px] px-3 text-sm font-semibold', filter === f.key ? 'bg-navy text-white' : 'text-ink-muted hover:text-ink')}
                >
                  {f.label} {f.key !== 'all' && <span className="tabular opacity-80">{counts[f.key]}</span>}
                </button>
              ))}
            </div>
            <div className="relative min-w-[220px] flex-[1_1_240px] xl:ml-auto xl:max-w-[360px]">
              <Icon name="search" className="absolute left-3 top-3 text-ink-muted" />
              <input aria-label="Search students" placeholder="Name or student ID" value={q} onChange={(e) => setQ(e.target.value)} className={cx(control, 'w-full pl-10')} />
            </div>
            <select aria-label="Programme" value={programme} onChange={(e) => setProgramme(e.target.value)} className={cx(control, 'w-full sm:w-[220px]')}>
              <option value="">All programmes</option>
              {programmes.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={cx(control, 'w-full sm:w-[200px]')}>
              <option value="wait">Longest waiting first</option>
              <option value="new">Newest first</option>
              <option value="name">Name A to Z</option>
            </select>
          </div>

          <Panel className="overflow-hidden">
            {selected.length > 0 && (
              <div className="flex flex-wrap items-center gap-3 bg-navy px-4 py-2.5 text-white" role="region" aria-label="Bulk actions">
                <strong className="tabular">{selected.length} selected</strong>
                <span className="text-sm text-[#C9D4EC]">
                  {nothingOnRecord ? `${selected.length === 1 ? 'They have' : 'All of them have'} nothing on record with ${officeName}.` : 'Some have items on record. Check before clearing.'}
                </span>
                <div className="ml-auto flex flex-wrap gap-2">
                  <button disabled={busy} onClick={() => clearIds(selected)} className={cx(btn.base, btn.sm, btn.mint)}>
                    <Icon name="check" size={18} />
                    Clear {selected.length} {selected.length === 1 ? 'student' : 'students'}
                  </button>
                  <button onClick={() => setHoldOpen((v) => !v)} className={cx(btn.base, btn.sm, 'border border-navy-muted text-white hover:bg-navy-hover')}>
                    Place hold
                  </button>
                  <button onClick={() => setSelected([])} className={cx(btn.base, btn.sm, 'text-[#C9D4EC] hover:text-white')}>
                    Deselect
                  </button>
                </div>
                {holdOpen && (
                  <div className="flex w-full flex-wrap gap-2 pb-1">
                    <input
                      autoFocus
                      value={holdReason}
                      onChange={(e) => setHoldReason(e.target.value)}
                      placeholder="Reason the students will see, and what they must do"
                      aria-label="Hold reason"
                      className="h-10 min-w-[240px] flex-1 rounded-[10px] border-0 px-3 text-ink"
                    />
                    <button disabled={!holdReason.trim() || busy} onClick={holdIds} className={cx(btn.base, btn.sm, 'h-10 bg-white text-hold-ink')}>
                      Place hold and notify
                    </button>
                  </div>
                )}
              </div>
            )}
            {rows.length === 0 ? (
              filter === 'review' && !q && !programme ? (
                <EmptyState title={`Nobody is waiting on ${officeName}`} body="New students land here when they submit or resubmit.">
                  <button onClick={() => setFilter('hold')} className={cx(btn.base, btn.md, btn.secondary)}>
                    See students on hold ({counts.hold})
                  </button>
                </EmptyState>
              ) : (
                <EmptyState stamp="none" title="No students match" body="Try a different search or filter." />
              )
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] text-left">
                  <thead className="border-b border-line-soft text-[13px] font-semibold text-ink-muted">
                    <tr>
                      <th className="w-11 px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label="Select all on this page"
                          checked={allOnPage}
                          disabled={!pageSelectable.length}
                          onChange={() => setSelected(allOnPage ? selected.filter((id) => !pageSelectable.includes(id)) : Array.from(new Set([...selected, ...pageSelectable])))}
                          className="h-[18px] w-[18px] accent-navy"
                        />
                      </th>
                      <th className="px-3 py-3">Student</th>
                      <th className="px-3 py-3">Programme</th>
                      <th className="px-3 py-3">On record</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3 text-right">Waiting</th>
                      <th className="px-4 py-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((s) => {
                      const v = deskView(s.clearanceStatus[desk]);
                      const d = waitingDays(s, desk);
                      const rec = onRecord(s, desk);
                      const sel = selected.includes(s.id);
                      return (
                        <tr key={s.id} className={cx('border-b border-line-soft last:border-0', sel && 'bg-[#F5F8FF]')}>
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Select ${s.fullName}`}
                              disabled={!selectable(s)}
                              checked={sel}
                              onChange={() => setSelected(sel ? selected.filter((x) => x !== s.id) : [...selected, s.id])}
                              className="h-[18px] w-[18px] accent-navy"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <Link href={`/dashboard/staff/student/${s.id}`} className="font-semibold text-ink hover:text-navy hover:underline">
                              {s.fullName}
                            </Link>
                            <div className="tabular text-[13px] text-ink-muted">{s.indexNumber}</div>
                          </td>
                          <td className="px-3 py-3 text-sm">{s.programme}</td>
                          <td className={cx('px-3 py-3 text-sm', rec ? 'font-semibold text-hold-ink' : 'text-ink-muted')}>{rec || 'None'}</td>
                          <td className="px-3 py-3">
                            <StatusTag v={v} />
                          </td>
                          <td className={cx('tabular whitespace-nowrap px-3 py-3 text-right', v !== 'cleared' && d >= 7 ? 'font-bold text-danger' : v !== 'cleared' && d >= 5 ? 'font-semibold text-hold-ink' : '')}>
                            {v === 'cleared' ? '' : `${d} ${d === 1 ? 'day' : 'days'}`}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1.5">
                              {v === 'waiting' && !rec && (
                                <button onClick={() => clearIds([s.id])} disabled={busy} className={cx(btn.base, btn.sm, btn.success)}>
                                  <Icon name="check" size={16} />
                                  Clear
                                </button>
                              )}
                              <Link href={`/dashboard/staff/student/${s.id}`} className={cx(btn.base, btn.sm, btn.secondary)}>
                                {v === 'cleared' ? 'View' : v === 'waiting' && !rec ? 'Open' : 'Review'}
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {rows.length > PAGE && (
              <div className="flex items-center justify-between border-t border-line-soft px-4 py-3 text-sm text-ink-muted">
                <span className="tabular">
                  Showing {page * PAGE + 1} to {Math.min(rows.length, (page + 1) * PAGE)} of {rows.length}
                </span>
                <div className="flex gap-1.5">
                  <button disabled={page === 0} onClick={() => setPage(page - 1)} className={cx(btn.base, btn.sm, btn.secondary)}>
                    Previous
                  </button>
                  <button disabled={(page + 1) * PAGE >= rows.length} onClick={() => setPage(page + 1)} className={cx(btn.base, btn.sm, btn.secondary)}>
                    Next
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </>
      )}
      <Toast message={toast} />
    </OfficerShell>
  );
}
