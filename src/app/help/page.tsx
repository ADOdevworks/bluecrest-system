import type { Metadata } from 'next';
import PublicPage, { Prose } from '@/components/PublicPage';

export const metadata: Metadata = { title: 'Help and FAQs | ExitFlow' };

const FAQ: [string, React.ReactNode][] = [
  ['How do I sign in for the first time?', <>Go to <a href="/activate">Activate your account</a> and enter your 12-digit student ID. We send a 6-digit code to your BlueCrest email. Enter it, then choose a password.</>],
  ['Which offices have to clear me?', 'Five: Finance & Accounts, Academic Registry, Student Affairs, the Library, and Alumni Relations & Careers. Your certificate is issued the moment the last one stamps you.'],
  ['An office put a hold on me. What now?', 'Open the hold from your home screen. It says exactly what the office needs. Pay or return the item, upload the receipt or slip, and send it. The office sees it in their queue straight away.'],
  ['How long does an office take?', 'Most offices review within one working day. If you have waited more than five, email the office from the hold page.'],
  ['My receipt will not upload.', 'Files must be PDF, JPG or PNG and under 5 MB. iPhone photos are often HEIC: take a screenshot of the photo and upload that instead.'],
  ['How does an employer check my certificate?', <>They scan the QR code on it or enter its code at <a href="/verify">ExitFlow verify</a>. You can see which organisations checked it on your certificate page.</>],
  ['Can I hide my portfolio?', 'Yes. Turn off “Show my portfolio publicly” on the Portfolio page. Your certificate still verifies; only the portfolio is hidden.'],
];

export default function HelpPage() {
  return (
    <PublicPage>
      <Prose title="Help and FAQs">
        <p>Answers to what students and staff ask most during clearance. If yours is not here, email the office concerned or the Academic Registry at <a href="mailto:registry@bluecrest.edu.gh">registry@bluecrest.edu.gh</a>.</p>
        <div className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                {q}
                <span aria-hidden="true" className="text-xl text-ink-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="pt-2 text-ink-body">{a}</div>
            </details>
          ))}
        </div>
        <h2>Office hours</h2>
        <p>Every office is open Monday to Friday, 8:00 to 17:00, at the main campus, Kokomlemle, Accra.</p>
      </Prose>
    </PublicPage>
  );
}
