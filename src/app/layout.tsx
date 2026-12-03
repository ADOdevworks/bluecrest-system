import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ExitFlow | Autonomous Exit Clearance & Graduate Portfolio System',
  description: 'BlueCrest University College Autonomous Clearance & Verification Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-50 text-slate-900 font-sans">
        {children}
      </body>
    </html>
  );
}