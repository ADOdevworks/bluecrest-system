'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import StudentShell, { useCertificateChecks, useStudent } from '@/components/StudentShell';
import { ExitFlowMark } from '@/components/ui/Brand';
import { Icon } from '@/components/ui/Icon';
import { QR } from '@/components/ui/QR';
import { Stamp, officerInitials, stampDate, stampStateOf } from '@/components/ui/Stamp';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_ORDER, DESK_SHORT, calculateClearanceProgress } from '@/lib/clearance-ledger';
import { useToast } from '@/lib/hooks';
import { day, relative } from '@/lib/format';

const CERT_W = 760;
const CERT_H = 537;

export default function CertificatePage() {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, el.clientWidth / CERT_W)));
    ro.observe(el);
    return () => ro.disconnect();
  });
  const { student, error, reload } = useStudent();
  const checks = useCertificateChecks(student?.certificateCode);
  const { toast, notify } = useToast();
  const [origin, setOrigin] = useState('');
  useEffect(() => setOrigin(window.location.origin), []);

  const progress = student ? calculateClearanceProgress(student) : null;
  const code = student?.certificateCode;
  const verifyUrl = code ? `${origin}/verify?code=${code}` : '';

  const copy = async (text: string, what: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${what} copied`);
    } catch {
      notify('Copy failed. Select the text and copy it yourself.');
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My BlueCrest clearance certificate', url: verifyUrl });
        return;
      } catch {}
    }
    copy(verifyUrl, 'Verification link');
  };

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title="Clearance certificate"
      subtitle={code ? `Issued ${day(student?.certificateIssuedAt)} by the Academic Registry` : 'Ready when all five offices have cleared you'}
      actions={
        progress?.isFullyCleared ? (
          <Tag tone="cleared">All 5 offices cleared</Tag>
        ) : progress ? (
          <Tag tone="waiting">{progress.approvedCount} of 5 offices cleared</Tag>
        ) : null
      }
    >
      {student && progress && !progress.isFullyCleared && (
        <Panel>
          <EmptyState stamp="none" title="Your certificate is not ready yet" body={`${progress.approvedCount} of 5 offices have cleared you. It appears here the moment the last office stamps you.`}>
            <Link href="/dashboard/student" className={cx(btn.base, btn.md, btn.primary)}>
              See what is left
            </Link>
          </EmptyState>
          <div className="flex flex-wrap justify-center gap-4 px-6 pb-10">
            {DESK_ORDER.map((k, i) => {
              const r = student.clearanceStatus[k];
              return (
                <div key={k} className="flex w-[84px] flex-col items-center gap-1.5">
                  <Stamp state={stampStateOf(r)} initials={officerInitials(r.clearedBy)} date={stampDate(r.clearedAt)} index={i} size={52} />
                  <span className="text-center text-[13px] text-ink-muted">{DESK_SHORT[k]}</span>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {student && progress?.isFullyCleared && code && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)]">
          <div className="print-cert-wrap flex min-w-0 justify-center rounded-[18px] bg-navy p-4 sm:p-10">
            <div ref={wrap} className="print-cert w-full min-w-0 max-w-[760px] overflow-hidden" style={{ height: CERT_H * scale }}>
              <article
                className="print-cert-inner relative flex flex-col gap-4 rounded-md border border-[#D7DCE6] bg-white p-[42px] shadow-lift"
                style={{ width: CERT_W, height: CERT_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}
                aria-label="Certificate of exit clearance"
              >
                <div className="pointer-events-none absolute inset-3 rounded-[3px] border-[1.5px] border-navy" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ExitFlowMark size={30} />
                    <div className="leading-tight">
                      <div className="font-display text-base font-semibold text-navy">BlueCrest University College</div>
                      <div className="text-xs text-ink-muted">Accra, Ghana</div>
                    </div>
                  </div>
                  <div className="tabular text-right text-xs text-ink-muted">No. {code}</div>
                </div>
                <div className="flex flex-col gap-1.5 pt-2 text-center">
                  <div className="text-[13px] font-semibold tracking-[.08em] text-ink-muted">CERTIFICATE OF EXIT CLEARANCE</div>
                  <div className="font-display text-[34px] font-bold leading-tight tracking-[-0.02em] text-ink">{student.fullName}</div>
                  <div className="text-[15px] text-ink-muted">
                    has met the requirements of every office for <strong className="text-ink">{student.programme}</strong>, {student.classOf}
                  </div>
                </div>
                <div className="flex justify-center gap-[22px] pt-1">
                  {DESK_ORDER.map((k, i) => {
                    const r = student.clearanceStatus[k];
                    return (
                      <div key={k} className="flex w-[64px] flex-col items-center gap-1">
                        <Stamp state="cleared" initials={officerInitials(r.clearedBy)} date={stampDate(r.clearedAt)} index={i} size={56} />
                        <span className="text-center text-[11px] leading-tight text-ink-muted">{DESK_SHORT[k]}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-auto flex items-end justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <svg viewBox="0 0 150 34" width="150" height="34" aria-hidden="true">
                      <path d="M4 24c10-14 18-18 22-10s-6 14 2 10 14-18 20-12-2 14 6 10 16-12 24-8 10 6 18 2 20-8 30-6" fill="none" stroke="#12306B" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <div className="border-t border-waiting-dot pt-1 text-xs text-ink-muted">Registrar, {day(student.certificateIssuedAt)}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <QR value={verifyUrl || code} size={96} label="QR code that opens this certificate's verification page" />
                    <div className="max-w-[150px] text-[11.5px] leading-snug text-ink-muted">
                      Scan the code, or visit
                      <br />
                      <strong className="break-all text-ink">{origin.replace(/^https?:\/\//, '')}/verify</strong>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>

          <aside className="flex min-w-0 flex-col gap-6 print:hidden">
            <Panel className="flex flex-col gap-2.5 p-5">
              <button onClick={() => window.print()} className={cx(btn.base, btn.md, btn.primary)}>
                <Icon name="download" size={18} />
                Download PDF
              </button>
              <button onClick={share} className={cx(btn.base, btn.md, btn.secondary)}>
                <Icon name="share" size={18} />
                Share verification link
              </button>
              <div className="flex flex-col gap-2 pt-2 text-[15px] font-semibold text-ink">
                Certificate code
                <div className="flex gap-2">
                  <input readOnly value={code} aria-label="Certificate code" className="tabular h-11 min-w-0 flex-1 rounded-[10px] border border-line-input px-3 font-normal" />
                  <button onClick={() => copy(code, 'Code')} aria-label="Copy code" className={cx(btn.base, 'h-11 px-3', btn.secondary)}>
                    <Icon name="file" size={18} />
                  </button>
                </div>
              </div>
              <p className="text-[13px] text-ink-muted">“Download PDF” opens your browser’s print window. Choose “Save as PDF”. Employers check the code against BlueCrest’s records, so an edited copy will not pass.</p>
            </Panel>
            <Panel>
              <PanelHeader title="Who checked it">
                <span className="tabular text-sm text-ink-muted">{checks.data?.length ?? 0} checks</span>
              </PanelHeader>
              <ul className="px-[22px] pb-2">
                {checks.data?.length === 0 && <li className="py-4 text-sm text-ink-muted">Nobody has checked it yet. Share the link or code with employers.</li>}
                {(checks.data || []).slice(0, 8).map((c) => (
                  <li key={c.at} className="flex items-center gap-3 border-b border-line-soft py-3 last:border-0">
                    <Icon name="eye" size={18} className="text-cleared" />
                    <div className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{c.org}</div>
                    <span className="tabular whitespace-nowrap text-[13px] text-ink-muted">{relative(c.at)}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </aside>
        </div>
      )}
      <Toast message={toast} />
    </StudentShell>
  );
}
