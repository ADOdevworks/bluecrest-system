import Link from 'next/link';
import PublicPage from '@/components/PublicPage';
import { Stamp } from '@/components/ui/Stamp';
import { Panel, btn, cx } from '@/components/ui/primitives';

export default function NotFound() {
  return (
    <PublicPage>
      <Panel className="flex flex-col items-center gap-4 px-6 py-16 text-center">
        <Stamp state="waiting" initials="404" size={72} />
        <h1 className="font-display text-[28px] font-semibold text-ink">This page is not on file</h1>
        <p className="max-w-[40ch] text-ink-muted">The link may be old, or the portfolio was made private by its owner.</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Link href="/" className={cx(btn.base, btn.md, btn.primary)}>
            Go to ExitFlow home
          </Link>
          <Link href="/verify" className={cx(btn.base, btn.md, btn.secondary)}>
            Verify a certificate
          </Link>
        </div>
      </Panel>
    </PublicPage>
  );
}
