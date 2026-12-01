import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { ctNumber } from '@/lib/trooper';
import { site } from '@/config/site';
import TrooperCard from '@/components/TrooperCard';
import CopyLink from '@/components/CopyLink';
import MedalBadge from '@/components/MedalBadge';
import LocalTime from '@/components/LocalTime';
import { eventTypeLabel } from '@/lib/utils';

async function load(id: string) {
  const n = Number(id);
  if (!n) return null;
  return db.user.findUnique({
    where: { id: n },
    include: {
      battalion: { select: { name: true, shortName: true, color: true } },
      medals: { orderBy: { createdAt: 'desc' }, include: { medal: true, event: { select: { id: true, title: true } }, awardedBy: { select: { name: true } } } },
    },
  });
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const u = await load(params.id);
  if (!u || u.banned) return {};
  const title = `${ctNumber(u.steamId)} ${u.name}`;
  const description = `${u.battalion?.name ?? 'Unassigned'} · ${site.name}`;
  return { title, description, openGraph: { title, description }, twitter: { card: 'summary_large_image' } };
}

export default async function TrooperPage({ params }: { params: { id: string } }) {
  const [u, me] = await Promise.all([load(params.id), getCurrentUser()]);
  if (!u || u.banned) notFound();
  const mine = me?.id === u.id;
  const ops = await db.eventRsvp.findMany({
    where: { userId: u.id, OR: [{ attended: true }, { attended: null, status: 'GOING', event: { startsAt: { lt: new Date() }, cancelled: false } }] },
    orderBy: { event: { startsAt: 'desc' } },
    take: 12,
    include: { event: { select: { id: true, title: true, type: true, startsAt: true } } },
  });
  const opsCount = await db.eventRsvp.count({ where: { userId: u.id, attended: true } });

  return (
    <div className="py-6">
      <div className="card-drop">
        <TrooperCard user={{ ...u, medals: u.medals.map((a) => a.medal), opsAttended: opsCount }} />
      </div>
      <div className="mx-auto mt-8 flex max-w-[520px] flex-wrap items-center justify-center gap-3">
        <CopyLink label="Copy card link" />
        {mine && (
          <Link href="/profile" className="btn-ghost">
            Change battalion
          </Link>
        )}
      </div>
      <p className="mx-auto mt-4 max-w-[520px] text-center text-sm text-muted">
        Paste the link in Discord and it shows up as a card.
      </p>

      <section className="mx-auto mt-14 max-w-4xl">
        <h2 className="h-section mb-5">Service record</h2>
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h3 className="mb-3 font-display text-lg font-extrabold text-white">Decorations</h3>
            {u.medals.length === 0 ? (
              <p className="text-muted">No medals yet. Show up to ops and they will come.</p>
            ) : (
              <ul className="space-y-2">
                {u.medals.map((a) => (
                  <li key={a.id} className="card flex items-center gap-4 p-4">
                    <MedalBadge medal={a.medal} size={56} />
                    <div className="min-w-0">
                      <p className="font-display text-lg font-extrabold text-white">{a.medal.name}</p>
                      <p className="text-sm text-slate-400">{a.citation ?? a.medal.description}</p>
                      <p className="text-xs text-muted">
                        <LocalTime iso={a.createdAt.toISOString()} style="date" />, by {a.awardedBy.name}
                        {a.event && (
                          <>
                            {' '}for <Link href={`/events/${a.event.id}`} className="text-stencil hover:underline">{a.event.title}</Link>
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="mb-3 font-display text-lg font-extrabold text-white">Deployments</h3>
            {ops.length === 0 ? (
              <p className="text-muted">No deployments on record yet.</p>
            ) : (
              <ol className="relative space-y-3 border-l border-line pl-5">
                {ops.map((r) => (
                  <li key={r.eventId} className="relative">
                    <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full bg-stencil" />
                    <Link href={`/events/${r.event.id}`} className="block font-bold text-white hover:text-stencil">{r.event.title}</Link>
                    <span className="text-xs text-muted">{eventTypeLabel[r.event.type]}, <LocalTime iso={r.event.startsAt.toISOString()} style="date" /></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
