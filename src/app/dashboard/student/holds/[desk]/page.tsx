'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import StudentShell, { useStudent } from '@/components/StudentShell';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_EMAIL, DESK_LOCATION, DESK_METADATA, DESK_ORDER, DESK_SHORT, deskView, type ClearanceDeskKey, type SubmissionKind } from '@/lib/clearance-ledger';
import { api } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { day, fileSize, ghs, initials, officerName, relative, when } from '@/lib/format';

const KINDS: { key: SubmissionKind; label: string }[] = [
  { key: 'paid', label: 'I paid the fee' },
  { key: 'returned', label: 'I returned it' },
  { key: 'lost', label: 'It is lost' },
  { key: 'other', label: 'Something else' },
];

const OK_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function HoldDetailPage() {
  const params = useParams<{ desk: string }>();
  const desk = params.desk as ClearanceDeskKey;
  const { student, error, reload } = useStudent();
  const { toast, notify } = useToast();
  const [kind, setKind] = useState<SubmissionKind>('paid');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const valid = DESK_ORDER.includes(desk);
  const r = valid && student ? student.clearanceStatus[desk] : null;
  const meta = valid ? DESK_METADATA[desk] : null;
  const view = r ? deskView(r) : null;

  const pick = (f?: File | null) => {
    setFileError(null);
    if (!f) return;
    if (!OK_TYPES.includes(f.type)) {
      const ext = f.name.split('.').pop()?.toUpperCase();
      setFileError(`We can’t open ${ext || 'this'} files. Save it as JPG, PNG or PDF and try again.`);
      return;
    }
    if (f.size > MAX_BYTES) {
      setFileError(`This file is ${fileSize(f.size)}. The limit is 5 MB.`);
      return;
    }
    setFile(f);
  };

  const send = async () => {
    if (!student || !valid) return;
    if (!file && !message.trim()) {
      setSendError('Add a receipt or write a message so the office knows what you did.');
      return;
    }
    setBusy(true);
    setSendError(null);
    try {
      // The file itself stays on this device for now; the office sees its name and size.
      await api.submitHold(student.id, desk, { kind, fileName: file?.name, fileSize: file?.size, message: message.trim() }, student.fullName);
      setFile(null);
      setMessage('');
      notify(`Sent to ${DESK_SHORT[desk]}`);
      reload();
    } catch (e: any) {
      setSendError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const title = meta ? `${meta.name} hold` : 'Hold';
  const fee = r?.items?.reduce((n, i) => n + (i.feeGhs || 0), 0) || 0;

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title={
        <span className="flex items-center gap-3">
          <Link href="/dashboard/student/holds" aria-label="Back to holds" className={cx(btn.base, btn.sm, btn.ghost)}>
            <Icon name="back" size={18} />
          </Link>
          {title}
        </span>
      }
      subtitle={r?.heldAt ? `Placed by ${officerName(r.clearedBy)} on ${when(r.heldAt)}` : undefined}
      actions={
        view === 'resubmitted' ? <Tag tone="resubmitted">Sent, awaiting office</Tag> : view === 'hold' ? <Tag tone="hold">On hold</Tag> : view === 'cleared' ? <Tag tone="cleared">Cleared</Tag> : null
      }
    >
      {student && (!r || r.status !== 'rejected') && (
        <Panel>
          <EmptyState
            title={r?.status === 'approved' ? `${meta?.name} has cleared you` : 'There is no hold here'}
            body={r?.status === 'approved' ? 'Nothing else is needed from you for this office.' : 'This office has not placed a hold on your clearance.'}
          >
            <Link href="/dashboard/student" className={cx(btn.base, btn.md, btn.secondary)}>
              Back to home
            </Link>
          </EmptyState>
        </Panel>
      )}

      {student && r && meta && r.status === 'rejected' && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <PanelHeader title="Why you are on hold" />
              <div className="flex flex-col gap-4 p-5 sm:p-[22px]">
                <p>{r.remarks}</p>
                {!!r.items?.length && (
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
                            <td className="tabular whitespace-nowrap px-4 py-3 text-sm text-hold-ink">{day(it.due)}</td>
                            <td className="tabular whitespace-nowrap px-4 py-3 text-right font-semibold">{it.feeGhs ? ghs(it.feeGhs) : ''}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title={view === 'resubmitted' ? 'Send something else' : 'Clear it from here'} />
              <div className="flex flex-col gap-[18px] p-5 sm:p-[22px]">
                {view === 'resubmitted' && r.submission && (
                  <div className="flex items-start gap-3 rounded-xl border border-[#C9D6F5] bg-[#F3F6FE] px-4 py-3 text-[15px]">
                    <Icon name="check" className="mt-0.5 text-[#1E46A8]" />
                    <div>
                      <strong className="text-ink">You sent this {relative(r.submission.at).toLowerCase()}.</strong>{' '}
                      {r.submission.fileName ? `${r.submission.fileName}. ` : ''}
                      {officerName(meta.officerName)} will review it. You only need to send again if something changed.
                    </div>
                  </div>
                )}
                <div role="radiogroup" aria-label="How are you clearing it" className="flex flex-wrap gap-1 self-start rounded-xl bg-canvas p-1">
                  {KINDS.map((k) => (
                    <button
                      key={k.key}
                      role="radio"
                      aria-checked={kind === k.key}
                      onClick={() => setKind(k.key)}
                      className={cx('h-10 rounded-[9px] px-3.5 text-[15px] font-semibold', kind === k.key ? 'bg-white text-navy shadow-sm' : 'text-ink-muted hover:text-ink')}
                    >
                      {k.label}
                    </button>
                  ))}
                </div>

                {!file ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      pick(e.dataTransfer.files[0]);
                    }}
                    className={cx(
                      'flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center',
                      fileError ? 'border-[#C93A3A] bg-danger-bg' : dragging ? 'border-navy bg-[#F3F6FE]' : 'border-line-input bg-canvas'
                    )}
                  >
                    <Icon name="upload" size={28} className="text-navy" />
                    <div className="font-semibold text-ink">
                      Drop your {kind === 'paid' ? 'receipt' : kind === 'returned' ? 'return slip' : 'proof'} here, or{' '}
                      <button type="button" onClick={() => input.current?.click()} className="text-navy underline underline-offset-2">
                        choose a file
                      </button>
                    </div>
                    <div className="text-sm text-ink-muted">MoMo screenshot, bank slip or desk receipt. PDF, JPG or PNG up to 5 MB.</div>
                    <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} aria-label="Upload proof" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3">
                    <Icon name="file" size={22} className="text-navy" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-semibold text-ink">{file.name}</div>
                      <div className="text-[13px] text-ink-muted">{fileSize(file.size)}, ready to send</div>
                    </div>
                    <Tag tone="cleared">Ready</Tag>
                    <button onClick={() => setFile(null)} aria-label="Remove file" className={cx(btn.base, btn.sm, btn.ghost)}>
                      <Icon name="x" size={18} />
                    </button>
                  </div>
                )}
                {fileError && <p className="-mt-2 text-sm font-medium text-danger">{fileError}</p>}

                <label className="flex flex-col gap-2 text-[15px] font-semibold text-ink">
                  <span>
                    Message to {meta.name} <span className="font-normal text-ink-muted">Optional</span>
                  </span>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={fee ? `For example: Paid the ${ghs(fee)} fee by MoMo, reference 7731 0042.` : 'Tell the office what you did.'}
                    className="rounded-[10px] border border-line-input px-3.5 py-3 font-normal text-ink"
                  />
                </label>
                {sendError && (
                  <p role="alert" className="text-sm font-medium text-danger">
                    {sendError}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <button onClick={send} disabled={busy} className={cx(btn.base, btn.md, btn.primary)}>
                    {busy ? 'Sending…' : `Send to ${DESK_SHORT[desk]}`}
                  </button>
                  <span className="text-sm text-ink-muted">{officerName(meta.officerName)} usually replies within a day.</span>
                </div>
              </div>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <PanelHeader title="Conversation" />
              <ol className="flex flex-col gap-4 p-5 sm:p-[22px]">
                {(r.messages || []).length === 0 && <li className="text-sm text-ink-muted">No messages yet.</li>}
                {(r.messages || []).map((m, i) => {
                  const mine = m.from === 'student';
                  return (
                    <li key={i} className={cx('flex gap-2.5', mine && 'flex-row-reverse')}>
                      <div className={cx('flex h-8 w-8 flex-none items-center justify-center rounded-full text-xs font-bold', mine ? 'bg-[#DCE4F5] text-navy' : 'bg-navy text-white')} aria-hidden="true">
                        {initials(mine ? student.fullName : m.name)}
                      </div>
                      <div className={cx('max-w-[85%] px-3.5 py-2.5', mine ? 'rounded-[14px_4px_14px_14px] bg-[#EEF2FA]' : 'rounded-[4px_14px_14px_14px] bg-canvas')}>
                        <div className="text-[13px] text-ink-muted">
                          {mine ? 'You' : m.name}, {relative(m.at)}
                        </div>
                        <div className="text-[15px]">{m.text}</div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Panel>
            <Panel className="flex flex-col gap-2.5 p-5 text-[15px]">
              <h3 className="font-semibold text-ink">{meta.name} desk</h3>
              <div className="flex items-center gap-2.5">
                <Icon name="pin" size={18} className="text-ink-muted" />
                {DESK_LOCATION[desk]}
              </div>
              <div className="flex items-center gap-2.5">
                <Icon name="clock" size={18} className="text-ink-muted" />
                Mon to Fri, 8:00 to 17:00
              </div>
              <a href={`mailto:${DESK_EMAIL[desk]}`} className="flex items-center gap-2.5 font-medium text-navy">
                <Icon name="mail" size={18} className="text-ink-muted" />
                {DESK_EMAIL[desk]}
              </a>
            </Panel>
          </div>
        </div>
      )}
      <Toast message={toast} />
    </StudentShell>
  );
}
