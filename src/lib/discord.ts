// Posts to Discord channel webhooks. Failures are logged, never thrown,
// so a Discord outage can't break publishing on the site.
import { site } from '@/config/site';
import { excerpt, eventTypeLabel, siteUrl } from './utils';

type Embed = {
  title: string;
  url?: string;
  description?: string;
  color?: number;
  fields?: { name: string; value: string; inline?: boolean }[];
  footer?: { text: string };
  timestamp?: string;
};

const accentInt = (() => {
  const [r, g, b] = site.accentRgb.split(' ').map(Number);
  return (r << 16) + (g << 8) + b;
})();

async function send(webhook: string | undefined, content: string | undefined, embed: Embed) {
  if (!webhook) return;
  const roleId = process.env.DISCORD_PING_ROLE_ID;
  try {
    const res = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: site.name,
        content,
        embeds: [{ color: accentInt, footer: { text: site.name }, ...embed }],
        allowed_mentions: { parse: [], roles: roleId ? [roleId] : [] },
      }),
    });
    if (!res.ok) console.error('[discord] webhook failed', res.status, await res.text());
  } catch (err) {
    console.error('[discord] webhook error', err);
  }
}

const ping = (on: boolean) => (on && process.env.DISCORD_PING_ROLE_ID ? `<@&${process.env.DISCORD_PING_ROLE_ID}>` : undefined);

export function announceNews(a: { title: string; slug: string; body: string; authorName: string }, pingRole: boolean) {
  return send(process.env.DISCORD_ANNOUNCEMENTS_WEBHOOK, ping(pingRole), {
    title: `📢 ${a.title}`,
    url: siteUrl(`/announcements/${a.slug}`),
    description: `${excerpt(a.body, 350)}\n\n[Read the full announcement](${siteUrl(`/announcements/${a.slug}`)})`,
    footer: { text: `Posted by ${a.authorName} · ${site.name}` },
    timestamp: new Date().toISOString(),
  });
}

export function announceEvent(
  e: { id: number; title: string; type: string; description: string; startsAt: Date; location: string | null; hostName: string; battalion?: string | null },
  pingRole: boolean,
) {
  const unix = Math.floor(e.startsAt.getTime() / 1000);
  return send(process.env.DISCORD_EVENTS_WEBHOOK, ping(pingRole), {
    title: `🗓️ ${e.title.toLowerCase().startsWith((eventTypeLabel[e.type] ?? '').toLowerCase()) ? e.title : `${eventTypeLabel[e.type] ?? 'Event'}: ${e.title}`}`,
    url: siteUrl(`/events/${e.id}`),
    description: `${excerpt(e.description, 350)}\n\n[RSVP on the website](${siteUrl(`/events/${e.id}`)})`,
    fields: [
      { name: 'When', value: `<t:${unix}:F> (<t:${unix}:R>)`, inline: false },
      { name: 'Host', value: e.hostName, inline: true },
      ...(e.battalion ? [{ name: 'Battalion', value: e.battalion, inline: true }] : []),
      ...(e.location ? [{ name: 'Location', value: e.location, inline: true }] : []),
    ],
  });
}

export function announceEventCancelled(e: { id: number; title: string; startsAt: Date }) {
  const unix = Math.floor(e.startsAt.getTime() / 1000);
  return send(process.env.DISCORD_EVENTS_WEBHOOK, undefined, {
    title: `❌ Cancelled: ${e.title}`,
    url: siteUrl(`/events/${e.id}`),
    description: `This was scheduled for <t:${unix}:F>.`,
    color: 0x6b7280,
  });
}

export function notifyApplication(a: { id: number; formName: string; userName: string; steamId: string }) {
  return send(process.env.DISCORD_APPLICATIONS_WEBHOOK, undefined, {
    title: `📝 New ${a.formName}`,
    url: siteUrl(`/admin/applications/${a.id}`),
    description: `**${a.userName}** ([Steam](https://steamcommunity.com/profiles/${a.steamId})) submitted an application.\n\n[Review it](${siteUrl(`/admin/applications/${a.id}`)})`,
    timestamp: new Date().toISOString(),
  });
}
