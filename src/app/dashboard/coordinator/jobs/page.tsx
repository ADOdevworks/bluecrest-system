'use client';

import { useEffect, useMemo, useState } from 'react';
import CoordinatorShell, { useCoordinator } from '@/components/CoordinatorShell';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { api, type Application, type Job, type Portfolio } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { JOB_TYPES, calculateMatchScore, type JobStatus, type JobType } from '@/lib/job-matching';
import { day } from '@/lib/format';

type Filter = 'all' | JobStatus;
const field = 'h-11 w-full rounded-[10px] border border-line-input bg-white px-3.5 font-normal text-ink';
const label = 'flex flex-col gap-1.5 text-[15px] font-semibold text-ink';

interface Draft {
  id?: string;
  title: string;
  company: string;
  location: string;
  jobType: JobType;
  salaryMin: string;
  salaryMax: string;
  requiredSkills: string[];
  description: string;
  closesAt: string;
}
const blank: Draft = { title: '', company: '', location: 'Accra', jobType: 'Full-Time', salaryMin: '', salaryMax: '', requiredSkills: [], description: '', closesAt: '' };

export default function CoordinatorJobs() {
  const { session, students, error, reload } = useCoordinator();
  const { toast, notify } = useToast();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [d, setD] = useState<Draft>(blank);
  const [skill, setSkill] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [j, a] = await Promise.all([api.jobs(true), api.applications()]);
    setJobs(j);
    setApps(a);
  };
  useEffect(() => {
    if (!session) return;
    load();
  }, [session]);
  useEffect(() => {
    if (students) Promise.all(students.map((s) => api.portfolio(s.id))).then(setPortfolios).catch(() => {});
  }, [students]);

  const counts = useMemo(() => {
    const c = { all: 0, live: 0, draft: 0, closed: 0 } as Record<Filter, number>;
    (jobs || []).forEach((j) => {
      c.all++;
      c[j.status]++;
    });
    return c;
  }, [jobs]);
  const rows = (jobs || []).filter((j) => filter === 'all' || j.status === filter);
  const fullMatches = d.requiredSkills.length ? portfolios.filter((p) => calculateMatchScore(p.skills, d.requiredSkills).missingSkills.length === 0).length : 0;

  const addSkill = (s: string) => {
    const clean = s.trim();
    if (clean && !d.requiredSkills.some((x) => x.toLowerCase() === clean.toLowerCase())) setD({ ...d, requiredSkills: [...d.requiredSkills, clean] });
    setSkill('');
  };

  const save = async (status: JobStatus) => {
    setFormError(null);
    if (!d.title.trim() || !d.company.trim()) return setFormError('Add the role title and company.');
    if (status === 'live' && !d.requiredSkills.length) return setFormError('Add at least one skill so students can see how well they fit.');
    const min = Number(d.salaryMin) || 0;
    const max = Number(d.salaryMax) || min;
    if (max < min) return setFormError('The top of the salary range is below the bottom.');
    setBusy(true);
    try {
      await api.saveJob({
        id: d.id,
        title: d.title.trim(),
        company: d.company.trim(),
        location: d.location.trim() || 'Accra',
        jobType: d.jobType,
        salaryMin: min,
        salaryMax: max,
        requiredSkills: d.requiredSkills,
        description: d.description.trim(),
        status,
        closesAt: d.closesAt ? new Date(d.closesAt).toISOString() : undefined,
      });
      notify(status === 'live' ? `${d.title.trim()} is live` : status === 'draft' ? 'Draft saved' : 'Role closed');
      setD(blank);
      load();
    } catch (e: any) {
      setFormError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const edit = (j: Job) => {
    setD({
      id: j.id,
      title: j.title,
      company: j.company,
      location: j.location,
      jobType: j.jobType,
      salaryMin: j.salaryMin ? String(j.salaryMin) : '',
      salaryMax: j.salaryMax ? String(j.salaryMax) : '',
      requiredSkills: j.requiredSkills,
      description: j.description,
      closesAt: j.closesAt ? j.closesAt.slice(0, 10) : '',
    });
    document.getElementById('job-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const remove = async (j: Job) => {
    await api.deleteJob(j.id);
    if (d.id === j.id) setD(blank);
    notify(`${j.title} deleted`);
    load();
  };

  const tag = (s: JobStatus) => (s === 'live' ? <Tag tone="cleared">Live</Tag> : s === 'draft' ? <Tag tone="gray">Draft</Tag> : <Tag tone="waiting">Closed</Tag>);

  return (
    <CoordinatorShell
      name={session?.name}
      ready={!!students && !!jobs}
      error={error}
      onRetry={reload}
      title="Job board"
      subtitle={`Roles shown to the ${students?.[0]?.classOf || 'graduating class'}`}
      actions={
        <button
          onClick={() => {
            setD(blank);
            document.getElementById('job-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          className={cx(btn.base, btn.sm, btn.primary)}
        >
          <Icon name="plus" size={18} />
          Post a job
        </button>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.75fr)_minmax(320px,1fr)]">
        <Panel className="overflow-hidden">
          <div className="border-b border-line-soft px-4 py-3 sm:px-[22px]">
            <div role="tablist" aria-label="Filter jobs" className="inline-flex flex-wrap gap-1 rounded-xl bg-canvas p-1">
              {(
                [
                  ['all', 'All'],
                  ['live', 'Live'],
                  ['draft', 'Drafts'],
                  ['closed', 'Closed'],
                ] as const
              ).map(([k, l]) => (
                <button
                  key={k}
                  role="tab"
                  aria-selected={filter === k}
                  onClick={() => setFilter(k)}
                  className={cx('h-9 rounded-[9px] px-3 text-sm font-semibold', filter === k ? 'bg-white text-navy shadow-sm' : 'text-ink-muted hover:text-ink')}
                >
                  {l} <span className="tabular opacity-80">{counts[k]}</span>
                </button>
              ))}
            </div>
          </div>
          {rows.length === 0 ? (
            <EmptyState stamp="none" title="No roles here" body="Post a job and it shows to every student in the cohort." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead className="text-[13px] font-semibold text-ink-muted">
                  <tr>
                    <th className="px-[22px] py-3">Role</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3 text-right">Applicants</th>
                    <th className="px-3 py-3">Closes</th>
                    <th className="px-[22px] py-3">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((j) => (
                    <tr key={j.id} className={cx('border-t border-line-soft', d.id === j.id && 'bg-[#F5F8FF]')}>
                      <td className="px-[22px] py-3">
                        <div className="font-semibold text-ink">{j.title}</div>
                        <div className="text-[13px] text-ink-muted">{j.company}</div>
                      </td>
                      <td className="px-3 py-3 text-sm">{j.jobType}</td>
                      <td className="px-3 py-3">{tag(j.status)}</td>
                      <td className="tabular px-3 py-3 text-right">{apps.filter((a) => a.jobId === j.id).length}</td>
                      <td className="tabular whitespace-nowrap px-3 py-3 text-sm">{j.closesAt ? day(j.closesAt, false) : 'Not set'}</td>
                      <td className="px-[22px] py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => edit(j)} aria-label={`Edit ${j.title}`} className={cx(btn.base, btn.sm, btn.ghost)}>
                            <Icon name="edit" size={18} />
                          </button>
                          <button onClick={() => remove(j)} aria-label={`Delete ${j.title}`} className={cx(btn.base, btn.sm, btn.ghost)}>
                            <Icon name="x" size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel>
          <div id="job-form" className="scroll-mt-6" />
          <PanelHeader title={d.id ? 'Edit job' : 'Post a job'}>
            {d.id && (
              <button onClick={() => setD(blank)} className="text-sm font-semibold text-navy">
                New instead
              </button>
            )}
          </PanelHeader>
          <div className="flex flex-col gap-3.5 p-5 sm:p-[22px]">
            <label className={label}>
              Role title
              <input className={field} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
            </label>
            <label className={label}>
              Company
              <input className={field} value={d.company} onChange={(e) => setD({ ...d, company: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={label}>
                Type
                <select className={field} value={d.jobType} onChange={(e) => setD({ ...d, jobType: e.target.value as JobType })}>
                  {JOB_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className={label}>
                Location
                <input className={field} value={d.location} onChange={(e) => setD({ ...d, location: e.target.value })} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className={label}>
                Salary from (GHS)
                <input className={field} inputMode="numeric" value={d.salaryMin} onChange={(e) => setD({ ...d, salaryMin: e.target.value.replace(/\D/g, '') })} />
              </label>
              <label className={label}>
                Salary to (GHS)
                <input className={field} inputMode="numeric" value={d.salaryMax} onChange={(e) => setD({ ...d, salaryMax: e.target.value.replace(/\D/g, '') })} />
              </label>
            </div>
            <div className={label}>
              <span>
                Skills asked for <span className="font-normal text-ink-muted">Students see how many of these they have</span>
              </span>
              <div className="flex flex-wrap gap-2 rounded-[10px] border border-line-input p-2">
                {d.requiredSkills.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-waiting-bg py-1 pl-3 pr-2 text-sm font-medium text-navy">
                    {s}
                    <button aria-label={`Remove ${s}`} onClick={() => setD({ ...d, requiredSkills: d.requiredSkills.filter((x) => x !== s) })} className="flex rounded-full p-0.5 hover:bg-white">
                      <Icon name="x" size={14} />
                    </button>
                  </span>
                ))}
                <input
                  aria-label="Add a skill"
                  placeholder="Add a skill"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addSkill(skill);
                    }
                  }}
                  onBlur={() => skill && addSkill(skill)}
                  className="h-8 min-w-[110px] flex-1 border-0 px-1 font-normal"
                />
              </div>
            </div>
            <label className={label}>
              About the role
              <textarea rows={3} className="rounded-[10px] border border-line-input px-3.5 py-3 font-normal text-ink" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
            </label>
            <label className={label}>
              Closing date
              <input className={field} type="date" value={d.closesAt} onChange={(e) => setD({ ...d, closesAt: e.target.value })} />
            </label>
            {d.requiredSkills.length > 0 && (
              <div className="rounded-[10px] border border-[#BFE6D3] bg-[#F4FBF8] px-3 py-2.5 text-sm text-cleared-ink">
                <strong className="tabular">
                  {fullMatches} {fullMatches === 1 ? 'student has' : 'students have'}
                </strong>{' '}
                {d.requiredSkills.length === 1 ? 'this skill' : `all ${d.requiredSkills.length} skills`} on their portfolio.
              </div>
            )}
            {formError && (
              <p role="alert" className="text-sm font-medium text-danger">
                {formError}
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <button disabled={busy} onClick={() => save('live')} className={cx(btn.base, btn.md, btn.primary, 'flex-1')}>
                {d.id ? 'Save and publish' : 'Publish'}
              </button>
              <button disabled={busy} onClick={() => save('draft')} className={cx(btn.base, btn.md, btn.secondary)}>
                Save draft
              </button>
              {d.id && (
                <button disabled={busy} onClick={() => save('closed')} className={cx(btn.base, btn.md, btn.ghost)}>
                  Close role
                </button>
              )}
            </div>
          </div>
        </Panel>
      </div>
      <Toast message={toast} />
    </CoordinatorShell>
  );
}
