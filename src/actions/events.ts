'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { parseLocalDateTime } from '@/lib/utils';
import { announceEvent, announceEventCancelled } from '@/lib/discord';
import { planets } from '@/config/galaxy';

const schema = z.object({
  title: z.string().trim().min(3).max(150),
  type: z.enum(['OPERATION', 'EVENT', 'TRAINING', 'MEETING']),
  description: z.string().trim().min(1).max(20_000),
  location: z.string().trim().max(120).optional(),
  battalionId: z.coerce.number().int().optional(),
  planet: z.string().max(40).optional(),
});

export async function createEvent(formData: FormData) {
  requireModule('events');
  const user = await requireUser('STAFF');

  const data = schema.parse({
    title: formData.get('title'),
    type: formData.get('type'),
    description: formData.get('description'),
    location: formData.get('location') || undefined,
    battalionId: formData.get('battalionId') || undefined,
    planet: formData.get('planet') || undefined,
  });
  if (data.planet && !planets.some((p) => p.key === data.planet)) data.planet = undefined;

  const tz = Number(formData.get('tzOffset') || 0);
  const startsAt = parseLocalDateTime(String(formData.get('startsAt')), tz);
  if (!startsAt) throw new Error('Invalid start time');
  const endsRaw = String(formData.get('endsAt') || '');
  const endsAt = endsRaw ? parseLocalDateTime(endsRaw, tz) : null;

  const e = await db.event.create({
    data: { ...data, startsAt, endsAt, hostId: user.id },
    include: { battalion: true },
  });

  if (formData.get('postToDiscord') === 'on') {
    await announceEvent(
      { ...e, hostName: user.name, battalion: e.battalion?.name ?? null },
      formData.get('ping') === 'on',
    );
  }

  revalidatePath('/');
  revalidatePath('/events');
  redirect(`/events/${e.id}`);
}

export async function cancelEvent(formData: FormData) {
  await requireUser('STAFF');
  const id = Number(formData.get('id'));
  const e = await db.event.update({ where: { id }, data: { cancelled: true } });
  if (formData.get('notify') === 'on') await announceEventCancelled(e);
  revalidatePath('/events');
  revalidatePath(`/events/${id}`);
  revalidatePath('/admin/events');
  revalidatePath('/');
}

export async function deleteEvent(formData: FormData) {
  await requireUser('ADMIN');
  await db.event.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/events');
  revalidatePath('/admin/events');
  revalidatePath('/');
}

export async function rsvp(formData: FormData) {
  requireModule('events');
  const user = await requireUser();
  const eventId = Number(formData.get('eventId'));
  const status = z.enum(['GOING', 'MAYBE', 'NOT_GOING']).parse(formData.get('status'));

  const e = await db.event.findUnique({ where: { id: eventId } });
  if (!e || e.cancelled) return;

  await db.eventRsvp.upsert({
    where: { eventId_userId: { eventId, userId: user.id } },
    create: { eventId, userId: user.id, status },
    update: { status },
  });
  revalidatePath(`/events/${eventId}`);
}
