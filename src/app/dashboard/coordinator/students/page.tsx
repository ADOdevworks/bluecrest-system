'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import CoordinatorShell, { useCoordinator } from '@/components/CoordinatorShell';
import { Icon } from '@/components/ui/Icon';
import { Stamp, officerInitials, stampDate, stampStateOf } from '@/components/ui/Stamp';
import { EmptyState } from '@/components/ui/states';
import { Panel, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_ORDER, DESK_SHORT, calculateClearanceProgress, type StudentProfile } from '@/lib/clearance-ledger';

type Filter = 'all' | 'hold' | 'progress' | 'cleared';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'hold', label: 'Has a hold' },
  { key: 'progress', label: 'In progress' },
  { key: 'cleared', label: 'Fully cleared' },
];
const PAGE = 15;
const control = 'h-11 rounded-[10px] border border-line-input bg-white px-3 text-[15px] text-ink';

function classify(s: StudentProfile): Filter {
  const p = calculateClearanceProgress(s);
  return p.isFullyCleared ? 'cleared' : p.holdCount ? 'hold' : 'progress';
}

export default function CoordinatorStudentsPage() {
  return (
    <Suspense>
      <CoordinatorStudents />
    </Suspense>
  );
}

function CoordinatorStudents() {
  const { session, students, error, reload } = useCoordinator();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>((params.get('status') as Filter) || 'all');
  const [q, setQ] = useState('');
  const [programme, setProgramme] = useState('');
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [filter, q, programme]);

  const programmes = useMemo(() => Array.from(new Set((students || []).map((s) => s.programme))).sort(), [students]);
  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: 0, hold: 0, progress: 0, cleared: 0 };
    (students || []).forEach((s) => {
      c.all++;
      c[classify(s)]++;
    });
    return c;
  }, [students]);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (students || [])
      .filter((s) => filter === 'all' || classify(s) === filter)
      .filter((s) => !needle || s.fullName.toLowerCase().includes(needle) || s.indexNumber.includes(needle))
      .filter((s) => !programme || s.programme === programme)
      .sort((a, b) => a.fullName.localeCompare(b.fullName));
  }, [students, filter, q, programme]);
  const shown = rows.slice(page * PAGE, (page + 1) * PAGE);

  const exportCsv = () => {
    const head = ['Student ID', 'Name', 'Programme', 'Email', ...DESK_ORDER.map((d) => DESK_SHORT[d]), 'Certificate'];
    const lines = rows.map((s) => [
      s.indexNumber,
      s.fullName,
      s.programme,
      s.institutionalEmail,
      ...DESK_ORDER.map((d) => ({ approved: 'Cleared', rejected: 'Hold', pending: 'Waiting' })[s.clearanceStatus[d].status]),
      s.certificateCode || '',
    ]);
    const csv = [head, ...lines].map((l) => l.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = `students-${filter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <CoordinatorShell
      name={session?.name}
      ready={!!students}
      error={error}
      onRetry={reload}
      title="Students"
      subtitle={`${counts.all.toLocaleString('en-GB')} in this cohort`}
      actions={
        <button onClick={exportCsv} className={cx(btn.base, btn.sm, btn.secondary)}>
          <Icon name="download" size={18} />
          Export CSV
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <div role="tablist" aria-label="Filter students" className="flex flex-wrap gap-1 rounded-xl border border-line bg-white p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={cx('h-9 rounded-[9px] px-3 text-sm font-semibold', filter === f.key ? 'bg-navy text-white' : 'text-ink-muted hover:text-ink')}
            >
              {f.label} <span className="tabular opacity-80">{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <div className="relative min-w-[220px] flex-[1_1_240px] xl:ml-auto xl:max-w-[360px]">
          <Icon name="search" className="absolute left-3 top-3 text-ink-muted" />
          <input aria-label="Search students" placeholder="Name or student ID" value={q} onChange={(e) => setQ(e.target.value)} className={cx(control, 'w-full pl-10')} />
        </div>
        <select aria-label="Programme" value={programme} onChange={(e) => setProgramme(e.target.value)} className={cx(control, 'w-full sm:w-[240px]')}>
          <option value="">All programmes</option>
          {programmes.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>

      <Panel className="overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState stamp="none" title="No students match" body="Try a different search or filter." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="border-b border-line-soft text-[13px] font-semibold text-ink-muted">
                <tr>
                  <th className="px-[22px] py-3">Student</th>
                  <th className="px-3 py-3">Programme</th>
                  {DESK_ORDER.map((d) => (
                    <th key={d} className="px-1 py-3 text-center">
                      {DESK_SHORT[d]}
                    </th>
                  ))}
                  <th className="px-[22px] py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => {
                  const c = classify(s);
                  return (
                    <tr key={s.id} className="border-b border-line-soft last:border-0">
                      <td className="px-[22px] py-3">
                        <div className="font-semibold text-ink">{s.fullName}</div>
                        <div className="tabular text-[13px] text-ink-muted">{s.indexNumber}</div>
                      </td>
                      <td className="px-3 py-3 text-sm">{s.programme}</td>
                      {DESK_ORDER.map((d, i) => {
                        const r = s.clearanceStatus[d];
                        return (
                          <td key={d} className="px-1 py-2">
                            <div className="flex justify-center">
                              <Stamp state={stampStateOf(r)} initials={officerInitials(r.clearedBy)} date={stampDate(r.clearedAt)} index={i} size={34} label={`${DESK_SHORT[d]}: ${r.status === 'approved' ? 'cleared' : r.status === 'rejected' ? 'on hold' : 'waiting'}`} />
                            </div>
                          </td>
                        );
                      })}
                      <td className="px-[22px] py-3">
                        {c === 'cleared' ? <Tag tone="cleared">Fully cleared</Tag> : c === 'hold' ? <Tag tone="hold">Has a hold</Tag> : <Tag tone="waiting">In progress</Tag>}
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
    </CoordinatorShell>
  );
}
