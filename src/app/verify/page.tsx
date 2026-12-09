'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import PublicPage from '@/components/PublicPage';
import { Icon } from '@/components/ui/Icon';
import { Stamp, officerInitials, stampDate } from '@/components/ui/Stamp';
import { Panel, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_SHORT, DESK_ORDER, certificateCode, getStoredCandidates, calculateClearanceProgress } from '@/lib/clearance-ledger';
import { api, BACKEND, type PublicPortfolio, type VerifiedCertificate } from '@/lib/data';
import { day, firstName } from '@/lib/format';

const field = 'h-12 w-full rounded-[10px] border border-line-input bg-white px-3.5 text-ink';

function VerifyInner() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = (params.get('code') || '').toUpperCase();
  const [code, setCode] = useState(initial);
  const [org, setOrg] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'valid' | 'invalid' | 'error'>(initial ? 'loading' : 'idle');
  const [cert, setCert] = useState<VerifiedCertificate | null>(null);
  const [folio, setFolio] = useState<PublicPortfolio | null>(null);
  const [checkedAt, setCheckedAt] = useState('');
  const [demo, setDemo] = useState('');
  const ran = useRef('');

  const run = async (c: string, o = '') => {
    if (!c.trim()) return;
    setState('loading');
    try {
      const res = await api.verifyCertificate(c.trim().toUpperCase(), o.trim() || 'Not given');
      setCheckedAt(new Date().toISOString());
      setCert(res);
      setState(res ? 'valid' : 'invalid');
      setFolio(res ? await api.publicPortfolio(res.student.indexNumber).catch(() => null) : null);
    } catch {
      setState('error');
    }
  };

  useEffect(() => {
    // Run once per code, so one visit logs one check.
    if (initial && ran.current !== initial) {
      ran.current = initial;
      run(initial);
    }
    if (BACKEND === 'local') {
      const s = getStoredCandidates().find((x) => calculateClearanceProgress(x).isFullyCleared);
      if (s) setDemo(certificateCode(s));
    } else setDemo('EXF-2025-BXA4-9387');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.replace(`/verify?code=${encodeURIComponent(code.trim().toUpperCase())}`, { scroll: false });
    run(code, org);
  };

  const form = (
    <Panel className="flex flex-col gap-5 p-6 sm:p-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[34px]">Verify a BlueCrest graduate</h1>
        <p className="text-ink-muted">Enter the code printed on the clearance certificate, or scan its QR code. The answer comes straight from BlueCrest’s records.</p>
      </div>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-end">
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
          Certificate code
          <input
            className={cx(field, 'tabular uppercase tracking-wide')}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="EXF-2025-XXXX-XXXX"
            autoComplete="off"
            spellCheck={false}
            required
            aria-invalid={state === 'invalid'}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
          <span>
            Your organisation <span className="font-normal text-ink-muted">Optional</span>
          </span>
          <input className={field} value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Shown to the graduate" />
        </label>
        <button type="submit" disabled={state === 'loading'} className={cx(btn.base, btn.lg, btn.primary)}>
          {state === 'loading' ? 'Checking…' : 'Verify'}
        </button>
      </form>
      {demo && state !== 'valid' && (
        <p className="text-sm text-ink-muted">
          Demo:{' '}
          <button
            onClick={() => {
              setCode(demo);
              router.replace(`/verify?code=${demo}`, { scroll: false });
              run(demo, org);
            }}
            className="tabular font-semibold text-navy underline underline-offset-2"
          >
            {demo}
          </button>
        </p>
      )}
    </Panel>
  );

  return (
    <PublicPage tagline="Certificate verification for employers">
      {state === 'valid' && cert ? (
        <>
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#BFE6D3] bg-cleared-bg px-5 py-4">
            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cleared text-white">
              <Icon name="check" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-cleared-ink">Valid certificate. This graduate cleared every BlueCrest office.</div>
              <div className="tabular text-sm text-cleared-ink/80">Checked {new Date(checkedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
            </div>
            <button
              onClick={() => {
                setState('idle');
                setCode('');
                router.replace('/verify', { scroll: false });
              }}
              className={cx(btn.base, btn.sm, btn.secondary)}
            >
              Check another
            </button>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <Panel className="flex flex-col gap-6 p-6 sm:p-7">
              <div>
                <h1 className="font-display text-[26px] font-bold tracking-[-0.02em] text-ink">{cert.student.fullName}</h1>
                <div className="text-ink-muted">
                  {cert.student.programme}
                  {cert.student.academicStanding ? `, ${cert.student.academicStanding}` : ''}
                </div>
              </div>
              <dl className="grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
                {[
                  ['Student ID', cert.student.indexNumber],
                  ['Class', cert.student.classOf],
                  ['Cleared on', day(cert.issuedAt)],
                  ['Certificate code', cert.code],
                  ['Issued by', 'Academic Registry'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-sm text-ink-muted">{k}</dt>
                    <dd className="tabular font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <h3 className="pb-3 text-sm font-semibold text-ink-muted">Office stamps</h3>
                <ul className="flex flex-wrap gap-4">
                  {DESK_ORDER.map((k, i) => {
                    const s = cert.stamps.find((x) => x.office === k);
                    return (
                      <li key={k} className="flex w-[78px] flex-col items-center gap-1.5">
                        <Stamp state="cleared" initials={officerInitials(s?.by)} date={stampDate(s?.at)} index={i} size={56} />
                        <span className="text-center text-[13px] leading-tight text-ink-muted">{DESK_SHORT[k]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <p className="border-t border-line-soft pt-4 text-sm text-ink-muted">
                This record is read live from the Registry’s database, not from the PDF. If a printed certificate shows anything different, trust this page.
              </p>
            </Panel>

            {folio ? (
              <Panel className="flex flex-col gap-5 p-6 sm:p-7">
                <div className="flex flex-col gap-2">
                  <h2 className="font-display text-[20px] font-semibold text-ink">Portfolio</h2>
                  {folio.portfolio.bio ? <p className="text-[15px]">{folio.portfolio.bio}</p> : !folio.portfolio.skills.length && <p className="text-[15px] text-ink-muted">No details added yet.</p>}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {folio.portfolio.skills.map((s) => (
                      <span key={s} className="rounded-full bg-waiting-bg px-2.5 py-0.5 text-[13px] font-medium text-navy">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a href={`mailto:${folio.student.email}`} className={cx(btn.base, btn.md, btn.primary)}>
                    <Icon name="mail" size={18} />
                    Email {firstName(folio.student.fullName)}
                  </a>
                  <Link href={`/portfolio/${folio.student.indexNumber}`} className={cx(btn.base, btn.md, btn.secondary)}>
                    Full portfolio
                  </Link>
                </div>
                {folio.portfolio.projects.length > 0 && (
                  <div className="flex flex-col gap-3 border-t border-line-soft pt-4">
                    <h3 className="font-semibold text-ink">Projects</h3>
                    {folio.portfolio.projects.slice(0, 3).map((p) => (
                      <div key={p.id} className="text-[15px]">
                        <div className="font-semibold text-ink">{p.title}</div>
                        <div className="text-ink-muted">{p.description}</div>
                        <div className="text-sm text-ink-muted">
                          {p.technologies.join(', ')}
                          {p.liveUrl && (
                            <>
                              {'. '}
                              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="font-medium text-navy underline">
                                Live site
                              </a>
                            </>
                          )}
                          {p.githubUrl && (
                            <>
                              {p.liveUrl ? ', ' : '. '}
                              <a href={p.githubUrl} target="_blank" rel="noreferrer" className="font-medium text-navy underline">
                                code
                              </a>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            ) : (
              <Panel className="p-6 text-[15px] text-ink-muted">This graduate has not made a portfolio public.</Panel>
            )}
          </div>
          <p className="text-sm text-ink-muted">
            Something not matching? Contact the Academic Registry at <a className="font-medium text-navy underline" href="mailto:registry@bluecrest.edu.gh">registry@bluecrest.edu.gh</a> and quote the certificate code.
          </p>
        </>
      ) : (
        <>
          {form}
          {state === 'invalid' && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-danger-line bg-danger-bg px-5 py-4">
              <Icon name="x" className="mt-0.5 text-danger" />
              <div>
                <div className="font-semibold text-danger">No certificate matches that code.</div>
                <p className="text-[15px] text-ink-body">
                  Check it against the certificate: codes look like EXF-2025-XXXX-XXXX. If it still fails, the certificate may not be genuine. Contact{' '}
                  <a className="font-medium text-navy underline" href="mailto:registry@bluecrest.edu.gh">
                    registry@bluecrest.edu.gh
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
          {state === 'error' && (
            <div role="alert" className="rounded-2xl border border-danger-line bg-danger-bg px-5 py-4 text-danger">
              We could not reach BlueCrest’s records just now. Try again in a minute.
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Instant', 'The result comes from the Registry’s live records, not a scanned document.'],
              ['Free', 'Employers never pay or sign up to check a BlueCrest graduate.'],
              ['Recorded', 'The graduate sees which organisation checked, so they know you looked.'],
            ].map(([t, b]) => (
              <div key={t} className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-5">
                <span className="self-start">
                  <Tag tone="cleared" dot={false}>
                    {t}
                  </Tag>
                </span>
                <p className="pt-1 text-[15px] text-ink-muted">{b}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </PublicPage>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyInner />
    </Suspense>
  );
}
