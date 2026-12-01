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
        <footer className="plate mt-16 text-ink">
          <div className="hazard h-1.5" aria-hidden />
          <div className="container-x flex flex-wrap items-end justify-between gap-6 py-10">
            <div>
              <p className="font-stencil text-3xl leading-none">RANCOR</p>
              <p className="font-display text-xs font-bold tracking-[0.18em] text-ink/60">GAMING NETWORK</p>
              <p className="mt-3 max-w-sm text-sm text-ink/70">{site.tagline}. Join us on Discord to get started.</p>
            </div>
            <p className="max-w-xs text-xs text-ink/60">
              Fan community. Not affiliated with Lucasfilm, Disney, or Facepunch. Star Wars is a trademark of Lucasfilm Ltd.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
