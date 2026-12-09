'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import CoordinatorShell, { useCoordinator } from '@/components/CoordinatorShell';
import { Icon } from '@/components/ui/Icon';
import { Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_METADATA, DESK_ORDER, type ClearanceDeskKey } from '@/lib/clearance-ledger';
import { api, type StaffMember } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { fileSize } from '@/lib/format';

/** Programmes the Registry recognises. Placeholder list until BlueCrest confirms it. */
const PROGRAMMES = [
  'BSc Information Technology',
  'BSc Computer Science',
  'BBA Accounting',
  'BBA Marketing',
  'BA Communication Studies',
  'Diploma in Fashion Design',
  'Diploma in Information Technology',
];

const field = 'h-11 w-full rounded-[10px] border border-line-input bg-white px-3.5 font-normal text-ink';

interface Row {
  line: number;
  fullName: string;
  indexNumber: string;
  programme: string;
  email: string;
  problem?: string;
}

function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cur);
      if (row.some((c) => c.trim())) out.push(row);
      row = [];
      cur = '';
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim())) out.push(row);
  return out;
}

function check(r: Row, known: Set<string>, seen: Set<string>): string | undefined {
  if (!r.fullName) return 'Name missing';
  const digits = r.indexNumber.replace(/\D/g, '');
  if (!/^\d{12}$/.test(r.indexNumber)) return digits.length ? `ID has ${digits.length} digits, needs 12` : 'Student ID missing';
  if (known.has(r.indexNumber)) return 'Already in this cohort';
  if (seen.has(r.indexNumber)) return 'Same ID appears twice in the file';
  if (!PROGRAMMES.some((p) => p.toLowerCase() === r.programme.toLowerCase())) return r.programme ? `Programme “${r.programme}” not recognised` : 'Programme missing';
  if (!r.email) return 'Email missing';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) return 'Email is not valid';
  return undefined;
}

