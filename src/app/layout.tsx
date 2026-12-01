import type { Metadata } from 'next';
import './globals.css';
import { site } from '@/config/site';
import Navbar from '@/components/Navbar';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.shortName}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, siteName: site.name },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ ['--accent' as string]: site.accentRgb }} className="flex min-h-screen flex-col">
        <Navbar />
        <main className="container-x flex-1 py-8">{children}</main>
        <footer className="border-t border-line py-8 text-center text-sm text-muted">
          <p className="font-display uppercase tracking-widest">{site.name}</p>
          <p className="mt-1 text-xs">
            Not affiliated with Lucasfilm, Disney, or Facepunch. Star Wars is a trademark of Lucasfilm Ltd.
          </p>
        </footer>
      </body>
    </html>
  );
}
