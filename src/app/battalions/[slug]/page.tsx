/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { isEnabled, requireModule } from '@/lib/modules';
import { eventTypeLabel } from '@/lib/utils';
import Markdown from '@/components/Markdown';
import LocalTime from '@/components/LocalTime';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const b = await db.battalion.findUnique({ where: { slug: params.slug } });
  return b ? { title: b.name, description: b.tagline ?? undefined } : {};
}

export default async function BattalionPage({ params }: { params: { slug: string } }) {
  requireModule('battalions');
  const b = await db.battalion.findUnique({ where: { slug: params.slug } });
  if (!b) notFound();

  const events = isEnabled('events')
    ? await db.event.findMany({
        where: { battalionId: b.id, cancelled: false, startsAt: { gte: new Date() } },
        orderBy: { startsAt: 'asc' },
        take: 5,
      })
    : [];

  return (
    <div>
      <Link href="/battalions" className="text-sm text-muted hover:text-white">← All battalions</Link>
      <header
        className="card mt-4 flex flex-wrap items-center gap-6 p-8"
        style={{ borderTopColor: b.color, borderTopWidth: 4, background: `linear-gradient(135deg, ${b.color}22, transparent 60%)` }}
      >
        {b.logoUrl ? (
          <img src={b.logoUrl} alt="" className="h-28 w-28 object-contain" />
        ) : (
          <div className="grid h-28 w-28 place-items-center rounded font-display text-4xl font-bold" style={{ background: `${b.color}22`, color: b.color }}>
            {b.shortName}
          </div>
        )}
        <div>
          <h1 className="font-display text-5xl font-bold uppercase tracking-wide text-white">{b.name}</h1>
          {b.tagline && <p className="mt-1 text-lg text-slate-300">{b.tagline}</p>}
          <span className={`pill mt-3 ${b.recruiting ? 'bg-emerald-950 text-emerald-300' : 'bg-panel2 text-muted'}`}>
            {b.recruiting ? 'Recruiting' : 'Not recruiting'}
          </span>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Markdown>{b.description}</Markdown>
        </div>
        <aside className="space-y-4">
          {b.leadership && (
            <div className="card p-5">
              <p className="label">Leadership</p>
              <Markdown>{b.leadership}</Markdown>
            </div>
          )}
          {isEnabled('events') && (
            <div className="card p-5">
              <p className="label">Upcoming</p>
              {events.length === 0 && <p className="text-sm text-muted">Nothing scheduled.</p>}
              <ul className="space-y-2">
                {events.map((e) => (
                  <li key={e.id}>
                    <Link href={`/events/${e.id}`} className="block hover:text-white">
                      <span className="text-xs text-muted">{eventTypeLabel[e.type]} · <LocalTime iso={e.startsAt.toISOString()} style="short" /></span>
                      <br />
                      <span className="font-semibold">{e.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {b.recruiting && isEnabled('applications') && (
            <Link href="/applications" className="btn-primary w-full" style={{ background: b.color }}>
              Apply to join
            </Link>
          )}
        </aside>
      </div>
    </div>
  );
}
