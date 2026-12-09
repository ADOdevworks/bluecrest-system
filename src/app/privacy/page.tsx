import type { Metadata } from 'next';
import PublicPage, { Prose } from '@/components/PublicPage';

export const metadata: Metadata = { title: 'Privacy | ExitFlow' };

export default function PrivacyPage() {
  return (
    <PublicPage>
      <Prose title="Privacy notice" updated="9 December 2026">
        <p className="rounded-xl border border-hold-line bg-hold-bg px-4 py-3 text-[15px] text-hold-ink">Draft for review by BlueCrest’s Data Protection Officer before launch.</p>
        <p>ExitFlow is run by BlueCrest University College to manage exit clearance for final-year students. This notice explains what we hold about you, why, and your rights under Ghana’s Data Protection Act, 2012 (Act 843).</p>
        <h2 id="data">What we hold</h2>
        <ul>
          <li>Your name, student ID, programme, class, BlueCrest email and phone number, taken from the Registry’s records.</li>
          <li>Each office’s decision on your clearance, the officer who made it, and any notes or messages.</li>
          <li>Receipts and documents you upload to clear a hold.</li>
          <li>Your portfolio, if you create one, and which organisations checked your certificate.</li>
        </ul>
        <h2>Why we hold it</h2>
        <p>To decide whether you have met each office’s requirements, issue your clearance certificate, and let employers confirm it is genuine. Your portfolio is used only if you choose to publish it.</p>
        <h2>Who can see it</h2>
        <ul>
          <li>Officers see your record for their own office only.</li>
          <li>The clearance coordinator sees progress across all offices.</li>
          <li>Anyone with your certificate code sees your name, programme, class and clearance date.</li>
          <li>Your portfolio is public only while you keep it switched on.</li>
        </ul>
        <h2>How long we keep it</h2>
        <p>Clearance records are kept as part of your academic record. Uploaded receipts are deleted twelve months after your certificate is issued.</p>
        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete data we hold about you, and object to how it is used. Email <a href="mailto:registry@bluecrest.edu.gh">registry@bluecrest.edu.gh</a>. You can also complain to the Data Protection Commission of Ghana.</p>
      </Prose>
    </PublicPage>
  );
}
