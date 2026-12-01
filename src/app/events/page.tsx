import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { eventTypeLabel } from '@/lib/utils';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';

export const metadata = { title: 'Operations' };

export default async function EventsPage({ searchParams }: { searchParams: { past?: string } }) {
  requireModule('events');
  const past = searchParams.past === '1';
  const cutoff = new Date(Date.now() - 3 * 3600_000);

  const events = await db.event.findMany({
    where: past ? { startsAt: { lt: cutoff } } : { startsAt: { gte: cutoff } },
    orderBy: { startsAt: past ? 'desc' : 'asc' },
    take: 50,
    include: { battalion: true, host: true, _count: { select: { rsvps: { where: { status: 'GOING' } }, images: true } } },
  });

  return (
    <>
      <PageHeader
        title={past ? "Ops archive" : "Operations & events"}
        subtitle={past ? "Finished operations, with after-action reports and screenshots" : "Times are shown in your local timezone"}
        action={
          <div className="flex gap-2">
            <Link href="/events" className={past ? 'btn-ghost' : 'btn-primary'}>Upcoming</Link>
            <Link href="/events?past=1" className={past ? 'btn-primary' : 'btn-ghost'}>Ops archive</Link>
          </div>
        }
      />
      <div className="space-y-3">
        {events.length === 0 && <p className="card p-6 text-muted">{past ? 'No past events.' : 'Nothing scheduled yet.'}</p>}
        {events.map((e) => (
          <Link
            key={e.id}
            href={`/events/${e.id}`}
            className={`card flex flex-wrap items-center gap-4 p-5 transition hover:border-accent/50 ${e.cancelled ? 'opacity-50' : ''}`}
          >
            <div className="w-40 shrink-0 font-display text-lg font-semibold text-accent">
              <LocalTime iso={e.startsAt.toISOString()} style="short" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="pill bg-panel2 text-muted">{eventTypeLabel[e.type]}</span>
                {e.cancelled && <span className="pill bg-red-950 text-red-300">Cancelled</span>}
                {e.debriefedAt && <span className="pill bg-emerald-400 text-ink">Debriefed</span>}
                {e._count.images > 0 && <span className="pill bg-panel2 text-muted">{e._count.images} screenshots</span>}
                {e.battalion && (
                  <span className="pill" style={{ background: `${e.battalion.color}33`, color: e.battalion.color }}>
                    {e.battalion.shortName}
                  </span>
                )}
              </div>
              <h2 className="mt-1 font-display text-xl font-bold uppercase tracking-wide text-white">{e.title}</h2>
              <p className="text-sm text-muted">Hosted by {e.host.name}{e.location ? ` · ${e.location}` : ''}</p>
            </div>
            <div className="text-right text-sm text-muted">
              <span className="font-display text-2xl font-bold text-white">{e._count.rsvps}</span>
              <br />going
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
