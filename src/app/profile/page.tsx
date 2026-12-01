import Link from 'next/link';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { isEnabled } from '@/lib/modules';
import { setHomeBattalion } from '@/actions/profile';
import PageHeader from '@/components/PageHeader';
import TrooperCard from '@/components/TrooperCard';

export const metadata = { title: 'Your ID card' };

export default async function ProfilePage() {
  const me = await requireUser();
  const [user, battalions] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: me.id }, include: { battalion: { select: { name: true, shortName: true, color: true } }, medals: { include: { medal: true }, orderBy: { createdAt: 'desc' } } } }),
    isEnabled('battalions') ? db.battalion.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }) : [],
  ]);

  return (
    <>
      <PageHeader title="Your ID card" subtitle="Your name and avatar come from Steam. Pick the battalion shown on your card." />
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_320px]">
        <TrooperCard user={{ ...user, medals: user.medals.map((a) => a.medal) }} />
        <div className="space-y-4">
          {battalions.length > 0 && (
            <form action={setHomeBattalion} className="card space-y-3 p-5">
              <label className="label" htmlFor="battalionId">Home battalion</label>
              <select id="battalionId" name="battalionId" defaultValue={user.battalionId ?? ''} className="input">
                <option value="">Unassigned</option>
                {battalions.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <button className="btn-primary w-full">Save to my card</button>
            </form>
          )}
          <Link href={`/trooper/${user.id}`} className="btn-ghost w-full">
            Open shareable card
          </Link>
        </div>
      </div>
    </>
  );
}
