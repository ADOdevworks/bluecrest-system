import type { Metadata } from 'next';
import PublicPage, { Prose } from '@/components/PublicPage';

export const metadata: Metadata = { title: 'Accessibility | ExitFlow' };

export default function AccessibilityPage() {
  return (
    <PublicPage>
      <Prose title="Accessibility" updated="9 December 2026">
        <p>We want every student, officer and employer to be able to use ExitFlow, including on a basic phone and a slow connection.</p>
        <h2>What we do</h2>
        <ul>
          <li>Status is never shown by colour alone: every stamp and tag also has words and a distinct border.</li>
          <li>Everything works with a keyboard, and the focus is always visible.</li>
          <li>Buttons and links are at least 44 pixels tall for touch.</li>
          <li>We design to WCAG 2.2 AA contrast, and pages are built to work zoomed to 200%.</li>
          <li>Animation stops if your device asks for reduced motion.</li>
        </ul>
        <h2>Known gaps</h2>
        <ul>
          <li>Uploaded receipts are images, so a screen reader cannot read them. Add the amount and reference in your message.</li>
          <li>The printed certificate is a picture of the page. The verify page is the accessible version.</li>
        </ul>
        <h2>Tell us</h2>
        <p>If something gets in your way, email <a href="mailto:studentaffairs@bluecrest.edu.gh">studentaffairs@bluecrest.edu.gh</a>. Student Affairs can also clear you in person.</p>
      </Prose>
    </PublicPage>
  );
}
