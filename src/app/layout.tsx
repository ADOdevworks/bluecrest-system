import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BlueCrest ExitFlow | Automated Clearance",
  description: "BSc IT Capstone Project - Ayornu Derrick Otu (300622032480)",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-6 text-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
          © 2024 BlueCrest University College | BSc IT Final Year Capstone | Candidate ID: 300622032480
        </footer>
      </body>
    </html>
  );
}