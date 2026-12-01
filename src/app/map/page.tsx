import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { planets } from '@/config/galaxy';
import PageHeader from '@/components/PageHeader';
import HoloMap, { type MapOp } from '@/components/HoloMap';

export const metadata = { title: 'Galaxy map' };

export default async function MapPage() {
  requireModule('events');
  const events = await db.event.findMany({
    where: { cancelled: false, planet: { not: null }, startsAt: { gte: new Date(Date.now() - 3 * 3600_000) } },
    orderBy: { startsAt: 'asc' },
    take: 100,
    include: { battalion: { select: { shortName: true, color: true } }, _count: { select: { rsvps: { where: { status: 'GOING' } } } } },
  });
  const ops: MapOp[] = events.map((e) => ({
    id: e.id,
    title: e.title,
    type: e.type,
    startsAt: e.startsAt.toISOString(),
    planet: e.planet!,
    battalion: e.battalion,
    going: e._count.rsvps,
  }));

  return (
    <>
      <PageHeader title="Galaxy map" subtitle="Where the Grand Army deploys next. Planets with upcoming ops glow yellow." />
      <HoloMap planets={planets} ops={ops} />
    </>
  );
}
