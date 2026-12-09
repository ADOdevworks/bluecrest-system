'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import StudentShell, { useStudent } from '@/components/StudentShell';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { api, type Application, type Job, type Portfolio } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { JOB_TYPES, calculateMatchScore, formatGHS, type Stage } from '@/lib/job-matching';
import { day, relative } from '@/lib/format';

const STAGES: { key: Stage; label: string; tone: 'waiting' | 'cleared' | 'gray' }[] = [
  { key: 'applied', label: 'Applied', tone: 'waiting' },
  { key: 'shortlisted', label: 'Shortlisted', tone: 'cleared' },
  { key: 'interview', label: 'Interview', tone: 'cleared' },
  { key: 'offer', label: 'Offer', tone: 'cleared' },
];
const SAVED_KEY = 'bcuc_saved_jobs_v8';
const control = 'h-11 rounded-[10px] border border-line-input bg-white px-3 text-[15px] text-ink';

export default function JobsPage() {
  const { student, error, reload } = useStudent();
  const { toast, notify } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [place, setPlace] = useState('');
  const [bestFirst, setBestFirst] = useState(true);
  const [onlySaved, setOnlySaved] = useState(false);

  const load = async (id: string) => {
    const [j, p, a] = await Promise.all([api.jobs(), api.portfolio(id), api.applications(id)]);
    setJobs(j);
    setPortfolio(p);
    setApps(a);
  };
  useEffect(() => {
    if (student?.id) load(student.id);
    try {
      setSaved(JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'));
    } catch {}
  }, [student?.id]);

  const rows = useMemo(() => {
    const skills = portfolio?.skills || [];
    const needle = q.trim().toLowerCase();
    return jobs
      .map((job) => ({ job, m: calculateMatchScore(skills, job.requiredSkills) }))
      .filter(({ job }) => !needle || `${job.title} ${job.company}`.toLowerCase().includes(needle))
      .filter(({ job }) => !type || job.jobType === type)
      .filter(({ job }) => !place || job.location.toLowerCase().includes(place.toLowerCase()))
      .filter(({ job }) => !onlySaved || saved.includes(job.id))
      .sort((a, b) => (bestFirst ? b.m.matchPercentage - a.m.matchPercentage : b.job.postedAt.localeCompare(a.job.postedAt)));
  }, [jobs, portfolio, q, type, place, bestFirst, onlySaved, saved]);

  const missing = useMemo(() => {
    const count: Record<string, number> = {};
    rows.forEach(({ m }) => m.missingSkills.forEach((s) => (count[s] = (count[s] || 0) + 1)));
    return Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 2);
  }, [rows]);

  const apply = async (job: Job) => {
    if (!student) return;
    await api.apply(student.id, job.id);
    setApps(await api.applications(student.id));
    notify(`Applied to ${job.company} with your portfolio`);
  };

  const toggleSave = (id: string) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    setSaved(next);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  };

  const appFor = (id: string) => apps.find((a) => a.jobId === id);
  const allJobs = Object.fromEntries(jobs.map((j) => [j.id, j]));

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title="Jobs"
      subtitle="Posted by BlueCrest's Alumni & Careers office"
      actions={
        <a href="#tracker" className={cx(btn.base, btn.sm, btn.secondary)}>
          My applications ({apps.length})
        </a>
      }
    >
      {student && (
        <>
          <Panel className="flex flex-wrap items-center gap-3 px-4 py-3.5">
            <div className="relative min-w-[220px] flex-[1_1_280px]">
              <Icon name="search" className="absolute left-3 top-3 text-ink-muted" />
              <input aria-label="Search jobs" placeholder="Search role or company" value={q} onChange={(e) => setQ(e.target.value)} className={cx(control, 'w-full pl-10')} />
            </div>
            <select aria-label="Job type" value={type} onChange={(e) => setType(e.target.value)} className={cx(control, 'w-full sm:w-[190px]')}>
              <option value="">All job types</option>
              {JOB_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <select aria-label="Location" value={place} onChange={(e) => setPlace(e.target.value)} className={cx(control, 'w-full sm:w-[170px]')}>
              <option value="">All of Ghana</option>
              <option>Accra</option>
              <option>Tema</option>
              <option>Kumasi</option>
              <option>Remote</option>
            </select>
            <label className="flex items-center gap-2 text-[15px]">
              <input type="checkbox" checked={bestFirst} onChange={(e) => setBestFirst(e.target.checked)} className="h-[18px] w-[18px] accent-navy" />
              Best fit first
            </label>
            <label className="flex items-center gap-2 text-[15px]">
              <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} className="h-[18px] w-[18px] accent-navy" />
              Saved only
            </label>
          </Panel>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <div className="text-sm text-ink-muted">
                {rows.length} open {rows.length === 1 ? 'role' : 'roles'}
                {bestFirst ? ', sorted by how many of your skills they ask for' : ', newest first'}
              </div>
              {rows.length === 0 && (
                <Panel>
                  <EmptyState stamp="none" title="No roles match" body="Try clearing the search or filters." />
                </Panel>
              )}
              {rows.map(({ job, m }) => {
                const app = appFor(job.id);
                return (
                  <Panel key={job.id} className="flex flex-col gap-3 p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 flex-none items-center justify-center rounded-[10px] bg-waiting-bg font-bold text-navy" aria-hidden="true">
                        {job.company.split(/\s+/).map((w) => w[0]).join('').slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[17px] font-semibold text-ink">{job.title}</h3>
                        <div className="text-sm text-ink-muted">
                          {job.company}, {job.location}
                        </div>
                      </div>
                      <span className="whitespace-nowrap text-[13px] text-ink-muted">{relative(job.postedAt)}</span>
                    </div>
                    {job.description && <p className="text-[15px] text-ink-soft">{job.description}</p>}
                    <div className="flex flex-wrap gap-2">
                      <Tag tone="gray" dot={false}>{job.jobType}</Tag>
                      <Tag tone="gray" dot={false}>{formatGHS(job.salaryMin, job.salaryMax)}</Tag>
                      {job.closesAt && <Tag tone="gray" dot={false}>Closes {day(job.closesAt, false)}</Tag>}
                    </div>
                    <div className="flex flex-col gap-1.5 text-sm">
                      <div className={cx('font-semibold', m.matchedSkills.length ? 'text-cleared-ink' : 'text-ink-muted')}>
                        You have {m.matchedSkills.length} of the {job.requiredSkills.length} skills they ask for
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {m.matchedSkills.map((s) => (
                          <span key={s} className="inline-flex items-center gap-1 rounded-full bg-cleared-bg px-2.5 py-0.5 text-[13px] text-cleared-ink">
                            <Icon name="check" size={12} />
                            {s}
                          </span>
                        ))}
                        {m.missingSkills.map((s) => (
                          <span key={s} className="rounded-full bg-[#F1F3F7] px-2.5 py-0.5 text-[13px] text-[#4A5468]">
                            Missing: {s}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {app ? (
                        (() => {
                          const st = STAGES.find((x) => x.key === app.stage)!;
                          return (
                            <Tag tone={st.tone}>
                              {st.key === 'applied' ? `Applied ${day(app.appliedAt, false)}` : `${st.label}, applied ${day(app.appliedAt, false)}`}
                            </Tag>
                          );
                        })()
                      ) : (
                        <button onClick={() => apply(job)} className={cx(btn.base, btn.sm, btn.primary)}>
                          Apply with portfolio
                        </button>
                      )}
                      <button onClick={() => toggleSave(job.id)} aria-pressed={saved.includes(job.id)} className={cx(btn.base, btn.sm, btn.ghost)}>
                        {saved.includes(job.id) ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  </Panel>
                );
              })}
            </div>

            <aside id="tracker" className="flex min-w-0 scroll-mt-6 flex-col gap-6">
              <Panel>
                <PanelHeader title="My applications" />
                <div className="grid grid-cols-4 gap-2 p-5 text-center">
                  {STAGES.map((s) => (
                    <div key={s.key} className="rounded-[10px] bg-canvas px-1 py-2.5">
                      <div className="tabular font-display text-[22px] font-semibold text-ink">{apps.filter((a) => a.stage === s.key).length}</div>
                      <div className="text-xs text-ink-muted">{s.label}</div>
                    </div>
                  ))}
                </div>
                <ul className="px-[22px] pb-3">
                  {apps.length === 0 && <li className="border-t border-line-soft py-3 text-sm text-ink-muted">You have not applied anywhere yet.</li>}
                  {apps.map((a) => {
                    const j = allJobs[a.jobId];
                    const st = STAGES.find((s) => s.key === a.stage)!;
                    return (
                      <li key={a.jobId} className="flex items-center gap-3 border-t border-line-soft py-3">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-semibold text-ink">{j?.title || 'Role closed'}</div>
                          <div className="text-[13px] text-ink-muted">{j?.company}</div>
                        </div>
                        <div className="text-right">
                          <Tag tone={st.tone}>{st.label}</Tag>
                          <div className="tabular pt-0.5 text-[13px] text-ink-muted">{day(a.appliedAt, false)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Panel>
              {missing.length > 0 && (
                <Panel className="flex flex-col gap-1.5 p-5">
                  <h3 className="font-semibold text-ink">Get more matches</h3>
                  <p className="text-sm text-ink-muted">
                    {missing.map(([s]) => s).join(' and ')} {missing.length > 1 ? 'are' : 'is'} asked for in {missing.reduce((n, [, c]) => Math.max(n, c), 0)} of these roles. If you have
                    {missing.length > 1 ? ' them' : ' it'}, add {missing.length > 1 ? 'them' : 'it'} to your skills.
                  </p>
                  <Link href="/dashboard/portfolio" className="text-sm font-semibold text-navy">
                    Update skills
                  </Link>
                </Panel>
              )}
            </aside>
          </div>
        </>
      )}
      <Toast message={toast} />
    </StudentShell>
  );
}
