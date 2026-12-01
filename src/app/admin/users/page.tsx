import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { setRole, toggleBan } from '@/actions/users';
import PageHeader from '@/components/PageHeader';
import Avatar from '@/components/Avatar';
import LocalTime from '@/components/LocalTime';

export default async function AdminUsers({ searchParams }: { searchParams: { q?: string } }) {
  const me = await requireUser('ADMIN');
  const q = (searchParams.q || '').trim();
  const users = await db.user.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { steamId: { contains: q } }] } : {},
    orderBy: [{ role: 'desc' }, { lastSeen: 'desc' }],
    take: 100,
  });

  return (
    <>
      <PageHeader title="Users & roles" subtitle="STAFF can post news, schedule ops and review applications. ADMIN can do everything." />
      <form className="mb-4">
        <input name="q" defaultValue={q} placeholder="Search by name or SteamID64…" className="input max-w-sm" />
      </form>
      <div className="card divide-y divide-line">
        {users.map((u) => (
          <div key={u.id} className={`flex flex-wrap items-center gap-3 p-4 ${u.banned ? 'opacity-50' : ''}`}>
            <Avatar src={u.avatar} name={u.name} size={36} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-white">{u.name}{u.banned && ' · BANNED'}</p>
              <p className="text-xs text-muted">{u.steamId} · last seen <LocalTime iso={u.lastSeen.toISOString()} style="relative" /></p>
            </div>
            {u.id === me.id ? (
              <span className="pill bg-accent/20 text-accent">{u.role} (you)</span>
            ) : (
              <>
                <form action={setRole} className="flex gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <select name="role" defaultValue={u.role} className="input w-28 py-1">
                    <option>USER</option>
                    <option>STAFF</option>
                    <option>ADMIN</option>
                  </select>
                  <button className="btn-ghost text-xs">Set</button>
                </form>
                <form action={toggleBan}>
                  <input type="hidden" name="id" value={u.id} />
                  <button className="btn-danger text-xs">{u.banned ? 'Unban' : 'Ban'}</button>
                </form>
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
