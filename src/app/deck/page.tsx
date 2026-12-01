// Personal command deck: everything that matters to the signed-in trooper.
import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { isEnabled } from '@/lib/modules';
import { eventTypeLabel } from '@/lib/utils';
import { ctNumber, clearance } from '@/lib/trooper';
import Countdown from '@/components/Countdown';
import LocalTime from '@/components/LocalTime';
import TrooperCard from '@/components/TrooperCard';
import MedalBadge from '@/components/MedalBadge';

export const metadata = { title: 'Command deck' };

const statusStyle = { PENDING: 'bg-amber-400 text-ink', ACCEPTED: 'bg-emerald-400 text-ink', DENIED: 'bg-red-400 text-ink' } as const;

export default async function DeckPage() {
  const me = await requireUser();
  const now = new Date();

  const [user, rsvps, threads, apps, notes, opsCount] = await Promise.all([
    db.user.findUniqueOrThrow({
      where: { id: me.id },
      include: { battalion: { select: { name: true, shortName: true, color: true } }, medals: { include: { medal: true }, orderBy: { createdAt: 'desc' } } },
    }),
    isEnabled('events')
      ? db.eventRsvp.findMany({
          where: { userId: me.id, status: { in: ['GOING', 'MAYBE'] }, event: { startsAt: { gte: new Date(now.getTime() - 3 * 3600_000) }, cancelled: false } },
          include: { event: { include: { battalion: { select: { shortName: true, color: true } }, _count: { select: { rsvps: { where: { status: 'GOING' } } } } } } },
          orderBy: { event: { startsAt: 'asc' } },
          take: 6,
        })
      : [],
    isEnabled('forums')
      ? db.forumThread.findMany({
          where: { posts: { some: { authorId: me.id } } },
          orderBy: { lastPostAt: 'desc' },
          take: 6,
          include: { posts: { orderBy: { createdAt: 'desc' }, take: 1, include: { author: { select: { name: true, id: true } } } }, _count: { select: { posts: true } } },
        })
      : [],
    isEnabled('applications') ? db.application.findMany({ where: { userId: me.id }, orderBy: { createdAt: 'desc' }, take: 5, include: { form: { select: { name: true } } } }) : [],
    isEnabled('notifications') ? db.notification.findMany({ where: { userId: me.id }, orderBy: { createdAt: 'desc' }, take: 6 }) : [],
    db.eventRsvp.count({ where: { userId: me.id, attended: true } }),
  ]);

  const next = rsvps.find((r) => r.status === 'GOING' && r.event.startsAt > now)?.event;
  const c = clearance[user.role];

  return (
    <div className="space-y-10">
      {/* Greeting plate */}
      <section className="plate-seams chamfer flex flex-wrap items-end justify-between gap-6 px-6 py-7 text-ink sm:px-10">
        <div>
          <p className="font-display text-sm font-bold text-ink/60">Command deck</p>
          <h1 className="font-stencil text-4xl leading-none sm:text-6xl">Welcome back, {user.name}</h1>
          <p className="mt-2 text-ink/70">
            {ctNumber(user.steamId)} · {c.level} {c.label} · {user.battalion?.name ?? 'No home battalion set'}
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="font-stencil text-4xl leading-none">{opsCount}</p>
            <p className="font-display text-xs font-bold text-ink/60">ops attended</p>
          </div>
          <div>
            <p className="font-stencil text-4xl leading-none">{user.medals.length}</p>
            <p className="font-display text-xs font-bold text-ink/60">medals</p>
          </div>
          <div>
            <p className="font-stencil text-4xl leading-none">{rsvps.length}</p>
            <p className="font-display text-xs font-bold text-ink/60">upcoming</p>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] [&>*]:min-w-0">
        <div className="space-y-8">
          {/* Next deployment */}
          {isEnabled('events') && (
            <section className="chamfer relative overflow-hidden bg-[#0b0f14] p-7" style={{ boxShadow: 'inset 0 0 0 1px #2b3643, inset 0 4px 0 #e3b23c' }}>
              {next ? (
                <>
                  <p className="font-display text-sm font-bold text-stencil">Your next deployment</p>
                  <Link href={`/events/${next.id}`} className="mt-2 block font-display text-3xl font-extrabold text-white hover:text-stencil">{next.title}</Link>
                  <p className="text-muted">{eventTypeLabel[next.type]}{next.battalion ? `, ${next.battalion.shortName}` : ''}, {next._count.rsvps} going</p>
                  <div className="mt-6">
                    <Countdown iso={next.startsAt.toISOString()} />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-sm font-bold text-stencil">Your next deployment</p>
                  <p className="mt-2 font-display text-2xl font-extrabold text-white">You haven&apos;t signed up for an op yet</p>
                  <Link href="/events" className="btn-primary mt-5">See the ops schedule</Link>
                </>
              )}
            </section>
          )}

          {/* RSVPs */}
          {rsvps.length > 0 && (
            <section>
              <h2 className="h-section mb-4">Your RSVPs</h2>
              <ol className="space-y-1.5">
                {rsvps.map((r) => (
                  <li key={r.eventId}>
                    <Link href={`/events/${r.eventId}`} className="card grid grid-cols-[100px_1fr_auto] items-center gap-4 p-4" style={{ boxShadow: `inset 4px 0 0 ${r.event.battalion?.color ?? '#e3b23c'}, inset 0 0 0 1px #2b3643` }}>
                      <span className="text-center leading-tight">
                        <span className="block font-display text-sm font-bold text-muted"><LocalTime iso={r.event.startsAt.toISOString()} style="weekday" /></span>
                        <span className="block whitespace-nowrap font-stencil text-xl text-stencil"><LocalTime iso={r.event.startsAt.toISOString()} style="time" /></span>
                      </span>
                      <span className="min-w-0 truncate font-display text-lg font-extrabold text-white">{r.event.title}</span>
                      <span className={`pill ${r.status === 'GOING' ? 'bg-emerald-400 text-ink' : 'bg-panel2 text-muted'}`}>{r.status === 'GOING' ? 'Going' : 'Maybe'}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Threads */}
          {isEnabled('forums') && (
            <section>
              <h2 className="h-section mb-4">Your threads</h2>
              {threads.length === 0 ? (
                <p className="text-muted">You haven&apos;t posted yet. <Link href="/forums" className="text-stencil hover:underline">Visit the forums</Link>.</p>
              ) : (
                <ul className="card divide-y divide-line">
                  {threads.map((t) => {
                    const last = t.posts[0];
                    const newReply = last && last.author.id !== me.id;
                    return (
                      <li key={t.id}>
                        <Link href={`/forums/thread/${t.id}${last ? `#post-${last.id}` : ''}`} className="flex items-center gap-3 p-4 hover:bg-panel2">
                          {newReply && <span className="h-2 w-2 shrink-0 rounded-full bg-term" aria-label="New reply" />}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-bold text-white">{t.title}</span>
                            <span className="block text-xs text-muted">Last post by {last?.author.name}, <LocalTime iso={t.lastPostAt.toISOString()} style="relative" /></span>
                          </span>
                          <span className="text-sm text-muted">{t._count.posts - 1} replies</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-8">
          <div>
            <TrooperCard user={{ ...user, medals: user.medals.map((a) => a.medal), opsAttended: opsCount }} />
            <div className="mt-3 flex justify-center gap-4 text-sm">
              <Link href="/profile" className="text-stencil hover:underline">Change home battalion</Link>
              <Link href={`/trooper/${user.id}`} className="text-stencil hover:underline">Service record</Link>
            </div>
          </div>

          {user.medals.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-extrabold text-white">Latest decorations</h2>
              <div className="flex flex-wrap gap-3">
                {user.medals.slice(0, 6).map((a) => (
                  <span key={a.id} title={a.medal.name}>
                    <MedalBadge medal={a.medal} size={64} />
                  </span>
                ))}
              </div>
            </section>
          )}

          {notes.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-extrabold text-white">Recent comms</h2>
              <ul className="card divide-y divide-line">
                {notes.map((n) => (
                  <li key={n.id}>
                    <Link href={n.url} className={`block p-3 text-sm hover:bg-panel2 ${n.read ? 'text-slate-400' : 'text-white'}`}>
                      {n.title}
                      <span className="block text-xs text-muted"><LocalTime iso={n.createdAt.toISOString()} style="relative" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {apps.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-extrabold text-white">Applications</h2>
              <ul className="card divide-y divide-line">
                {apps.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                    <span className="text-white">{a.form.name}</span>
                    <span className={`pill ${statusStyle[a.status]}`}>{a.status.toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
