import type { Metadata } from 'next';
import PublicPage, { Prose } from '@/components/PublicPage';

export const metadata: Metadata = { title: 'Terms of use | ExitFlow' };

export default function TermsPage() {
  return (
    <PublicPage>
      <Prose title="Terms of use" updated="9 December 2026">
        <p className="rounded-xl border border-hold-line bg-hold-bg px-4 py-3 text-[15px] text-hold-ink">Draft for review by BlueCrest’s legal office before launch.</p>
        <h2>Who can use ExitFlow</h2>
        <p>Final-year BlueCrest students, BlueCrest staff with an assigned role, and anyone checking a certificate. Keep your password to yourself; you are responsible for what is done with your account.</p>
        <h2>What you upload</h2>
        <p>Receipts and documents must be genuine. Uploading a false receipt is academic misconduct and is referred to the Registry.</p>
        <h2>Certificates</h2>
        <p>A clearance certificate is valid only if its code verifies on this site. BlueCrest may withdraw a certificate issued in error, and the verify page will then say so.</p>
        <h2>Portfolios and jobs</h2>
        <p>Job listings are posted by Alumni Relations & Careers on behalf of employers. BlueCrest does not guarantee any job. Do not put anything in your portfolio you do not want employers to see.</p>
        <h2>Changes</h2>
        <p>We may update these terms. We will tell you by email before a change affects you.</p>
      </Prose>
    </PublicPage>
  );
}
