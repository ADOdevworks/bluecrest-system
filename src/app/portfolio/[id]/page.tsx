'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import PublicPage from '@/components/PublicPage';
import { Icon } from '@/components/ui/Icon';
import { Stamp } from '@/components/ui/Stamp';
import { Panel, Tag, btn, cx } from '@/components/ui/primitives';
import { api, type PublicPortfolio } from '@/lib/data';
import { firstName } from '@/lib/format';

const link = (u: string) => (/^https?:\/\//.test(u) ? u : `https://${u}`);

export default function PublicPortfolioPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<PublicPortfolio | null | undefined>(undefined);

  useEffect(() => {
    api.publicPortfolio(id).then(setData).catch(() => setData(null));
  }, [id]);

  if (data === undefined)
    return (
      <PublicPage tagline="Graduate portfolio">
        <div className="h-[420px] animate-pulse rounded-2xl bg-white" />
      </PublicPage>
    );

  if (!data)
    return (
      <PublicPage tagline="Graduate portfolio">
        <Panel className="flex flex-col items-center gap-4 px-6 py-16 text-center">
          <Stamp state="waiting" initials="404" size={72} />
          <h1 className="font-display text-[26px] font-semibold text-ink">This portfolio is not public</h1>
          <p className="max-w-[44ch] text-ink-muted">The link may be old, or the graduate has hidden their portfolio. To confirm a graduate cleared, use their certificate code instead.</p>
          <Link href="/verify" className={cx(btn.base, btn.md, btn.primary)}>
            Verify a certificate
          </Link>
        </Panel>
      </PublicPage>
    );

  const { student, portfolio: p, cleared } = data;
  return (
    <PublicPage tagline="Graduate portfolio">
      <Panel className="overflow-hidden">
        <div className="h-[140px] bg-navy bg-cover sm:h-[180px]" style={{ backgroundImage: 'url(/images/placeholder/signin-crowd.jpg)', backgroundPosition: 'center 30%' }} />
        <div className="flex flex-wrap items-end gap-5 px-6 pb-6 sm:px-8">
          <div
            role="img"
            aria-label={`Photo of ${student.fullName} (placeholder)`}
            className="-mt-12 h-[104px] w-[104px] flex-none rounded-full border-4 border-white bg-[#5A3A2A] bg-no-repeat"
            style={{ backgroundImage: 'url(/images/placeholder/portrait-studio.jpg)', backgroundPosition: '49% 21%', backgroundSize: '340%' }}
          />
          <div className="min-w-0 flex-1 pt-3">
            <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{student.fullName}</h1>
            <div className="text-ink-muted">{p.headline || `${student.programme}, ${student.classOf}`}</div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a href={`mailto:${student.email}`} className={cx(btn.base, btn.md, btn.primary)}>
              <Icon name="mail" size={18} />
              Email {firstName(student.fullName)}
            </a>
          </div>
        </div>
      </Panel>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          {p.bio && (
            <Panel className="flex flex-col gap-2 p-6">
              <h2 className="font-display text-[19px] font-semibold text-ink">About</h2>
              <p>{p.bio}</p>
            </Panel>
          )}
          <Panel className="flex flex-col gap-4 p-6">
            <h2 className="font-display text-[19px] font-semibold text-ink">Projects</h2>
            {p.projects.length === 0 && <p className="text-ink-muted">No projects listed yet.</p>}
            {p.projects.map((pr) => (
              <div key={pr.id} className="flex flex-col gap-1 border-t border-line-soft pt-4 first-of-type:border-0 first-of-type:pt-0">
                <h3 className="font-semibold text-ink">{pr.title}</h3>
                <p className="text-[15px] text-ink-muted">{pr.description}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {pr.technologies.map((t) => (
                    <span key={t} className="rounded-full bg-[#F1F3F7] px-2.5 py-0.5 text-[13px] text-[#4A5468]">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex gap-4 pt-1 text-sm font-semibold">
                  {pr.liveUrl && (
                    <a href={link(pr.liveUrl)} target="_blank" rel="noreferrer" className="text-navy underline underline-offset-2">
                      Live site
                    </a>
                  )}
                  {pr.githubUrl && (
                    <a href={link(pr.githubUrl)} target="_blank" rel="noreferrer" className="text-navy underline underline-offset-2">
                      Code
                    </a>
                  )}
                </div>
              </div>
            ))}
          </Panel>
        </div>
        <aside className="flex min-w-0 flex-col gap-6">
          <Panel className="flex flex-col gap-3 p-6">
            {cleared ? <Tag tone="cleared">Cleared by BlueCrest</Tag> : <Tag tone="waiting">Clearance in progress</Tag>}
            <dl className="flex flex-col gap-2 text-[15px]">
              <div>
                <dt className="text-sm text-ink-muted">Programme</dt>
                <dd className="font-semibold text-ink">{student.programme}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-muted">Class</dt>
                <dd className="font-semibold text-ink">{student.classOf}</dd>
              </div>
            </dl>
            {cleared && <p className="text-sm text-ink-muted">Ask the graduate for their certificate code to verify it.</p>}
          </Panel>
          {p.skills.length > 0 && (
            <Panel className="flex flex-col gap-3 p-6">
              <h2 className="font-display text-[17px] font-semibold text-ink">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {p.skills.map((s) => (
                  <span key={s} className="rounded-full bg-waiting-bg px-2.5 py-1 text-[13px] font-medium text-navy">
                    {s}
                  </span>
                ))}
              </div>
            </Panel>
          )}
          {(p.github || p.linkedin) && (
            <Panel className="flex flex-col gap-2 p-6 text-[15px]">
              {p.github && (
                <a href={link(p.github)} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-medium text-navy">
                  <Icon name="link" size={18} className="text-ink-muted" />
                  {p.github.replace(/^https?:\/\//, '')}
                </a>
              )}
              {p.linkedin && (
                <a href={link(p.linkedin)} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-medium text-navy">
                  <Icon name="link" size={18} className="text-ink-muted" />
                  {p.linkedin.replace(/^https?:\/\//, '')}
                </a>
              )}
            </Panel>
          )}
        </aside>
      </div>
    </PublicPage>
  );
}
