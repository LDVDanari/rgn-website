import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { saveDebrief } from '@/actions/debriefs';
import PageHeader from '@/components/PageHeader';
import RichEditor from '@/components/RichEditor';
import LocalTime from '@/components/LocalTime';

export default async function AdminDebriefs({ searchParams }: { searchParams: { event?: string } }) {
  requireModule('events');
  const past = await db.event.findMany({
    where: { startsAt: { lt: new Date() }, cancelled: false },
    orderBy: { startsAt: 'desc' },
    take: 40,
    select: { id: true, title: true, startsAt: true, debriefedAt: true },
  });
  const pickedId = Number(searchParams.event) || past.find((e) => !e.debriefedAt)?.id || past[0]?.id;
  const e = pickedId
    ? await db.event.findUnique({ where: { id: pickedId }, include: { images: { orderBy: { sortOrder: 'asc' } }, rsvps: { include: { user: { select: { id: true, name: true } } }, orderBy: { user: { name: 'asc' } } } } })
    : null;

  return (
    <>
      <PageHeader title="Op debriefs" subtitle="After an op: write the after-action report, add screenshots and mark who showed up." />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <ul className="card max-h-[70vh] divide-y divide-line overflow-y-auto">
          {past.length === 0 && <li className="p-4 text-muted">No finished ops yet.</li>}
          {past.map((p) => (
            <li key={p.id}>
              <Link href={`?event=${p.id}`} className={`block p-3 hover:bg-panel2 ${p.id === pickedId ? 'bg-panel2' : ''}`}>
                <span className="block truncate font-bold text-white">{p.title}</span>
                <span className="flex items-center justify-between text-xs text-muted">
                  <LocalTime iso={p.startsAt.toISOString()} style="date" />
                  {p.debriefedAt ? <span className="text-emerald-400">Debriefed</span> : <span className="text-stencil">Needs debrief</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {e && (
          <form action={saveDebrief} key={e.id} className="card space-y-5 p-6">
            <input type="hidden" name="eventId" value={e.id} />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-extrabold text-white">{e.title}</h2>
              <Link href={`/events/${e.id}`} className="text-sm text-stencil hover:underline">View op page</Link>
            </div>
            <RichEditor name="debrief" label="After-action report" required={false} rows={10} defaultValue={e.debrief ?? ''} placeholder={'## Outcome\nObjectives secured...\n\n## Notable actions\n- ...'} />
            <div>
              <label className="label" htmlFor="images">Screenshots, one per line (image link, optionally “| caption”)</label>
              <textarea id="images" name="images" rows={4} className="input font-mono text-sm" defaultValue={e.images.map((i) => (i.caption ? `${i.url} | ${i.caption}` : i.url)).join('\n')} placeholder="https://i.imgur.com/abc.png | Holding the ridge" />
            </div>
            <fieldset>
              <legend className="label">Attendance ({e.rsvps.length} RSVPs)</legend>
              {e.rsvps.length === 0 ? (
                <p className="text-sm text-muted">Nobody RSVP'd to this op.</p>
              ) : (
                <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
                  {e.rsvps.map((r) => (
                    <label key={r.userId} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="attended" value={r.userId} defaultChecked={r.attended ?? r.status === 'GOING'} />
                      {r.user.name}
                      <span className="text-xs text-muted">({r.status.toLowerCase().replace('_', ' ')})</span>
                    </label>
                  ))}
                </div>
              )}
            </fieldset>
            <button className="btn-primary">Save debrief</button>
          </form>
        )}
      </div>
    </>
  );
}
