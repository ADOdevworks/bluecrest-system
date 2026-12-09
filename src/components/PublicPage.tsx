import type { ReactNode } from 'react';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import { ExitFlowLogo } from '@/components/ui/Brand';

/** Header, page body and footer for public (signed-out) pages. */
export default function PublicPage({ tagline, children, wide = false }: { tagline?: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <header className="border-b border-line bg-white">
        <div className={`mx-auto flex items-center justify-between gap-4 px-5 py-4 sm:px-8 ${wide ? 'max-w-[1200px]' : 'max-w-[1040px]'}`}>
          <div className="flex min-w-0 items-center gap-4">
            <ExitFlowLogo size={26} />
            {tagline && <span className="hidden truncate border-l border-line pl-4 text-sm text-ink-muted sm:inline">{tagline}</span>}
          </div>
          <nav aria-label="Main" className="flex items-center gap-5 text-[15px] font-medium">
            <Link href="/verify" className="hidden text-ink-body hover:text-navy sm:inline">
              Verify a certificate
            </Link>
            <Link href="/login" className="rounded-[10px] bg-navy px-4 py-2.5 font-semibold text-white hover:bg-navy-hover">
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main id="main" className={`mx-auto flex w-full flex-1 flex-col gap-6 px-5 py-8 sm:px-8 sm:py-12 ${wide ? 'max-w-[1200px]' : 'max-w-[1040px]'}`}>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function Prose({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <article className="mx-auto flex w-full max-w-[720px] flex-col gap-5 text-[16px] leading-[1.65] text-ink-body [&_a]:font-medium [&_a]:text-navy [&_a]:underline [&_a]:underline-offset-2 [&_h2]:pt-4 [&_h2]:font-display [&_h2]:text-[21px] [&_h2]:font-semibold [&_h2]:tracking-[-0.01em] [&_h2]:text-ink [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1.5 [&_ul]:pl-5">
      <header className="flex flex-col gap-2 border-b border-line pb-5">
        <h1 className="font-display text-[34px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[40px]">{title}</h1>
        {updated && <p className="text-sm text-ink-muted">Last updated {updated}</p>}
      </header>
      {children}
    </article>
  );
}
