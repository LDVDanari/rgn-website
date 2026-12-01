import type { Metadata } from 'next';
import './globals.css';
import { site } from '@/config/site';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { isEnabled } from '@/lib/modules';
import Navbar from '@/components/Navbar';
import BootSequence from '@/components/BootSequence';
import Starfield from '@/components/Starfield';
import CommsTicker from '@/components/CommsTicker';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: site.name, template: `%s · ${site.shortName}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, siteName: site.name },
};

// Runs before first paint: hides the boot terminal for visitors who already saw it this session.
const bootGate = `try{if(sessionStorage.getItem('rgn_booted')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('rgn-booted')}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, battalionCount] = await Promise.all([
    getCurrentUser().catch(() => null),
    isEnabled('battalions') ? db.battalion.count().catch(() => 0) : Promise.resolve(0),
  ]);

  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootGate }} />
        <noscript>
          <style>{'#rgn-boot{display:none}'}</style>
        </noscript>
      </head>
      <body style={{ ['--accent' as string]: site.accentRgb }} className="flex min-h-screen flex-col">
        <BootSequence userName={user?.name ?? null} battalionCount={battalionCount} siteName={site.name} />
        <Starfield />
        <Navbar />
        <CommsTicker />
        <main className="container-x flex-1 py-8">{children}</main>
        <footer className="border-t border-line py-8 text-center text-sm text-muted">
          <p className="font-display uppercase tracking-widest">{site.name}</p>
          <p className="mt-1 font-mono text-[11px] tracking-[0.2em] text-term/50">TRANSMISSION SECURE // GAR NETWORK NODE RGN-7</p>
          <p className="mt-2 text-xs">
            Not affiliated with Lucasfilm, Disney, or Facepunch. Star Wars is a trademark of Lucasfilm Ltd.
          </p>
        </footer>
      </body>
    </html>
  );
}
