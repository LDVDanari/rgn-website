// Create notifications (shown in the navbar comms icon) and, for players who
// opted in, send a browser push alert. Push needs VAPID keys in the env.
import webpush from 'web-push';
import { db } from './db';
import { isEnabled } from './modules';
import { site } from '@/config/site';

export type NotifyKind = 'reply' | 'mention' | 'application' | 'medal' | 'reminder';

let vapidReady: boolean | null = null;
function pushReady() {
  if (vapidReady !== null) return vapidReady;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return (vapidReady = false);
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv);
    vapidReady = true;
  } catch (e) {
    console.error('[push] bad VAPID keys', e);
    vapidReady = false;
  }
  return vapidReady;
}

export async function notify(userIds: number | number[], kind: NotifyKind, title: string, url: string) {
  if (!isEnabled('notifications')) return;
  const ids = [...new Set(Array.isArray(userIds) ? userIds : [userIds])];
  if (!ids.length) return;
  try {
    await db.notification.createMany({ data: ids.map((userId) => ({ userId, kind, title: title.slice(0, 200), url })) });
  } catch (e) {
    console.error('[notify] failed', e);
    return;
  }
  if (!pushReady()) return;
  const subs = await db.pushSubscription.findMany({ where: { userId: { in: ids } } });
  await Promise.all(
    subs.map((s) =>
      webpush
        .sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title: site.name, body: title, url }))
        .catch(async (err: { statusCode?: number }) => {
          // Subscription expired or revoked: forget it
          if (err.statusCode === 404 || err.statusCode === 410) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
        }),
    ),
  );
}

/** Finds names written as @Name in a post and returns the matching user ids. */
export async function findMentions(text: string, excludeId?: number) {
  const names = [...new Set([...text.matchAll(/@([\w.\-]{2,32})/g)].map((m) => m[1]))].slice(0, 10);
  if (!names.length) return [];
  const users = await db.user.findMany({ where: { name: { in: names } }, select: { id: true } });
  return users.map((u) => u.id).filter((id) => id !== excludeId);
}
