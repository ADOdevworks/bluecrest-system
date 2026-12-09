'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import OfficerShell, { useOffice } from '@/components/OfficerShell';
import { Icon } from '@/components/ui/Icon';
import { Stamp, officerInitials, stampDate, stampStateOf } from '@/components/ui/Stamp';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_METADATA, DESK_ORDER, DESK_SHORT, deskView, waitingDays } from '@/lib/clearance-ledger';
import { api } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { day, fileSize, ghs, initials, officerName, relative, when } from '@/lib/format';

const KIND_LABEL = { paid: 'Says they paid the fee', returned: 'Says they returned it', lost: 'Says it is lost', other: 'Something else' };

export default function OfficerStudentPage() {
  const { id } = useParams<{ id: string }>();
  const { session, desk, students, error, reload } = useOffice();
  const { toast, notify } = useToast();
  const [decision, setDecision] = useState<'approved' | 'rejected'>('approved');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const s = students?.find((x) => x.id === id || x.indexNumber === id) || null;
  const r = s && desk ? s.clearanceStatus[desk] : null;
  const view = r ? deskView(r) : null;

  useEffect(() => {
    if (view === 'hold') setDecision('rejected');
  }, [view]);

  const submit = async () => {
    if (!s || !desk || !session) return;
    if (decision === 'rejected' && !note.trim()) {
      setFormError('Tell the student why, and what they must do to clear it.');
      return;
    }
    setBusy(true);
    setFormError(null);
    try {
      await api.decide(s.id, desk, decision, note.trim(), session.name);
      notify(decision === 'approved' ? `${s.fullName} cleared and notified` : 'Hold sent to the student');
      setNote('');
      reload();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const fee = r?.items?.reduce((n, i) => n + (i.feeGhs || 0), 0) || 0;
  const officeName = desk ? DESK_METADATA[desk].name : '';
  const queue = (students || []).filter((x) => desk && x.id !== s?.id && ['waiting', 'resubmitted'].includes(deskView(x.clearanceStatus[desk])));
  const next = queue.sort((a, b) => waitingDays(b, desk!) - waitingDays(a, desk!))[0];

  return (
    <OfficerShell
      desk={desk}
      name={session?.name}
      students={students}
      error={error}
      onRetry={reload}
      title={
        <span className="flex items-center gap-3">
          <Link href="/dashboard/staff" aria-label="Back to queue" className={cx(btn.base, btn.sm, btn.ghost)}>
            <Icon name="back" size={18} />
          </Link>
          {s?.fullName || 'Student'}
        </span>
      }
      subtitle={s ? `${s.indexNumber}, ${s.programme}, ${s.classOf}` : undefined}
      actions={
        view === 'cleared' ? (
          <Tag tone="cleared">Cleared by {DESK_SHORT[desk!]}</Tag>
        ) : view === 'resubmitted' ? (
          <Tag tone="resubmitted">Resubmitted</Tag>
        ) : view === 'hold' ? (
          <Tag tone="hold">On hold</Tag>
        ) : view ? (
          <Tag tone="waiting">Waiting {s && desk ? waitingDays(s, desk) : 0} days</Tag>
        ) : null
      }
    >
      {students && !s && (
        <Panel>
          <EmptyState stamp="none" title="Student not found" body="They may have been removed from this cohort.">
            <Link href="/dashboard/staff" className={cx(btn.base, btn.md, btn.secondary)}>
              Back to queue
            </Link>
          </EmptyState>
        </Panel>
      )}

      {s && r && desk && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(320px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            {r.submission && view === 'resubmitted' && (
              <Panel>
                <PanelHeader title="What they sent">
                  <span className="text-sm text-ink-muted">{relative(r.submission.at)}</span>
                </PanelHeader>
                <div className="flex flex-col gap-3 p-5 sm:p-[22px]">
                  <div className="font-semibold text-ink">{KIND_LABEL[r.submission.kind]}</div>
                  {r.submission.fileName && (
                    <div className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3">
                      <Icon name="file" size={22} className="text-navy" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-ink">{r.submission.fileName}</div>
                        <div className="text-[13px] text-ink-muted">{fileSize(r.submission.fileSize)}. The file preview arrives once uploads are stored.</div>
                      </div>
                    </div>
                  )}
                  {r.submission.message && <blockquote className="rounded-xl bg-canvas px-4 py-3 text-[15px]">“{r.submission.message}”</blockquote>}
                </div>
              </Panel>
            )}

            <Panel>
              <PanelHeader title={`On record with ${officeName}`} />
              <div className="p-5 sm:p-[22px]">
                {!r.items?.length ? (
                  <p className="text-ink-muted">Nothing on record. {view === 'waiting' ? 'You can clear them.' : ''}</p>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-line-soft">
                    <table className="w-full min-w-[480px] text-left text-[15px]">
                      <thead className="bg-canvas text-[13px] font-semibold text-ink-muted">
                        <tr>
                          <th className="px-4 py-2.5">Item</th>
                          <th className="px-4 py-2.5">Reference</th>
                          <th className="px-4 py-2.5">Due</th>
                          <th className="px-4 py-2.5 text-right">Fee</th>
                        </tr>
                      </thead>
                      <tbody>
                        {r.items.map((it) => (
                          <tr key={it.label} className="border-t border-line-soft">
                            <td className="px-4 py-3">
                              <div className="font-semibold text-ink">{it.label}</div>
                              {it.detail && <div className="text-sm text-ink-muted">{it.detail}</div>}
                            </td>
                            <td className="tabular px-4 py-3 text-sm">{it.ref || ''}</td>
                            <td className="tabular whitespace-nowrap px-4 py-3 text-sm">{day(it.due)}</td>
                            <td className="tabular whitespace-nowrap px-4 py-3 text-right font-semibold">{it.feeGhs ? ghs(it.feeGhs) : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                      {fee > 0 && (
                        <tfoot>
                          <tr className="border-t border-line-soft">
                            <td colSpan={3} className="px-4 py-3 text-right text-sm font-semibold text-ink-muted">
                              Total
                            </td>
                            <td className="tabular px-4 py-3 text-right font-bold text-ink">{ghs(fee)}</td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="History" />
              <ol className="flex flex-col gap-4 p-5 sm:p-[22px]">
                {(r.messages || []).length === 0 && !r.clearedAt && <li className="text-sm text-ink-muted">No activity yet.</li>}
                {(r.messages || []).map((m, i) => {
                  const fromStudent = m.from === 'student';
                  return (
                    <li key={i} className="flex gap-3">
                      <div className={cx('flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-bold', fromStudent ? 'bg-[#DCE4F5] text-navy' : 'bg-navy text-white')} aria-hidden="true">
                        {initials(fromStudent ? s.fullName : m.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] text-ink-muted">
                          {fromStudent ? s.fullName : m.name}, {relative(m.at)}
                        </div>
                        <div className="text-[15px]">{m.text}</div>
                      </div>
                    </li>
                  );
                })}
                {r.status === 'approved' && r.clearedAt && (
                  <li className="flex items-center gap-3 text-[15px]">
                    <Icon name="check" className="text-cleared" />
                    Cleared by {officerName(r.clearedBy)} on {when(r.clearedAt)}
                  </li>
                )}
              </ol>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <PanelHeader title="Your decision" />
              {view === 'cleared' ? (
                <div className="flex flex-col gap-3 p-5">
                  <p>
                    You cleared {s.fullName.split(' ')[0]} on {when(r.clearedAt)}.
                  </p>
                  <button
                    onClick={() => {
                      setDecision('rejected');
                      setNote('');
                      api.decide(s.id, desk, 'rejected', 'Clearance reopened by the office. We will contact you.', session!.name).then(reload);
                    }}
                    className={cx(btn.base, btn.md, btn.ghost, 'self-start')}
                  >
                    Reopen and place a hold
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4 p-5">
                  <div role="radiogroup" aria-label="Decision" className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['approved', 'Clear', 'check'],
                        ['rejected', view === 'hold' || view === 'resubmitted' ? 'Keep hold' : 'Place hold', 'hold'],
                      ] as const
                    ).map(([k, label, icon]) => (
                      <button
                        key={k}
                        role="radio"
                        aria-checked={decision === k}
                        onClick={() => setDecision(k)}
                        className={cx(
                          'flex h-12 items-center justify-center gap-2 rounded-xl border-2 font-semibold',
                          decision === k ? (k === 'approved' ? 'border-cleared bg-cleared-bg text-cleared-ink' : 'border-hold bg-hold-bg text-hold-ink') : 'border-line text-ink-muted'
                        )}
                      >
                        <Icon name={icon} size={18} />
                        {label}
                      </button>
                    ))}
                  </div>
                  <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
                    <span>
                      Note to the student <span className="font-normal text-ink-muted">{decision === 'approved' ? 'Optional' : 'Required'}</span>
                    </span>
                    <textarea
                      rows={4}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={decision === 'approved' ? 'For example: Receipt confirmed. Thank you.' : 'What is wrong, and exactly what they must do to clear it.'}
                      className="rounded-[10px] border border-line-input px-3.5 py-3 font-normal text-ink"
                    />
                  </label>
                  {formError && (
                    <p role="alert" className="text-sm font-medium text-danger">
                      {formError}
                    </p>
                  )}
                  <button onClick={submit} disabled={busy} className={cx(btn.base, btn.md, decision === 'approved' ? btn.success : btn.warn)}>
                    {busy ? 'Saving…' : decision === 'approved' ? `Clear ${s.fullName.split(' ')[0]}` : view === 'waiting' ? 'Place hold and notify' : 'Keep hold and reply'}
                  </button>
                  <p className="text-[13px] text-ink-muted">The student gets an email and SMS straight away. Your name is stamped on the record.</p>
                </div>
              )}
              {next && (
                <Link href={`/dashboard/staff/student/${next.id}`} className="flex items-center justify-between gap-3 border-t border-line-soft px-5 py-3.5 text-sm font-semibold text-navy hover:bg-canvas">
                  <span className="truncate">Next: {next.fullName}</span>
                  <Icon name="chev" size={18} />
                </Link>
              )}
            </Panel>

            <Panel>
              <PanelHeader title="Other offices" />
              <ul className="px-5 pb-2">
                {DESK_ORDER.map((k, i) => {
                  const o = s.clearanceStatus[k];
                  return (
                    <li key={k} className={cx('flex items-center gap-3 border-b border-line-soft py-2.5 last:border-0', k === desk && 'font-semibold')}>
                      <Stamp state={stampStateOf(o)} initials={officerInitials(o.clearedBy)} date={stampDate(o.clearedAt)} index={i} size={36} />
                      <span className="flex-1 text-[15px] text-ink">
                        {DESK_METADATA[k].name}
                        {k === desk && <span className="font-normal text-ink-muted"> (you)</span>}
                      </span>
                      <span className="text-sm text-ink-muted">{o.status === 'approved' ? 'Cleared' : o.status === 'rejected' ? 'On hold' : 'Waiting'}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel className="flex flex-col gap-2 p-5 text-[15px]">
              <h3 className="font-semibold text-ink">Contact</h3>
              <a href={`mailto:${s.institutionalEmail}`} className="flex items-center gap-2.5 text-navy">
                <Icon name="mail" size={18} className="text-ink-muted" />
                <span className="truncate">{s.institutionalEmail}</span>
              </a>
              {s.phone && (
                <span className="flex items-center gap-2.5">
                  <Icon name="user" size={18} className="text-ink-muted" />
                  {s.phone}
                </span>
              )}
            </Panel>
          </div>
        </div>
      )}
      <Toast message={toast} />
    </OfficerShell>
  );
}
