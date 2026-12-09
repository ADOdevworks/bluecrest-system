'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import StudentShell, { useStudent } from '@/components/StudentShell';
import { Icon } from '@/components/ui/Icon';
import { Toast } from '@/components/ui/states';
import { Panel, PanelHeader, Tag, btn, cx } from '@/components/ui/primitives';
import { calculateClearanceProgress } from '@/lib/clearance-ledger';
import { api, type Portfolio, type Project } from '@/lib/data';
import { useToast } from '@/lib/hooks';
import { firstName } from '@/lib/format';

const SUGGESTED = ['TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'PostgreSQL', 'Docker', 'AWS Cloud', 'Tailwind CSS', 'Figma', 'Excel', 'Cybersecurity'];
const field = 'h-11 w-full rounded-[10px] border border-line-input px-3.5 font-normal text-ink';
const label = 'flex flex-col gap-2 text-[15px] font-semibold text-ink';

type Draft = Omit<Project, 'id' | 'technologies'> & { id?: string; technologies: string };
const blankProject: Draft = { title: '', description: '', technologies: '', githubUrl: '', liveUrl: '' };

function Avatar({ size }: { size: number }) {
  return (
    <div
      role="img"
      aria-label="Profile photo (placeholder)"
      className="flex-none rounded-full bg-[#5A3A2A] bg-no-repeat"
      style={{ width: size, height: size, backgroundImage: 'url(/images/placeholder/portrait-studio.jpg)', backgroundPosition: '49% 21%', backgroundSize: '340%' }}
    />
  );
}

export default function PortfolioPage() {
  const { student, error, reload } = useStudent();
  const { toast, notify } = useToast();
  const [p, setP] = useState<Portfolio | null>(null);
  const [saved, setSaved] = useState<string>('');
  const [skill, setSkill] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = async (id: string) => {
    const data = await api.portfolio(id);
    setP(data);
    setSaved(JSON.stringify(data));
  };
  useEffect(() => {
    if (student?.id) load(student.id);
  }, [student?.id]);

  const dirty = p && JSON.stringify(p) !== saved;
  const set = (patch: Partial<Portfolio>) => setP((cur) => (cur ? { ...cur, ...patch } : cur));

  const addSkill = (s: string) => {
    const clean = s.trim();
    if (!p || !clean || p.skills.some((x) => x.toLowerCase() === clean.toLowerCase())) return setSkill('');
    set({ skills: [...p.skills, clean] });
    setSkill('');
  };

  const save = async () => {
    if (!p) return;
    setBusy(true);
    setSaveError(null);
    try {
      await api.savePortfolio(p);
      setSaved(JSON.stringify(p));
      notify('Portfolio saved');
    } catch (e: any) {
      setSaveError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const saveProject = async () => {
    if (!student || !draft || !draft.title.trim()) return;
    const pr = { ...draft, title: draft.title.trim(), technologies: draft.technologies.split(',').map((t) => t.trim()).filter(Boolean) };
    if (draft.id) await api.updateProject(student.id, pr as Project);
    else await api.addProject(student.id, pr);
    setDraft(null);
    const fresh = await api.portfolio(student.id);
    setP((cur) => (cur ? { ...cur, projects: fresh.projects } : fresh));
    setSaved((s) => JSON.stringify({ ...JSON.parse(s), projects: fresh.projects }));
    notify(draft.id ? 'Project updated' : 'Project added');
  };

  const removeProject = async (id: string) => {
    if (!student) return;
    await api.deleteProject(student.id, id);
    const fresh = await api.portfolio(student.id);
    setP((cur) => (cur ? { ...cur, projects: fresh.projects } : fresh));
    setSaved((s) => JSON.stringify({ ...JSON.parse(s), projects: fresh.projects }));
    notify('Project removed');
  };

  const cleared = student ? calculateClearanceProgress(student).isFullyCleared : false;
  const publicHref = student ? `/portfolio/${student.indexNumber}` : '#';

  return (
    <StudentShell
      student={student}
      error={error}
      onRetry={reload}
      title="Portfolio"
      subtitle="What employers see when they scan your certificate"
      actions={
        <>
          {p && (p.isPublic ? <Tag tone="cleared">Public</Tag> : <Tag tone="gray">Hidden</Tag>)}
          <Link href={publicHref} className={cx(btn.base, btn.sm, btn.secondary)} target="_blank">
            <Icon name="eye" size={18} />
            View public page
          </Link>
          <button onClick={save} disabled={!dirty || busy} className={cx(btn.base, btn.sm, btn.primary)}>
            {busy ? 'Saving…' : dirty ? 'Save changes' : 'Saved'}
          </button>
        </>
      }
    >
      {saveError && <p role="alert" className="rounded-xl border border-danger-line bg-danger-bg px-4 py-3 text-danger">{saveError}</p>}
      {student && p && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            <Panel>
              <PanelHeader title="About you" />
              <div className="flex flex-col gap-4 p-5 sm:p-[22px]">
                <div className="flex items-center gap-4">
                  <Avatar size={72} />
                  <p className="text-sm text-ink-muted">Your photo comes from your student ID record. Ask Student Affairs to update it.</p>
                </div>
                <label className={label}>
                  Headline
                  <input className={field} value={p.headline} maxLength={90} onChange={(e) => set({ headline: e.target.value })} placeholder="For example: Accountant who loves clean numbers" />
                </label>
                <label className={label}>
                  <span>
                    Short bio <span className="font-normal text-ink-muted">{p.bio.length} of 400 characters</span>
                  </span>
                  <textarea rows={4} maxLength={400} className="rounded-[10px] border border-line-input px-3.5 py-3 font-normal text-ink" value={p.bio} onChange={(e) => set({ bio: e.target.value })} />
                </label>
                <div className={label}>
                  <span>
                    Skills <span className="font-normal text-ink-muted">Used to match you with jobs</span>
                  </span>
                  <div className="flex flex-wrap gap-2 rounded-[10px] border border-line-input p-2">
                    {p.skills.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-waiting-bg py-1 pl-3 pr-2 text-sm font-medium text-navy">
                        {s}
                        <button aria-label={`Remove ${s}`} onClick={() => set({ skills: p.skills.filter((x) => x !== s) })} className="flex rounded-full p-0.5 hover:bg-white">
                          <Icon name="x" size={14} />
                        </button>
                      </span>
                    ))}
                    <input
                      aria-label="Add a skill"
                      placeholder="Add a skill and press Enter"
                      value={skill}
                      onChange={(e) => setSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ',') {
                          e.preventDefault();
                          addSkill(skill);
                        }
                      }}
                      className="h-8 min-w-[160px] flex-1 border-0 px-1 font-normal outline-offset-0"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-sm font-normal">
                    {SUGGESTED.filter((s) => !p.skills.some((x) => x.toLowerCase() === s.toLowerCase()))
                      .slice(0, 6)
                      .map((s) => (
                        <button key={s} onClick={() => addSkill(s)} className="rounded-full border border-dashed border-line-input px-2.5 py-0.5 text-ink-muted hover:border-navy hover:text-navy">
                          + {s}
                        </button>
                      ))}
                  </div>
                </div>
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Projects">
                {!draft && (
                  <button onClick={() => setDraft(blankProject)} className={cx(btn.base, btn.sm, btn.secondary)}>
                    <Icon name="plus" size={18} />
                    Add project
                  </button>
                )}
              </PanelHeader>
              <div className="px-5 pb-2 pt-1 sm:px-[22px]">
                {draft && (
                  <div className="my-3 flex flex-col gap-3 rounded-xl border border-line bg-canvas p-4">
                    <label className={label}>
                      Project title
                      <input className={field} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                    </label>
                    <label className={label}>
                      What it is
                      <input className={field} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Final-year project, internship work, club project…" />
                    </label>
                    <label className={label}>
                      Tools used <span className="font-normal text-ink-muted">Separate with commas</span>
                      <input className={field} value={draft.technologies} onChange={(e) => setDraft({ ...draft, technologies: e.target.value })} />
                    </label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className={label}>
                        Code link
                        <input className={field} value={draft.githubUrl || ''} onChange={(e) => setDraft({ ...draft, githubUrl: e.target.value })} placeholder="https://github.com/…" />
                      </label>
                      <label className={label}>
                        Live link
                        <input className={field} value={draft.liveUrl || ''} onChange={(e) => setDraft({ ...draft, liveUrl: e.target.value })} placeholder="https://…" />
                      </label>
                    </div>
                    <div className="flex gap-2.5">
                      <button onClick={saveProject} disabled={!draft.title.trim()} className={cx(btn.base, btn.md, btn.primary)}>
                        {draft.id ? 'Save project' : 'Add project'}
                      </button>
                      <button onClick={() => setDraft(null)} className={cx(btn.base, btn.md, btn.ghost)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                {p.projects.length === 0 && !draft && <p className="py-5 text-ink-muted">No projects yet. Add your final-year project first; employers look for it.</p>}
                {p.projects.map((pr) => (
                  <div key={pr.id} className="flex items-start gap-3 border-b border-line-soft py-3.5 last:border-0">
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <h3 className="font-semibold text-ink">{pr.title}</h3>
                      <span className="text-sm text-ink-muted">
                        {pr.description}
                        {pr.technologies.length ? `${/[.!?]$/.test(pr.description) ? '' : '.'} ${pr.technologies.join(', ')}` : ''}
                      </span>
                      {(pr.githubUrl || pr.liveUrl) && (
                        <span className="flex items-center gap-1.5 text-sm">
                          <Icon name="link" size={16} className="text-ink-muted" />
                          <a href={pr.liveUrl || pr.githubUrl} target="_blank" rel="noreferrer" className="truncate text-navy">
                            {(pr.liveUrl || pr.githubUrl || '').replace(/^https?:\/\//, '')}
                          </a>
                        </span>
                      )}
                    </div>
                    <button onClick={() => setDraft({ ...pr, technologies: pr.technologies.join(', ') })} aria-label={`Edit ${pr.title}`} className={cx(btn.base, btn.sm, btn.ghost)}>
                      <Icon name="edit" size={18} />
                    </button>
                    <button onClick={() => removeProject(pr.id)} aria-label={`Remove ${pr.title}`} className={cx(btn.base, btn.sm, btn.ghost)}>
                      <Icon name="x" size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Links and CV" />
              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-[22px]">
                <label className={label}>
                  GitHub
                  <input className={field} value={p.github} onChange={(e) => set({ github: e.target.value })} placeholder="github.com/yourname" />
                </label>
                <label className={label}>
                  LinkedIn
                  <input className={field} value={p.linkedin} onChange={(e) => set({ linkedin: e.target.value })} placeholder="linkedin.com/in/yourname" />
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-line px-3.5 py-3 sm:col-span-2">
                  <Icon name="file" size={22} className="text-navy" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink">{p.cvName || 'No CV added'}</div>
                    <div className="text-[13px] text-ink-muted">PDF up to 5 MB</div>
                  </div>
                  <label className={cx(btn.base, btn.sm, btn.secondary, 'cursor-pointer')}>
                    {p.cvName ? 'Replace' : 'Add CV'}
                    <input type="file" accept=".pdf" className="sr-only" onChange={(e) => e.target.files?.[0] && set({ cvName: e.target.files[0].name })} />
                  </label>
                </div>
              </div>
            </Panel>
          </div>

          <aside className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-6">
            <div className="flex justify-between gap-3 text-sm text-ink-muted">
              <span>Live preview</span>
              <span className="flex min-w-0 items-center gap-1.5">
                <Icon name="link" size={16} />
                <span className="truncate">/portfolio/{student.indexNumber}</span>
              </span>
            </div>
            <Panel className="overflow-hidden">
              <div className="h-[120px] bg-navy bg-cover" style={{ backgroundImage: 'url(/images/placeholder/signin-crowd.jpg)', backgroundPosition: 'center 30%' }} />
              <div className="flex flex-col gap-3 px-[22px] pb-[22px]">
                <div className="-mt-[42px] w-fit rounded-full border-4 border-white">
                  <Avatar size={76} />
                </div>
                <div>
                  <div className="font-display text-[21px] font-semibold text-ink">{student.fullName}</div>
                  <div className="text-sm text-ink-muted">{p.headline || student.programme}</div>
                </div>
                {cleared ? (
                  <span className="self-start">
                    <Tag tone="cleared">Cleared by BlueCrest</Tag>
                  </span>
                ) : (
                  <span className="self-start">
                    <Tag tone="waiting">Clearance in progress</Tag>
                  </span>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {p.skills.slice(0, 6).map((s) => (
                    <span key={s} className="rounded-full bg-waiting-bg px-2.5 py-0.5 text-[13px] font-medium text-navy">
                      {s}
                    </span>
                  ))}
                </div>
                {p.projects[0] && (
                  <div className="border-t border-line-soft pt-3 text-sm">
                    <strong className="text-ink">{p.projects[0].title}</strong>
                    <div className="text-ink-muted">{p.projects[0].technologies.join(', ')}</div>
                  </div>
                )}
                <div className="flex gap-2">
                  <span className={cx(btn.base, btn.sm, btn.primary, 'flex-1')}>Email {firstName(student.fullName)}</span>
                  {p.cvName && <span className={cx(btn.base, btn.sm, btn.secondary, 'flex-1')}>Download CV</span>}
                </div>
              </div>
            </Panel>
            <Panel className="flex items-center justify-between gap-4 p-5">
              <div>
                <h3 className="font-semibold text-ink">Show my portfolio publicly</h3>
                <div className="text-sm text-ink-muted">Turn off to hide it from employers</div>
              </div>
              <button
                role="switch"
                aria-checked={p.isPublic}
                aria-label="Public portfolio"
                onClick={() => set({ isPublic: !p.isPublic })}
                className={cx('relative h-[26px] w-[46px] flex-none rounded-full transition-colors', p.isPublic ? 'bg-cleared' : 'bg-[#C9D0DC]')}
              >
                <span className={cx('absolute top-[3px] h-5 w-5 rounded-full bg-white transition-all', p.isPublic ? 'left-[23px]' : 'left-[3px]')} />
              </button>
            </Panel>
          </aside>
        </div>
      )}
      <Toast message={toast} />
    </StudentShell>
  );
}
