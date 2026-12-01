import Link from 'next/link';
import { db } from '@/lib/db';
import { site } from '@/config/site';
import { isEnabled } from '@/lib/modules';
import { excerpt, eventTypeLabel } from '@/lib/utils';
import LocalTime from '@/components/LocalTime';
import HoloEmblem from '@/components/HoloEmblem';
import TypeLine from '@/components/TypeLine';
import DecryptText from '@/components/DecryptText';

export default async function HomePage() {
  const [news, events, battalions] = await Promise.all([
    isEnabled('announcements')
      ? db.announcement.findMany({ orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }], take: 4, include: { author: true } })
      : [],
    isEnabled('events')
      ? db.event.findMany({ where: { startsAt: { gte: new Date(Date.now() - 3 * 3600_000) }, cancelled: false }, orderBy: { startsAt: 'asc' }, take: 4, include: { battalion: true } })
      : [],
    isEnabled('battalions') ? db.battalion.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], take: 8 }) : [],
  ]);

  return (
    <div className="space-y-16">
      {/* Hero: incoming holo-transmission */}
      <section className="card relative grid items-center gap-8 overflow-hidden px-6 py-14 sm:px-12 sm:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgb(var(--accent)/0.22),transparent_55%)]" />
        <div className="holo-grid pointer-events-none absolute inset-x-0 bottom-0 h-48" />
        <div className="relative">
          <p className="min-h-[3.2em] font-mono text-xs tracking-[0.3em] text-term">
            <TypeLine
              lines={[
                `INCOMING TRANSMISSION // ${site.tagline.toUpperCase()}`,
                'THE CLONE WARS ARE NOT OVER. YOUR BATTALION NEEDS YOU.',
                'ALL UNITS: REPORT TO THE VENATOR HANGAR FOR BRIEFING.',
              ]}
            />
          </p>
          <h1 className="holo-flicker mt-4 font-display text-5xl font-bold uppercase leading-none tracking-wide text-white sm:text-7xl">
            <DecryptText text={site.name} speed={35} />
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-300">{site.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={site.discordInvite} target="_blank" rel="noreferrer" className="btn-primary px-6 py-3">
              Join the Discord
            </a>
            {isEnabled('applications') && (
              <Link href="/applications" className="btn-ghost px-6 py-3">
                Apply now
              </Link>
            )}
          </div>
        </div>
        <div className="relative mx-auto hidden w-full max-w-[380px] sm:block">
          <HoloEmblem label={site.shortName} />
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-3">
        {/* News */}
        {isEnabled('announcements') && (
          <section className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="h-section">Latest news</h2>
              <Link href="/announcements" className="text-sm text-muted hover:text-white">All news →</Link>
            </div>
            <div className="stagger space-y-3">
              {news.length === 0 && <p className="card p-6 text-muted">No announcements yet.</p>}
              {news.map((a) => (
                <Link key={a.id} href={`/announcements/${a.slug}`} className="card block p-5 transition hover:border-accent/50">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    {a.pinned && <span className="pill bg-accent/20 text-accent">Pinned</span>}
                    <LocalTime iso={a.createdAt.toISOString()} style="date" /> · {a.author.name}
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold uppercase tracking-wide text-white">{a.title}</h3>
                  <p className="mt-1 text-sm text-slate-400">{excerpt(a.body)}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming ops */}
        {isEnabled('events') && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="h-section">Upcoming ops</h2>
              <Link href="/events" className="text-sm text-muted hover:text-white">Schedule →</Link>
            </div>
            <div className="stagger space-y-3">
              {events.length === 0 && <p className="card p-6 text-muted">Nothing scheduled.</p>}
              {events.map((e) => (
                <Link key={e.id} href={`/events/${e.id}`} className="card block p-4 transition hover:border-accent/50">
                  <span className="pill bg-panel2 text-muted">{eventTypeLabel[e.type]}</span>
                  <h3 className="mt-2 font-display text-lg font-bold uppercase tracking-wide text-white">{e.title}</h3>
                  <p className="text-sm text-accent">
                    <LocalTime iso={e.startsAt.toISOString()} style="short" />
                  </p>
                  {e.battalion && <p className="text-xs text-muted">{e.battalion.name}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Battalions */}
      {isEnabled('battalions') && battalions.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="h-section">Battalions</h2>
            <Link href="/battalions" className="text-sm text-muted hover:text-white">All battalions →</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {battalions.map((b) => (
              <Link
                key={b.id}
                href={`/battalions/${b.slug}`}
                className="card group p-4 transition hover:-translate-y-0.5"
                style={{ borderTopColor: b.color, borderTopWidth: 3 }}
              >
                <p className="font-display text-2xl font-bold" style={{ color: b.color }}>{b.shortName}</p>
                <p className="text-sm text-slate-300">{b.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
