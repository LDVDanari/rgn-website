// Sends "op starting soon" reminders to everyone marked Going.
// Call every 5 minutes from a Coolify scheduled task:
//   curl -fsS "https://your-site/api/cron/reminders?key=$CRON_SECRET"
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { notify } from '@/lib/notify';
import { eventTypeLabel } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const LEAD_MINUTES = 30;

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.nextUrl.searchParams.get('key') !== secret) return NextResponse.json({ ok: false }, { status: 401 });

  const now = new Date();
  const soon = new Date(now.getTime() + LEAD_MINUTES * 60_000);
  const events = await db.event.findMany({
    where: { cancelled: false, startsAt: { gt: now, lte: soon } },
    include: { rsvps: { where: { status: 'GOING', remindedAt: null }, select: { userId: true } } },
  });

  let sent = 0;
  for (const e of events) {
    const ids = e.rsvps.map((r) => r.userId);
    if (!ids.length) continue;
    const mins = Math.max(1, Math.round((e.startsAt.getTime() - now.getTime()) / 60_000));
    await notify(ids, 'reminder', `${eventTypeLabel[e.type] ?? 'Op'} "${e.title}" starts in ${mins} minutes`, `/events/${e.id}`);
    await db.eventRsvp.updateMany({ where: { eventId: e.id, userId: { in: ids } }, data: { remindedAt: now } });
    sent += ids.length;
  }
  return NextResponse.json({ ok: true, events: events.length, sent });
}
