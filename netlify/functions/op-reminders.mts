// Netlify Scheduled Function: every 5 minutes, triggers the op-reminder job.
// Needs SITE_URL and CRON_SECRET set in Netlify's environment variables.
import type { Config } from '@netlify/functions';

export default async () => {
  const site = (process.env.SITE_URL || process.env.URL || '').replace(/\/$/, '');
  const key = process.env.CRON_SECRET;
  if (!site || !key) {
    console.log('[op-reminders] SITE_URL or CRON_SECRET not set, skipping');
    return new Response('skipped');
  }
  const res = await fetch(`${site}/api/cron/reminders?key=${encodeURIComponent(key)}`);
  console.log('[op-reminders]', res.status, await res.text());
  return new Response('ok');
};

export const config: Config = { schedule: '*/5 * * * *' };
