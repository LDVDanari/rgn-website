import Link from 'next/link';
import { db } from '@/lib/db';
import { isEnabled, requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { cancelEvent, createEvent, deleteEvent } from '@/actions/events';
import { eventTypeLabel } from '@/lib/utils';
import { planets } from '@/config/galaxy';
import PageHeader from '@/components/PageHeader';
import MarkdownField from '@/components/MarkdownField';
import TzOffsetInput from '@/components/TzOffsetInput';
import LocalTime from '@/components/LocalTime';

export default async function AdminEvents() {
  requireModule('events');
  const user = await getCurrentUser();
  const admin = hasRole(user, 'ADMIN');
  const [events, battalions] = await Promise.all([
    db.event.findMany({
      where: { startsAt: { gte: new Date(Date.now() - 7 * 86400_000) } },
      orderBy: { startsAt: 'asc' },
      include: { _count: { select: { rsvps: { where: { status: 'GOING' } } } } },
    }),
    isEnabled('battalions') ? db.battalion.findMany({ orderBy: { name: 'asc' } }) : [],
  ]);
  const discord = !!process.env.DISCORD_EVENTS_WEBHOOK;

  return (
    <>
      <PageHeader title="Events & operations" subtitle="Times you enter are in your own timezone" />
      <form action={createEvent} className="card grid gap-4 p-6 sm:grid-cols-2">
        <TzOffsetInput />
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={150} className="input" placeholder="Operation: Siege of Mandalore" />
        </div>
        <div>
          <label className="label" htmlFor="type">Type</label>
          <select id="type" name="type" className="input">
            {Object.entries(eventTypeLabel).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="battalionId">Battalion (optional)</label>
          <select id="battalionId" name="battalionId" className="input">
            <option value="">Server-wide</option>
            {battalions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="startsAt">Starts</label>
          <input id="startsAt" name="startsAt" type="datetime-local" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="endsAt">Ends (optional)</label>
          <input id="endsAt" name="endsAt" type="datetime-local" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="planet">Planet on the galaxy map (optional)</label>
          <select id="planet" name="planet" className="input">
            <option value="">Not on the map</option>
            {planets.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="location">Location (optional)</label>
          <input id="location" name="location" maxLength={120} className="input" placeholder="Main server · Venator hangar" />
        </div>
        <div className="sm:col-span-2">
          <MarkdownField name="description" label="Briefing" rows={10} placeholder={'## Objectives\n- Secure the landing zone\n- ...'} />
        </div>
        <div className="flex flex-wrap gap-5 text-sm sm:col-span-2">
          <label className={`flex items-center gap-2 ${discord ? '' : 'opacity-40'}`}>
            <input type="checkbox" name="postToDiscord" defaultChecked={discord} disabled={!discord} /> Announce on Discord
          </label>
          <label className={`flex items-center gap-2 ${discord && process.env.DISCORD_PING_ROLE_ID ? '' : 'opacity-40'}`}>
            <input type="checkbox" name="ping" disabled={!discord || !process.env.DISCORD_PING_ROLE_ID} /> Ping role
          </label>
        </div>
        <button className="btn-primary sm:col-span-2 sm:justify-self-start">Schedule</button>
      </form>

      <h2 className="h-section mb-3 mt-10">Scheduled</h2>
      <div className="card divide-y divide-line">
        {events.length === 0 && <p className="p-5 text-muted">Nothing scheduled.</p>}
        {events.map((e) => (
          <div key={e.id} className={`flex flex-wrap items-center gap-3 p-4 ${e.cancelled ? 'opacity-50' : ''}`}>
            <div className="min-w-0 flex-1">
              <Link href={`/events/${e.id}`} className="font-semibold text-white hover:text-accent">{e.title}</Link>
              <p className="text-xs text-muted">
                {eventTypeLabel[e.type]} · <LocalTime iso={e.startsAt.toISOString()} style="short" /> · {e._count.rsvps} going
                {e.cancelled && ' · CANCELLED'}
              </p>
            </div>
            {!e.cancelled && (
              <form action={cancelEvent} className="flex items-center gap-2">
                <input type="hidden" name="id" value={e.id} />
                {discord && <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" name="notify" defaultChecked /> notify</label>}
                <button className="btn-ghost text-xs">Cancel</button>
              </form>
            )}
            {admin && (
              <form action={deleteEvent}>
                <input type="hidden" name="id" value={e.id} />
                <button className="btn-danger text-xs">Delete</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
