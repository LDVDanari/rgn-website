/* eslint-disable @next/next/no-img-element */
// Battalion "war room": the whole page takes on the unit's color.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { isEnabled, requireModule } from '@/lib/modules';
import { eventTypeLabel } from '@/lib/utils';
import Markdown from '@/components/Markdown';
import LocalTime from '@/components/LocalTime';
import BattalionInsignia from '@/components/BattalionInsignia';

function hexToRgb(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const b = await db.battalion.findUnique({ where: { slug: params.slug } });
  return b ? { title: b.name, description: b.tagline ?? undefined } : {};
}

export default async function BattalionPage({ params }: { params: { slug: string } }) {
  requireModule('battalions');
  const b = await db.battalion.findUnique({ where: { slug: params.slug } });
  if (!b) notFound();

  const [events, others] = await Promise.all([
    isEnabled('events')
      ? db.event.findMany({
          where: { battalionId: b.id, cancelled: false, startsAt: { gte: new Date(Date.now() - 3 * 3600_000) } },
          orderBy: { startsAt: 'asc' },
          take: 6,
          include: { _count: { select: { rsvps: { where: { status: 'GOING' } } } } },
        })
      : [],
    db.battalion.findMany({ where: { id: { not: b.id } }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], select: { slug: true, shortName: true, color: true } }),
  ]);

  return (
    <div style={{ ['--accent' as string]: hexToRgb(b.color) }}>
      <Link href="/battalions" className="font-display font-bold text-stencil hover:underline">
        All battalions
      </Link>

      {/* War room banner */}
      <header className="war-banner chamfer relative mt-4 grid items-center gap-8 overflow-hidden p-8 sm:p-12 md:grid-cols-[1fr_auto]" style={{ background: `linear-gradient(120deg, ${b.color}33, #0b0f14 55%)`, boxShadow: `inset 0 6px 0 ${b.color}, inset 0 0 0 1px #2b3643` }}>
        <div className="war-stripes pointer-events-none absolute inset-y-0 right-0 w-1/2" style={{ ['--stripe' as string]: b.color }} />
        <div className="relative">
          <p className="font-display text-sm font-bold" style={{ color: b.color }}>
            {b.recruiting ? 'Recruiting now' : 'Not recruiting right now'}
          </p>
          <h1 className="mt-2 font-stencil text-5xl leading-[0.9] text-white sm:text-7xl">{b.name}</h1>
          {b.tagline && <p className="mt-3 max-w-lg text-lg text-slate-300">{b.tagline}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {b.recruiting && isEnabled('applications') && (
              <Link href="/applications" className="btn-primary px-6 py-3">
                Apply to join
              </Link>
            )}
            {events[0] && (
              <Link href={`/events/${events[0].id}`} className="btn-ghost px-6 py-3">
                Next op briefing
              </Link>
            )}
          </div>
        </div>
        <div className="insignia-in relative mx-auto">
          {b.logoUrl ? <img src={b.logoUrl} alt="" className="h-56 w-56 object-contain" /> : <BattalionInsignia color={b.color} shortName={b.shortName} />}
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <Markdown>{b.description}</Markdown>
        </div>

        <aside className="space-y-6">
          {b.leadership && (
            <div className="card p-6" style={{ boxShadow: `inset 4px 0 0 ${b.color}, inset 0 0 0 1px #2b3643` }}>
              <h2 className="mb-2 font-display text-xl font-extrabold text-white">Leadership</h2>
              <Markdown>{b.leadership}</Markdown>
            </div>
          )}

          {isEnabled('events') && (
            <div>
              <h2 className="mb-3 font-display text-xl font-extrabold text-white">Unit operations</h2>
              <ol className="space-y-1.5">
                {events.length === 0 && <li className="text-muted">Nothing scheduled for this unit.</li>}
                {events.map((e) => (
                  <li key={e.id}>
                    <Link href={`/events/${e.id}`} className="card grid grid-cols-[100px_1fr] items-center gap-4 p-4" style={{ boxShadow: `inset 4px 0 0 ${b.color}, inset 0 0 0 1px #2b3643` }}>
                      <span className="text-center leading-tight">
                        <span className="block font-display text-sm font-bold text-muted"><LocalTime iso={e.startsAt.toISOString()} style="weekday" /></span>
                        <span className="block whitespace-nowrap font-stencil text-xl text-stencil"><LocalTime iso={e.startsAt.toISOString()} style="time" /></span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-lg font-extrabold text-white">{e.title}</span>
                        <span className="block text-sm text-muted">{eventTypeLabel[e.type]}, {e._count.rsvps} going</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {others.length > 0 && (
            <div>
              <h2 className="mb-3 font-display text-xl font-extrabold text-white">Other battalions</h2>
              <div className="flex flex-wrap gap-1.5">
                {others.map((o) => (
                  <Link key={o.slug} href={`/battalions/${o.slug}`} className="pill px-3 py-1 text-sm text-ink" style={{ background: o.color }}>
                    {o.shortName}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
