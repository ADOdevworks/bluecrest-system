'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import StudentShell, { useStudent } from '@/components/StudentShell';
import { Icon } from '@/components/ui/Icon';
import { Stamp, officerInitials, stampDate, stampStateOf } from '@/components/ui/Stamp';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { DESK_METADATA, DESK_ORDER, DESK_SHORT, calculateClearanceProgress, deskView } from '@/lib/clearance-ledger';
import { api } from '@/lib/data';
import { useLive } from '@/lib/hooks';
import { calculateMatchScore } from '@/lib/job-matching';
import { firstName, greeting, officerName, when } from '@/lib/format';

const numberWords = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];

export default function StudentHomePage() {
  const { student, error, reload } = useStudent();
  const sid = student?.id;
  const extras = useLive(sid ? async () => ({ jobs: await api.jobs(), portfolio: await api.portfolio(sid) }) : null, [sid]);

  const matches = useMemo(() => {
    if (!extras.data) return [];
    return extras.data.jobs
      .map((job) => ({ job, m: calculateMatchScore(extras.data!.portfolio.skills, job.requiredSkills) }))
      .sort((a, b) => b.m.matchPercentage - a.m.matchPercentage)
      .slice(0, 3);
  }, [extras.data]);

  const progress = student ? calculateClearanceProgress(student) : null;
  const holds = student ? DESK_ORDER.filter((k) => student.clearanceStatus[k].status === 'rejected') : [];
  const waiting = student ? DESK_ORDER.filter((k) => student.clearanceStatus[k].status === 'pending') : [];
  const portfolio = extras.data?.portfolio;

  let headline = '';
  if (student && progress) {
    if (progress.isFullyCleared) headline = 'All five offices have cleared you. Your certificate is ready.';
    else if (progress.approvedCount === 4) headline = `Four of five offices have cleared you. Only ${DESK_METADATA[holds[0] || waiting[0]].name} is left.`;
    else if (progress.approvedCount === 0) headline = 'Your clearance is open. The five offices are reviewing you now.';
    else headline = `${numberWords[progress.approvedCount]} of five offices have cleared you so far.`;
  }
  const firstHold = holds[0] && student ? student.clearanceStatus[holds[0]] : null;
  const pct = (n: number) => `${(n / DESK_ORDER.length) * 100}%`;

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title={student ? `${greeting()}, ${firstName(student.fullName)}` : 'Home'}
      subtitle={student ? `${student.programme}, ${student.classOf}` : undefined}
      actions={
        progress?.isFullyCleared ? (
          <Link href="/dashboard/certificate" className={cx(btn.base, btn.sm, btn.success)}>
            <Icon name="download" size={18} />
            Certificate
          </Link>
        ) : (
          <button className={cx(btn.base, btn.sm, btn.primary)} disabled title="Available when all five offices have cleared you">
            <Icon name="download" size={18} />
            Certificate
          </button>
        )
      }
    >
      {student && progress && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <Panel className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-7 p-5 sm:p-[26px]">
                <div className="flex min-w-[min(320px,100%)] flex-1 flex-col gap-2.5">
                  <span className="self-start">
                    {holds.length ? (
                      <Tag tone="hold">{holds.length === 1 ? '1 hold to resolve' : `${holds.length} holds to resolve`}</Tag>
                    ) : progress.isFullyCleared ? (
                      <Tag tone="cleared">Fully cleared</Tag>
                    ) : (
                      <Tag tone="waiting">{waiting.length === 1 ? '1 office still reviewing' : `${waiting.length} offices still reviewing`}</Tag>
                    )}
                  </span>
                  <p className="font-display text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[26px]">{headline}</p>
                  {firstHold?.remarks && <p className="text-ink-muted">{firstHold.remarks}</p>}
                  <div className="flex flex-wrap gap-2.5 pt-1.5">
                    {holds.length > 0 && (
                      <Link href={`/dashboard/student/holds/${holds[0]}`} className={cx(btn.base, btn.md, btn.primary)}>
                        Resolve {DESK_SHORT[holds[0]]} hold
                      </Link>
                    )}
                    {progress.isFullyCleared && (
                      <Link href="/dashboard/certificate" className={cx(btn.base, btn.md, btn.success)}>
                        Get my certificate
                      </Link>
                    )}
                    <a href="#offices" className={cx(btn.base, btn.md, btn.ghost)}>
                      See all offices
                    </a>
                  </div>
                </div>
                <ul className="flex flex-wrap gap-3.5" aria-label="Office stamps">
                  {DESK_ORDER.map((k, i) => {
                    const r = student.clearanceStatus[k];
                    return (
                      <li key={k} className="flex w-[72px] flex-col items-center gap-2">
                        <Stamp state={stampStateOf(r)} initials={officerInitials(r.clearedBy)} date={stampDate(r.clearedAt)} index={i} size={64} />
                        <span className={cx('text-center text-[13px] leading-tight', r.status === 'rejected' ? 'text-hold-ink' : 'text-ink-muted')}>{DESK_SHORT[k]}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="flex h-1.5" aria-hidden="true">
                <span className="bg-cleared" style={{ width: pct(progress.approvedCount) }} />
                <span className="bg-[#F2B57A]" style={{ width: pct(holds.length) }} />
              </div>
            </Panel>

            <Panel>
              <div id="offices" className="scroll-mt-6" />
              <PanelHeader title="Clearance by office">
                <span className="text-sm text-ink-muted">Updates live</span>
              </PanelHeader>
              <ul className="divide-y divide-line-soft">
                {DESK_ORDER.map((k, i) => {
                  const r = student.clearanceStatus[k];
                  const state = stampStateOf(r);
                  const view = deskView(r);
                  return (
                    <li key={k} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 px-5 py-4 sm:grid-cols-[56px_minmax(0,1fr)_auto_minmax(0,170px)] sm:px-[22px]">
                      <Stamp state={state} initials={officerInitials(r.clearedBy)} date={stampDate(r.clearedAt)} index={i} size={48} />
                      <div className="min-w-0">
                        <div className="font-semibold text-ink">{DESK_METADATA[k].name}</div>
                        <div className={cx('text-sm', state === 'hold' ? 'text-hold-ink' : 'text-ink-muted')}>{r.remarks || 'Waiting for the office to review.'}</div>
                      </div>
                      <div className="col-start-2 sm:col-start-auto">
                        {view === 'cleared' ? (
                          <Tag tone="cleared">Cleared</Tag>
                        ) : view === 'resubmitted' ? (
                          <Tag tone="resubmitted">Sent, awaiting office</Tag>
                        ) : view === 'hold' ? (
                          <Tag tone="hold">On hold</Tag>
                        ) : (
                          <Tag tone="waiting">Waiting</Tag>
                        )}
                      </div>
                      <div className="col-start-2 text-sm text-ink-muted sm:col-start-auto">
                        <div className="text-ink-body">{officerName(r.clearedBy) || officerName(DESK_METADATA[k].officerName)}</div>
                        <div className="tabular whitespace-nowrap">{when(r.clearedAt || r.heldAt)}</div>
                        {state === 'hold' && (
                          <Link className="font-semibold text-navy" href={`/dashboard/student/holds/${k}`}>
                            {view === 'resubmitted' ? 'See what you sent' : 'Fix this'}
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <PanelHeader title="Next steps" />
              <ol className="px-[22px] pb-3.5 pt-2">
                <li className="flex items-center gap-3 border-b border-line-soft py-2.5">
                  <Icon name={portfolio?.projects.length ? 'check' : 'user'} className={portfolio?.projects.length ? 'text-cleared' : 'text-waiting-dot'} />
                  {portfolio?.projects.length ? (
                    <span className="text-ink-muted line-through">Publish your portfolio</span>
                  ) : (
                    <Link href="/dashboard/portfolio" className="font-semibold text-navy">
                      Publish your portfolio
                    </Link>
                  )}
                </li>
                {holds.map((k) => (
                  <li key={k} className="flex items-center gap-3 border-b border-line-soft py-2.5">
                    <Icon name="hold" className="text-hold" />
                    <Link href={`/dashboard/student/holds/${k}`} className="font-semibold text-navy">
                      Clear the {DESK_SHORT[k]} hold
                    </Link>
                  </li>
                ))}
                <li className="flex items-center gap-3 border-b border-line-soft py-2.5">
                  <Icon name="award" className={progress.isFullyCleared ? 'text-cleared' : 'text-waiting-dot'} />
                  {progress.isFullyCleared ? (
                    <Link href="/dashboard/certificate" className="font-semibold text-navy">
                      Download your certificate
                    </Link>
                  ) : (
                    <span>Download your certificate</span>
                  )}
                </li>
                <li className="flex items-center gap-3 py-2.5">
                  <Icon name="users" className="text-waiting-dot" />
                  <span>Collect your gown before congregation</span>
                </li>
              </ol>
            </Panel>

            <Panel>
              <PanelHeader title="Jobs that fit your skills">
                <Link href="/dashboard/jobs" className="text-sm font-semibold text-navy">
                  All {extras.data?.jobs.length ?? ''}
                </Link>
              </PanelHeader>
              <div className="px-[22px] pb-2.5 pt-1">
                {extras.data && matches.length === 0 && <p className="py-3 text-sm text-ink-muted">No openings yet. Alumni & Careers posts new ones every week.</p>}
                {matches.map(({ job, m }) => (
                  <Link key={job.id} href="/dashboard/jobs" className="block border-b border-line-soft py-3 last:border-0">
                    <div className="font-semibold text-ink">{job.title}</div>
                    <div className="text-sm text-ink-muted">
                      {job.company}, {job.location}
                    </div>
                    <div className="pt-0.5 text-[13px] font-semibold text-cleared-ink">
                      You have {m.matchedSkills.length} of {job.requiredSkills.length} skills asked for
                    </div>
                  </Link>
                ))}
              </div>
            </Panel>

            <Panel className="flex items-center gap-4 p-5">
              <div
                role="img"
                aria-label="Profile photo (placeholder)"
                className="h-16 w-16 flex-none rounded-xl bg-[#5A3A2A] bg-no-repeat"
                style={{ backgroundImage: 'url(/images/placeholder/portrait-studio.jpg)', backgroundPosition: '49% 21%', backgroundSize: '340%' }}
              />
              <div className="flex flex-col gap-0.5">
                <h3 className="font-semibold text-ink">{portfolio?.projects.length && portfolio.isPublic ? 'Your portfolio is live' : 'Your portfolio is not live yet'}</h3>
                <span className="text-sm text-ink-muted">
                  {portfolio?.skills.length ?? 0} skills, {portfolio?.projects.length ?? 0} {portfolio?.projects.length === 1 ? 'project' : 'projects'}
                </span>
                <Link href="/dashboard/portfolio" className="text-sm font-semibold text-navy">
                  Edit portfolio
                </Link>
              </div>
            </Panel>
          </div>
        </div>
      )}
    </StudentShell>
  );
}
