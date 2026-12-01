import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser } from '@/lib/session';
import { eventTypeLabel, excerpt } from '@/lib/utils';
import { rsvp } from '@/actions/events';
import Markdown from '@/components/Markdown';
import LocalTime from '@/components/LocalTime';
import Avatar from '@/components/Avatar';
import BriefingPlayer from '@/components/BriefingPlayer';
import Gallery from '@/components/Gallery';
import { planetByKey } from '@/config/galaxy';

export async function generateMetadata({ params }: { params: { id: string } }) {
  const e = await db.event.findUnique({ where: { id: Number(params.id) || 0 } });
  return e ? { title: e.title, description: excerpt(e.description, 160) } : {};
}

const choices = [
  { status: 'GOING', label: 'Going' },
  { status: 'MAYBE', label: 'Maybe' },
  { status: 'NOT_GOING', label: "Can't make it" },
] as const;

export default async function EventPage({ params }: { params: { id: string } }) {
  requireModule('events');
  const id = Number(params.id);
  if (!id) notFound();

  const [e, user] = await Promise.all([
    db.event.findUnique({
      where: { id },
      include: { host: true, battalion: true, images: { orderBy: { sortOrder: 'asc' } }, rsvps: { include: { user: true }, orderBy: { updatedAt: 'asc' } } },
    }),
    getCurrentUser(),
  ]);
  if (!e) notFound();

  const mine = user ? e.rsvps.find((r) => r.userId === user.id)?.status : undefined;
  const going = e.rsvps.filter((r) => r.status === 'GOING');
  const maybe = e.rsvps.filter((r) => r.status === 'MAYBE');
  const isPast = e.startsAt.getTime() < Date.now() - 3 * 3600_000;
  const planet = e.planet ? planetByKey[e.planet] : null;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <article className="lg:col-span-2">
        <Link href="/events" className="font-display font-bold text-stencil hover:underline">All operations</Link>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {e.cancelled && <span className="pill bg-red-950 text-red-300">Cancelled</span>}
          {e.battalion && (
            <Link href={`/battalions/${e.battalion.slug}`} className="pill text-ink" style={{ background: e.battalion.color }}>
              {e.battalion.name}
            </Link>
          )}
          {planet && (
            <Link href="/map" className="pill bg-panel2 text-slate-200">
              {planet.name}, {planet.region}
            </Link>
          )}
        </div>
        <div className="mt-4">
          <BriefingPlayer eventId={e.id} title={e.title} kicker={`${eventTypeLabel[e.type]} briefing`}>
            <Markdown>{e.description}</Markdown>
          </BriefingPlayer>
        </div>

        {(e.debrief || e.images.length > 0) && (
          <section id="debrief" className="mt-14 scroll-mt-28">
            <div className="hazard mb-6 h-1.5" aria-hidden />
            <p className="font-display text-sm font-bold text-stencil">After-action report</p>
            <h2 className="mt-1 font-stencil text-4xl leading-none text-white">Debrief</h2>
            {e.debrief && (
              <div className="mt-6">
                <Markdown>{e.debrief}</Markdown>
              </div>
            )}
            {e.images.length > 0 && (
              <div className="mt-8">
                <Gallery images={e.images.map((i) => ({ url: i.url, caption: i.caption }))} />
              </div>
            )}
          </section>
        )}
      </article>

      <aside className="briefing-aside space-y-4">
        <div className="card space-y-3 p-5 text-sm">
          <div>
            <p className="label">When</p>
            <p className="text-white"><LocalTime iso={e.startsAt.toISOString()} /></p>
            {e.endsAt && <p className="text-muted">until <LocalTime iso={e.endsAt.toISOString()} style="short" /></p>}
          </div>
          {e.location && (
            <div>
              <p className="label">Location</p>
              <p className="text-white">{e.location}</p>
            </div>
          )}
          <div>
            <p className="label">Host</p>
            <p className="flex items-center gap-2 text-white"><Avatar src={e.host.avatar} name={e.host.name} size={22} /> {e.host.name}</p>
          </div>
        </div>

        {!e.cancelled && !isPast && (
          <div className="card p-5">
            <p className="label">Your RSVP</p>
            {user ? (
              <div className="mt-2 grid grid-cols-3 gap-2">
                {choices.map((c) => (
                  <form key={c.status} action={rsvp}>
                    <input type="hidden" name="eventId" value={e.id} />
                    <input type="hidden" name="status" value={c.status} />
                    <button className={`${mine === c.status ? 'btn-primary' : 'btn-ghost'} w-full px-2 text-xs`}>{c.label}</button>
                  </form>
                ))}
              </div>
            ) : (
              <Link href="/login" className="btn-primary mt-2 w-full">Sign in to RSVP</Link>
            )}
          </div>
        )}

        {e.debriefedAt && (
          <div className="card p-5" style={{ boxShadow: 'inset 4px 0 0 #34d399, inset 0 0 0 1px #2b3643' }}>
            <p className="label">Attended ({e.rsvps.filter((r) => r.attended).length})</p>
            <p className="text-sm text-slate-300">{e.rsvps.filter((r) => r.attended).map((r) => r.user.name).join(', ') || 'Not recorded'}</p>
          </div>
        )}

        <div className="card p-5">
          <p className="label">Going ({going.length})</p>
          <ul className="mt-2 space-y-2">
            {going.map((r) => (
              <li key={r.userId} className="flex items-center gap-2 text-sm"><Avatar src={r.user.avatar} name={r.user.name} size={22} /> {r.user.name}</li>
            ))}
            {going.length === 0 && <li className="text-sm text-muted">No one yet.</li>}
          </ul>
          {maybe.length > 0 && (
            <>
              <p className="label mt-4">Maybe ({maybe.length})</p>
              <p className="text-sm text-muted">{maybe.map((r) => r.user.name).join(', ')}</p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
