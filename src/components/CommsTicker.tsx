// Scrolling HoloNet ticker under the navbar: next op + latest news.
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
        const when = hrs < 1 ? 'STARTING NOW' : hrs < 48 ? `T-MINUS ${hrs}H` : `T-MINUS ${Math.round(hrs / 24)}D`;
        const type = (eventTypeLabel[next.type] ?? 'Event').toUpperCase();
        const title = next.title.toUpperCase();
        items.push(`NEXT ${title.startsWith(type) ? '' : `${type}: `}${title} // ${when}`);
      }
    }
    if (isEnabled('announcements')) {
      const news = await db.announcement.findFirst({ orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }] });
      if (news) items.push(`TRANSMISSION: ${news.title.toUpperCase()}`);
    }
  } catch {
    // DB unavailable — ticker just shows the defaults.
  }
  items.push(`${site.name.toUpperCase()} // ${site.tagline.toUpperCase()}`, 'ALL TROOPERS REPORT TO YOUR BATTALION COMMANDERS');

  const row = items.map((t, i) => (
    <span key={i} className="mx-8 inline-flex items-center gap-2">
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {t}
    </span>
  ));

  return (
    <div className="ticker relative overflow-hidden border-b border-line bg-black/40 py-1.5 font-mono text-[11px] tracking-[0.2em] text-sky-200/70">
      <div className="absolute left-0 top-0 z-10 flex h-full items-center gap-2 bg-bg pl-4 pr-3 text-accent">
        <span className="live-dot h-2 w-2 rounded-full bg-accent" /> HOLONET
      </div>
      <div className="ticker-track whitespace-nowrap pl-32">
        {row}
        <span aria-hidden>{row}</span>
      </div>
    </div>
  );
}
