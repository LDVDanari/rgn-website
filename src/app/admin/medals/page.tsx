import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { awardMedal, deleteMedal, revokeAward, saveMedal } from '@/actions/medals';
import PageHeader from '@/components/PageHeader';
import MedalBadge from '@/components/MedalBadge';
import LocalTime from '@/components/LocalTime';

const shapes = ['star', 'hex', 'shield', 'disc', 'chevron'];

export default async function AdminMedals() {
  requireModule('medals');
  const user = await getCurrentUser();
  const admin = hasRole(user, 'ADMIN');
  const [medals, recent, ops] = await Promise.all([
    db.medal.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { _count: { select: { awards: true } } } }),
    db.medalAward.findMany({ orderBy: { createdAt: 'desc' }, take: 25, include: { medal: true, user: { select: { id: true, name: true } }, awardedBy: { select: { name: true } } } }),
    db.event.findMany({ where: { startsAt: { lte: new Date(), gte: new Date(Date.now() - 60 * 86400_000) } }, orderBy: { startsAt: 'desc' }, take: 30, select: { id: true, title: true } }),
  ]);

  return (
    <>
      <PageHeader title="Medals" subtitle="Award medals after ops. They appear on Trooper ID cards and service records." />

      <form action={awardMedal} className="card grid gap-4 p-6 sm:grid-cols-2">
        <h2 className="font-display text-xl font-extrabold text-white sm:col-span-2">Award a medal</h2>
        <div>
          <label className="label" htmlFor="medalId">Medal</label>
          <select id="medalId" name="medalId" required className="input">
            {medals.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="recipient">Trooper (exact Steam name or SteamID64)</label>
          <input id="recipient" name="recipient" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="eventId">For operation (optional)</label>
          <select id="eventId" name="eventId" className="input">
            <option value="">None</option>
            {ops.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="citation">Citation (optional)</label>
          <input id="citation" name="citation" maxLength={300} className="input" placeholder="Held the ridge under heavy fire" />
        </div>
        <button className="btn-primary sm:col-span-2 sm:justify-self-start" disabled={!medals.length}>Award medal</button>
      </form>

      <h2 className="h-section mb-4 mt-12">Medal catalog</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {medals.map((m) => (
          <form key={m.id} action={saveMedal} className="card grid grid-cols-[72px_1fr] gap-4 p-5">
            <input type="hidden" name="id" value={m.id} />
            <MedalBadge medal={m} size={84} />
            <div className="space-y-2">
              <input name="name" defaultValue={m.name} className="input" disabled={!admin} />
              <input name="description" defaultValue={m.description} className="input" disabled={!admin} />
              {admin && (
                <div className="flex flex-wrap items-center gap-2">
                  <select name="shape" defaultValue={m.shape} className="input w-28 py-1">{shapes.map((s) => <option key={s}>{s}</option>)}</select>
                  <input name="color" type="color" defaultValue={m.color} title="Medal color" className="h-9 w-10 border border-line bg-bg" />
                  <input name="ribbon" type="color" defaultValue={m.ribbon} title="Ribbon color" className="h-9 w-10 border border-line bg-bg" />
                  <input name="sortOrder" type="hidden" defaultValue={m.sortOrder} />
                  <button className="btn-ghost px-3 py-1 text-xs">Save</button>
                  <button formAction={deleteMedal} className="btn-danger px-3 py-1 text-xs">Delete</button>
                </div>
              )}
              <p className="text-xs text-muted">Awarded {m._count.awards} times</p>
            </div>
          </form>
        ))}
      </div>
      {admin && (
        <form action={saveMedal} className="card mt-3 flex flex-wrap items-end gap-3 p-5">
          <div className="min-w-[160px] flex-1"><label className="label">New medal name</label><input name="name" required className="input" /></div>
          <div className="min-w-[200px] flex-[2]"><label className="label">What it's for</label><input name="description" required className="input" /></div>
          <div><label className="label">Shape</label><select name="shape" className="input">{shapes.map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="label">Medal</label><input name="color" type="color" defaultValue="#e3b23c" className="h-10 w-12 border border-line bg-bg" /></div>
          <div><label className="label">Ribbon</label><input name="ribbon" type="color" defaultValue="#c82634" className="h-10 w-12 border border-line bg-bg" /></div>
          <input type="hidden" name="sortOrder" value={medals.length} />
          <button className="btn-primary">Add medal</button>
        </form>
      )}

      <h2 className="h-section mb-4 mt-12">Recent awards</h2>
      <div className="card divide-y divide-line">
        {recent.length === 0 && <p className="p-5 text-muted">No medals awarded yet.</p>}
        {recent.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-4">
            <MedalBadge medal={a.medal} size={40} />
            <div className="min-w-0 flex-1">
              <p className="text-white"><a href={`/trooper/${a.user.id}`} className="font-bold hover:text-stencil">{a.user.name}</a>, {a.medal.name}</p>
              <p className="text-xs text-muted">by {a.awardedBy.name}, <LocalTime iso={a.createdAt.toISOString()} style="date" />{a.citation ? `: “${a.citation}”` : ''}</p>
            </div>
            {admin && (
              <form action={revokeAward}>
                <input type="hidden" name="id" value={a.id} />
                <button className="btn-danger px-3 py-1 text-xs">Revoke</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