export default function CoordinatorSetup() {
  const { session, students, error, reload } = useCoordinator();
  const { toast, notify } = useToast();
  const [file, setFile] = useState<{ name: string; size: number; at: string } | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fixing, setFixing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [invite, setInvite] = useState({ email: '', name: '', desk: 'library' as ClearanceDeskKey });
  const [inviteError, setInviteError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const classOf = 'Class of 2026';

  const loadStaff = () => api.staff().then(setStaff).catch(() => {});
  useEffect(() => {
    if (session) loadStaff();
  }, [session]);

  const known = useMemo(() => new Set((students || []).map((s) => s.indexNumber)), [students]);
  const validated = useMemo(() => {
    const seen = new Set<string>();
    return rows.map((r) => {
      const problem = check(r, known, seen);
      if (!problem) seen.add(r.indexNumber);
      return { ...r, problem };
    });
  }, [rows, known]);
  const ready = validated.filter((r) => !r.problem);
  const bad = validated.filter((r) => r.problem);

  const read = async (f?: File) => {
    setFileError(null);
    if (!f) return;
    if (!/\.csv$/i.test(f.name)) return setFileError('Upload a .csv file. In Excel, use File, Save As, CSV.');
    const table = parseCsv(await f.text());
    const head = (table[0] || []).map((h) => h.trim().toLowerCase());
    const col = (...names: string[]) => head.findIndex((h) => names.some((n) => h.includes(n)));
    const iName = col('name');
    const iId = col('id', 'index');
    const iProg = col('programme', 'program', 'course');
    const iMail = col('email', 'e-mail');
    if ([iName, iId, iProg, iMail].some((i) => i < 0)) return setFileError('The first row must name these columns: Name, Student ID, Programme, Email. Use the template.');
    setRows(
      table.slice(1).map((c, i) => ({
        line: i + 2,
        fullName: (c[iName] || '').trim(),
        indexNumber: (c[iId] || '').trim(),
        programme: (c[iProg] || '').trim(),
        email: (c[iMail] || '').trim().toLowerCase(),
      }))
    );
    setFile({ name: f.name, size: f.size, at: new Date().toISOString() });
  };

  const template = () => {
    const csv = 'Name,Student ID,Programme,Email\nAma Owusu,300723010001,BSc Information Technology,ama.owusu@bluecrest.edu.gh\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'exitflow-cohort-template.csv';
    a.click();
  };

  const doImport = async () => {
    setBusy(true);
    try {
      await api.importStudents(ready.map((r) => ({ fullName: r.fullName, indexNumber: r.indexNumber, programme: PROGRAMMES.find((p) => p.toLowerCase() === r.programme.toLowerCase())!, email: r.email, classOf })));
      notify(`${ready.length} students imported. Each office now has them in its queue.`);
      setRows(bad);
      reload();
    } catch (e: any) {
      setFileError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const sendInvite = async () => {
    setInviteError(null);
    if (!/^[^\s@]+@bluecrest\.edu\.gh$/i.test(invite.email.trim())) return setInviteError('Use a @bluecrest.edu.gh staff email.');
    if (!invite.name.trim()) return setInviteError('Add their name.');
    try {
      await api.inviteOfficer(invite.email, invite.name, invite.desk);
      notify(`${invite.name.trim()} can now activate with ${invite.email.trim()}`);
      setInvite({ ...invite, email: '', name: '' });
      loadStaff();
    } catch (e: any) {
      setInviteError(e.message);
    }
  };

  const officers = (d: ClearanceDeskKey) => staff.filter((s) => s.role === 'officer' && s.desk === d);

  return (
    <CoordinatorShell name={session?.name} ready={!!students} error={error} onRetry={reload} title="Cohort and offices" subtitle="Set up a graduating class before clearance opens">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
        <Panel>
          <PanelHeader title={`Import ${classOf}`}>
            <button onClick={template} className="text-sm font-semibold text-navy">
              Download CSV template
            </button>
          </PanelHeader>
          <div className="flex flex-col gap-4 p-5 sm:p-[22px]">
            {!file ? (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  read(e.dataTransfer.files[0]);
                }}
                className={cx('flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center', fileError ? 'border-[#C93A3A] bg-danger-bg' : 'border-line-input bg-canvas')}
              >
                <Icon name="upload" size={28} className="text-navy" />
                <div className="font-semibold text-ink">
                  Drop the final-year list here, or{' '}
                  <button onClick={() => input.current?.click()} className="text-navy underline underline-offset-2">
                    choose a file
                  </button>
                </div>
                <div className="text-sm text-ink-muted">CSV with Name, Student ID, Programme and Email columns.</div>
              </div>
            ) : (
              <div className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3">
                <Icon name="file" size={22} className="text-navy" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-ink">{file.name}</div>
                  <div className="tabular text-[13px] text-ink-muted">
                    {rows.length.toLocaleString('en-GB')} rows left, {fileSize(file.size)}
                  </div>
                </div>
                <button onClick={() => input.current?.click()} className={cx(btn.base, btn.sm, btn.ghost)}>
                  Replace file
                </button>
              </div>
            )}
            <input ref={input} type="file" accept=".csv,text/csv" className="sr-only" aria-label="Upload cohort CSV" onChange={(e) => read(e.target.files?.[0])} />
            {fileError && (
              <p role="alert" className="text-sm font-medium text-danger">
                {fileError}
              </p>
            )}

            {file && (
              <>
                <div className="flex flex-wrap gap-2.5">
                  <Tag tone="cleared">{ready.length.toLocaleString('en-GB')} ready</Tag>
                  {bad.length > 0 && <Tag tone="danger">{bad.length} need fixing</Tag>}
                </div>
                {bad.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-line-soft">
                    <table className="w-full min-w-[560px] text-left">
                      <thead className="bg-canvas text-[13px] font-semibold text-ink-muted">
                        <tr>
                          <th className="w-[70px] px-4 py-2.5">Row</th>
                          <th className="px-3 py-2.5">Student</th>
                          <th className="px-3 py-2.5">Problem</th>
                          <th className="w-[90px] px-4 py-2.5" />
                        </tr>
                      </thead>
                      <tbody>
                        {bad.map((r) => (
                          <tr key={r.line} className="border-t border-line-soft align-top">
                            <td className="tabular px-4 py-3 text-sm">{r.line.toLocaleString('en-GB')}</td>
                            <td className="px-3 py-3">
                              {fixing === r.line ? (
                                <div className="grid gap-2 sm:grid-cols-2">
                                  {(['fullName', 'indexNumber', 'programme', 'email'] as const).map((k) => (
                                    <input
                                      key={k}
                                      aria-label={k}
                                      value={r[k]}
                                      list={k === 'programme' ? 'programmes' : undefined}
                                      onChange={(e) => setRows(rows.map((x) => (x.line === r.line ? { ...x, [k]: e.target.value } : x)))}
                                      className="h-9 rounded-lg border border-line-input px-2.5 text-sm"
                                    />
                                  ))}
                                </div>
                              ) : (
                                <>
                                  <div className="text-sm font-semibold text-ink">{r.fullName || 'No name'}</div>
                                  <div className="tabular text-[13px] text-ink-muted">{[r.indexNumber, r.programme, r.email || 'no email'].filter(Boolean).join(', ')}</div>
                                </>
                              )}
                            </td>
                            <td className="px-3 py-3 text-sm font-semibold text-danger">{r.problem}</td>
                            <td className="px-4 py-3 text-right">
                              <button onClick={() => setFixing(fixing === r.line ? null : r.line)} className={cx(btn.base, btn.sm, btn.ghost)}>
                                {fixing === r.line ? 'Done' : 'Fix'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <datalist id="programmes">
                      {PROGRAMMES.map((p) => (
                        <option key={p} value={p} />
                      ))}
                    </datalist>
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <button onClick={doImport} disabled={!ready.length || busy} className={cx(btn.base, btn.md, btn.primary)}>
                    {busy ? 'Importing…' : `Import ${ready.length.toLocaleString('en-GB')} ${ready.length === 1 ? 'student' : 'students'}`}
                  </button>
                  {bad.length > 0 && <span className="text-sm text-ink-muted">You can fix the {bad.length} rows and import them later.</span>}
                </div>
              </>
            )}
          </div>
        </Panel>

        <aside className="flex min-w-0 flex-col gap-6">
          <Panel>
            <PanelHeader title="Offices that must clear" />
            <div className="px-[22px] pb-3 pt-1">
              {DESK_ORDER.map((d, i) => {
                const n = officers(d).length;
                return (
                  <div key={d} className="flex items-center gap-3 border-b border-line-soft py-3 last:border-0">
                    <span className="tabular w-4 text-[13px] text-ink-muted">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink">{DESK_METADATA[d].name}</div>
                      <div className={cx('text-[13px]', n < 2 ? 'font-semibold text-hold-ink' : 'text-ink-muted')}>
                        {n} officer{n === 1 ? '' : 's'}
                        {n < 2 ? ', consider adding one' : ''}
                      </div>
                    </div>
                    <Tag tone="cleared" dot={false}>
                      Required
                    </Tag>
                  </div>
                );
              })}
              <p className="pt-2.5 text-[13px] text-ink-muted">All five offices must stamp a student before a certificate is issued. The certificate always lists the same five.</p>
            </div>
          </Panel>

          <Panel className="flex flex-col gap-3 p-5">
            <h3 className="font-semibold text-ink">Invite an officer</h3>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
              Name
              <input className={field} value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} placeholder="Ama Owusu" />
            </label>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
              Staff email
              <input className={field} type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} placeholder="name@bluecrest.edu.gh" />
            </label>
            <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
              Office
              <select className={field} value={invite.desk} onChange={(e) => setInvite({ ...invite, desk: e.target.value as ClearanceDeskKey })}>
                {DESK_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {DESK_METADATA[d].name}
                  </option>
                ))}
              </select>
            </label>
            {inviteError && (
              <p role="alert" className="text-sm font-medium text-danger">
                {inviteError}
              </p>
            )}
            <button onClick={sendInvite} className={cx(btn.base, btn.md, btn.primary)}>
              Give access
            </button>
            <p className="text-[13px] text-ink-muted">They sign in at ExitFlow with this email and set a password on first use.</p>
          </Panel>
        </aside>
      </div>
      <Toast message={toast} />
    </CoordinatorShell>
  );
}
