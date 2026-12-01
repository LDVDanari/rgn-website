'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';

export async function saveDebrief(formData: FormData) {
  requireModule('events');
  await requireUser('STAFF');
  const eventId = Number(formData.get('eventId'));
  const debrief = String(formData.get('debrief') || '').trim().slice(0, 50_000) || null;

  // Screenshots: one per line, "url" or "url | caption"
  const images = String(formData.get('images') || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 40)
    .map((line, i) => {
      const [url, ...cap] = line.split('|');
      return { url: url.trim().slice(0, 500), caption: cap.join('|').trim().slice(0, 200) || null, sortOrder: i };
    })
    .filter((im) => /^https?:\/\//.test(im.url));

  const attended = new Set(formData.getAll('attended').map(Number));
  const rsvps = await db.eventRsvp.findMany({ where: { eventId }, select: { userId: true } });

  await db.$transaction([
    db.event.update({ where: { id: eventId }, data: { debrief, debriefedAt: debrief ? new Date() : null } }),
    db.eventImage.deleteMany({ where: { eventId } }),
    ...(images.length ? [db.eventImage.createMany({ data: images.map((im) => ({ ...im, eventId })) })] : []),
    ...rsvps.map((r) => db.eventRsvp.update({ where: { eventId_userId: { eventId, userId: r.userId } }, data: { attended: attended.has(r.userId) } })),
  ]);

  revalidatePath(`/events/${eventId}`);
  revalidatePath('/events');
  redirect(`/events/${eventId}#debrief`);
}
