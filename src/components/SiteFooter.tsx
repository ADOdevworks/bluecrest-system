import Link from 'next/link';
import { ExitFlowLogo } from '@/components/ui/Brand';
import { Icon } from '@/components/ui/Icon';
import { btn, cx } from '@/components/ui/primitives';

// Office emails, address and hours are placeholders until BlueCrest confirms them.
const OFFICES = [
  ['Finance & Accounts', 'finance@bluecrest.edu.gh'],
  ['Academic Registry', 'registry@bluecrest.edu.gh'],
  ['Student Affairs', 'studentaffairs@bluecrest.edu.gh'],
  ['Library', 'library@bluecrest.edu.gh'],
  ['Alumni & Careers', 'careers@bluecrest.edu.gh'],
];

const linkCls = 'text-[#C9D4EC] underline-offset-[3px] hover:text-white hover:underline';

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className="flex flex-col gap-3.5">
      <h2 className="text-sm font-semibold text-white">{title}</h2>
      <ul className="flex flex-col gap-2.5">{children}</ul>
    </nav>
  );
}

export default function SiteFooter() {
  return (
    <footer className="bg-navy-deep text-[15px] text-[#C9D4EC]">
      <div className="mx-auto max-w-[1264px] px-5 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-navy-line bg-navy px-7 py-6">
          <div className="flex flex-col gap-1">
            <span className="font-display text-xl font-semibold text-white">Stuck on a hold?</span>
            <span>Message the office from your clearance page, or visit the Student Affairs front desk.</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/login" className={cx(btn.base, btn.md, btn.mint)}>Open my clearance</Link>
            <Link href="/help" className={cx(btn.base, btn.md, 'border border-navy-muted text-white hover:bg-navy-hover')}>Help and FAQs</Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.3fr_1fr]">
          <div className="flex max-w-[300px] flex-col gap-4">
            <ExitFlowLogo tone="light" size={30} />
            <p className="leading-relaxed">Online exit clearance and graduate careers for BlueCrest University College.</p>
            <div className="flex flex-col gap-2.5 text-sm">
              <span className="flex gap-2.5"><Icon name="pin" size={18} className="mt-0.5 text-[#7FD3B3]" />Kokomlemle, Accra, Ghana</span>
              <span className="flex gap-2.5"><Icon name="clock" size={18} className="mt-0.5 text-[#7FD3B3]" />Mon to Fri, 8:00 to 17:00</span>
              <a href="mailto:exitflow@bluecrest.edu.gh" className={cx('flex gap-2.5', linkCls)}>
                <Icon name="mail" size={18} className="mt-0.5 text-[#7FD3B3]" />exitflow@bluecrest.edu.gh
              </a>
            </div>
          </div>

          <Column title="ExitFlow">
            <li><Link className={linkCls} href="/login">Sign in</Link></li>
            <li><Link className={linkCls} href="/activate">Activate your account</Link></li>
            <li><Link className={linkCls} href="/#how">How it works</Link></li>
            <li><Link className={linkCls} href="/verify">Verify a certificate</Link></li>
            <li><Link className={linkCls} href="/help">Help and FAQs</Link></li>
          </Column>

          <Column title="Clearance offices">
            {OFFICES.map(([o, e]) => (
              <li key={e} className="flex flex-col">
                <span className="text-sm font-medium text-white">{o}</span>
                <a className={cx('text-sm', linkCls)} href={`mailto:${e}`}>{e}</a>
              </li>
            ))}
          </Column>

          <Column title="Legal">
            <li><Link className={linkCls} href="/privacy">Privacy policy</Link></li>
            <li><Link className={linkCls} href="/terms">Terms of use</Link></li>
            <li><Link className={linkCls} href="/privacy#data">How we protect your data</Link></li>
            <li><Link className={linkCls} href="/accessibility">Accessibility</Link></li>
          </Column>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-navy-line pb-7 pt-[22px] text-sm text-[#A9B8DA]">
          <span>&copy; {new Date().getFullYear()} BlueCrest University College. All rights reserved.</span>
          <span>Your data is handled under Ghana&apos;s Data Protection Act, 2012 (Act 843).</span>
        </div>
      </div>
    </footer>
  );
}
