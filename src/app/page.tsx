import Link from 'next/link';
import { db } from '@/lib/db';
import { site } from '@/config/site';
import { isEnabled } from '@/lib/modules';
import { excerpt, eventTypeLabel } from '@/lib/utils';
import LocalTime from '@/components/LocalTime';
import Countdown from '@/components/Countdown';
import BattalionStripes from '@/components/BattalionStripes';
import ChatBox from '@/components/ChatBox';
import { getCurrentUser, hasRole } from '@/lib/session';

export default async function HomePage() {
  const soon = new Date(Date.now() - 3 * 3600_000);
  const [news, events, battalions] = await Promise.all([
    isEnabled('announcements')
      ? db.announcement.findMany({ orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }], take: 4, include: { author: true } })
      : [],
    isEnabled('events')
      ? db.event.findMany({
          where: { startsAt: { gte: soon }, cancelled: false },
          orderBy: { startsAt: 'asc' },
          take: 5,
          include: { battalion: true, _count: { select: { rsvps: { where: { status: 'GOING' } } } } },
        })
      : [],
    isEnabled('battalions') ? db.battalion.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }) : [],
  ]);
  const next = events.find((e) => e.startsAt.getTime() > Date.now()) ?? events[0];
  const user = await getCurrentUser();

  return (
    <div className="space-y-16">
      {/* Hero: armor plate (name) locks against a visor panel (next deployment) */}
      <section className="hero-anim grid gap-2 lg:grid-cols-[1.15fr_1fr]">
        <div className="hero-plate-l plate-seams chamfer flex flex-col justify-between p-7 text-ink sm:p-10">
          <div>
            <h1 className="stencil-in font-stencil text-[clamp(4rem,11vw,8.5rem)] leading-[0.85]">RANCOR</h1>
            <p className="mt-2 font-display text-xl font-bold tracking-[0.2em] text-ink/70 sm:text-2xl">GAMING NETWORK</p>
          </div>
          <div className="mt-10">
            <p className="max-w-md text-lg text-ink/80">{site.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.discordInvite} target="_blank" rel="noreferrer" className="btn-primary px-6 py-3">
                Join the Discord
              </a>
              {user ? (
                <Link href="/deck" className="btn-armor px-6 py-3">
                  Open your command deck
                </Link>
              ) : (
                isEnabled('applications') && (
                  <Link href="/applications" className="btn-armor px-6 py-3">
                    Apply to serve
                  </Link>
                )
              )}
            </div>
          </div>
        </div>

        <div className="hero-plate-r chamfer relative overflow-hidden bg-[#0b0f14] p-7 sm:p-10" style={{ boxShadow: 'inset 0 0 0 1px #2b3643' }}>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_100%_0%,rgb(95_212_255/0.14),transparent_60%)]" />
          <div className="visor-on relative flex h-full flex-col">
            {isEnabled('events') && next ? (
              <>
                <p className="flex items-center gap-2 font-display text-sm font-bold text-term">
                  <span className="live-dot h-2 w-2 rounded-full bg-term" /> Next deployment
                </p>
                <p className="mt-3 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">{next.title}</p>
                <p className="mt-1 text-muted">
                  {eventTypeLabel[next.type]}
                  {next.battalion ? `, led by the ${next.battalion.name}` : ', all battalions'}
                </p>
                <div className="my-8">
                  <Countdown iso={next.startsAt.toISOString()} />
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <p className="text-sm text-muted">
                    <span className="font-bold text-white">{next._count.rsvps}</span> troopers going, <LocalTime iso={next.startsAt.toISOString()} style="short" />
                  </p>
                  <Link href={`/events/${next.id}`} className="btn-primary">
                    Read the briefing
                  </Link>
                </div>
              </>
            ) : (
              <div className="my-auto">
                <p className="font-display text-sm font-bold text-term">Next deployment</p>
                <p className="mt-3 font-display text-3xl font-extrabold text-white">No operations scheduled yet</p>
                <p className="mt-2 text-muted">Command posts new ops here. Check the Discord for what&apos;s coming.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Battalions */}
      {isEnabled('battalions') && battalions.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="h-section">Choose your battalion</h2>
            <Link href="/battalions" className="font-display font-bold text-stencil hover:underline">
              All battalions
            </Link>
          </div>
          <BattalionStripes
            battalions={battalions.map((b) => ({ id: b.id, slug: b.slug, name: b.name, shortName: b.shortName, tagline: b.tagline, color: b.color, recruiting: b.recruiting }))}
          />
        </section>
      )}

      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        {/* News */}
        {isEnabled('announcements') && (
          <section>
            <div className="mb-5 flex items-end justify-between">
              <h2 className="h-section">From command</h2>
              <Link href="/announcements" className="font-display font-bold text-stencil hover:underline">All news</Link>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {news.length === 0 && <p className="py-6 text-muted">No announcements yet.</p>}
              {news.map((a, i) => (
                <Link key={a.id} href={`/announcements/${a.slug}`} className="group block py-5">
                  <p className="text-sm text-muted">
                    {a.pinned && <span className="pill mr-2 bg-accent text-white">Pinned</span>}
                    <LocalTime iso={a.createdAt.toISOString()} style="date" />, {a.author.name}
                  </p>
                  <h3 className={`mt-1 font-display font-extrabold leading-tight text-white group-hover:text-stencil ${i === 0 ? 'text-3xl' : 'text-2xl'}`}>{a.title}</h3>
                  {i === 0 && <p className="mt-2 text-slate-400">{excerpt(a.body, 220)}</p>}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Ops schedule */}
        {isEnabled('events') && (
          <section>
            <div className="mb-5 flex items-end justify-between">
              <h2 className="h-section">Ops schedule</h2>
              <Link href="/events" className="font-display font-bold text-stencil hover:underline">Full schedule</Link>
            </div>
            <ol className="space-y-1.5">
              {events.length === 0 && <li className="text-muted">Nothing scheduled.</li>}
              {events.map((e) => (
                <li key={e.id}>
                  <Link
                    href={`/events/${e.id}`}
                    className="card grid grid-cols-[100px_1fr] items-center gap-4 p-4"
                    style={{ boxShadow: `inset 4px 0 0 ${e.battalion?.color ?? '#e3b23c'}, inset 0 0 0 1px #2b3643` }}
                  >
                    <span className="text-center leading-tight">
                      <span className="block font-display text-sm font-bold text-muted"><LocalTime iso={e.startsAt.toISOString()} style="weekday" /></span>
                      <span className="block whitespace-nowrap font-stencil text-xl text-stencil"><LocalTime iso={e.startsAt.toISOString()} style="time" /></span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-display text-lg font-extrabold text-white">{e.title}</span>
                      <span className="block text-sm text-muted">
                        {eventTypeLabel[e.type]}
                        {e.battalion ? `, ${e.battalion.shortName}` : ''}, {e._count.rsvps} going
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {isEnabled('chat') && (
        <section className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="self-center">
            <h2 className="h-section">Open comms</h2>
            <p className="mt-2 max-w-sm text-slate-400">Talk with troopers on the site right now. Keep it friendly, and take serious issues to a ticket on Discord.</p>
          </div>
          <ChatBox signedIn={!!user} staff={hasRole(user, 'STAFF')} />
        </section>
      )}
    </div>
  );
}
