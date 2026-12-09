import type { Metadata } from 'next';
import { Inter, Sora } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const sora = Sora({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-sora', display: 'swap' });

export const metadata: Metadata = {
  title: 'ExitFlow | BlueCrest exit clearance',
  description:
    'Online exit clearance for BlueCrest University College. Every office signs you off, and employers can verify your certificate.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <body className="min-h-screen bg-canvas font-sans text-ink-body antialiased">{children}</body>
    </html>
  );
}
