// Comms strip under the navbar: next op + latest news, scrolling.
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import { eventTypeLabel } from '@/lib/utils';
import { site } from '@/config/site';

export default async function CommsTicker() {
  const items: string[] = [];
  try {
    if (isEnabled('events')) {
      const next = await db.event.findFirst({
        where: { cancelled: false, startsAt: { gte: new Date() } },
        orderBy: { startsAt: 'asc' },
      });
      if (next) {
        const hrs = Math.round((next.startsAt.getTime() - Date.now()) / 3600_000);
        const when = hrs < 1 ? 'starting now' : hrs < 48 ? `in ${hrs} hours` : `in ${Math.round(hrs / 24)} days`;
        const type = eventTypeLabel[next.type] ?? 'Event';
        items.push(`${next.title.toLowerCase().startsWith(type.toLowerCase()) ? next.title : `${type}: ${next.title}`}, ${when}`);
      }
    }
    if (isEnabled('announcements')) {
      const news = await db.announcement.findFirst({ orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }] });
      if (news) items.push(`News: ${news.title}`);
    }
  } catch {
    // DB unavailable: the strip shows the defaults.
  }
  items.push(`${site.name}: ${site.tagline}`);

  const row = items.map((t, i) => (
    <span key={i} className="mx-10 inline-block">
      {t}
    </span>
  ));

  return (
    <div className="ticker relative overflow-hidden bg-ink py-1.5 font-mono text-[12px] text-term/80">
      <div className="absolute left-0 top-0 z-10 flex h-full items-center gap-2 bg-ink pl-4 pr-4 text-term">
        <span className="live-dot h-2 w-2 rounded-full bg-term" /> Comms
      </div>
      <div className="ticker-track whitespace-nowrap pl-28">
        {row}
        <span aria-hidden>{row}</span>
      </div>
    </div>
  );
}
