// Read-only JSON feed for the Discord bot, loading screen, etc.
// GET /api/public/events?limit=10
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isEnabled('events')) return NextResponse.json({ error: 'disabled' }, { status: 404 });
  const limit = Math.min(50, Number(req.nextUrl.searchParams.get('limit')) || 10);

  const events = await db.event.findMany({
    where: { cancelled: false, startsAt: { gte: new Date(Date.now() - 3 * 3600_000) } },
    orderBy: { startsAt: 'asc' },
    take: limit,
    include: { host: { select: { name: true } }, battalion: { select: { name: true, shortName: true, color: true } }, _count: { select: { rsvps: { where: { status: 'GOING' } } } } },
  });

  return NextResponse.json(
    events.map((e) => ({
      id: e.id,
      title: e.title,
      type: e.type,
      startsAt: e.startsAt.toISOString(),
      endsAt: e.endsAt?.toISOString() ?? null,
      location: e.location,
      planet: e.planet,
      host: e.host.name,
      battalion: e.battalion,
      going: e._count.rsvps,
      url: siteUrl(`/events/${e.id}`),
    })),
    { headers: { 'Cache-Control': 'public, max-age=60' } },
  );
}
