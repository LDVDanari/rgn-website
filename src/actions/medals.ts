'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { notify } from '@/lib/notify';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export async function saveMedal(formData: FormData) {
  requireModule('medals');
  await requireUser('ADMIN');
  const id = formData.get('id') ? Number(formData.get('id')) : null;
  const data = {
    name: z.string().trim().min(2).max(80).parse(formData.get('name')),
    description: z.string().trim().min(2).max(300).parse(formData.get('description')),
    shape: z.enum(['star', 'hex', 'shield', 'disc', 'chevron']).parse(formData.get('shape')),
    color: hex.parse(formData.get('color')),
    ribbon: hex.parse(formData.get('ribbon')),
    sortOrder: Number(formData.get('sortOrder') || 0),
  };
  if (id) await db.medal.update({ where: { id }, data });
  else await db.medal.create({ data });
  revalidatePath('/admin/medals');
}

export async function deleteMedal(formData: FormData) {
  await requireUser('ADMIN');
  await db.medal.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/admin/medals');
}

export async function awardMedal(formData: FormData) {
  requireModule('medals');
  const staff = await requireUser('STAFF');
  const medalId = Number(formData.get('medalId'));
  const who = String(formData.get('recipient') || '').trim();
  const eventId = formData.get('eventId') ? Number(formData.get('eventId')) : null;
  const citation = String(formData.get('citation') || '').trim().slice(0, 300) || null;

  const medal = await db.medal.findUnique({ where: { id: medalId } });
  if (!medal) throw new Error('Pick a medal.');
  // Recipient by SteamID64 or exact Steam name
  const user = /^\d{17}$/.test(who) ? await db.user.findUnique({ where: { steamId: who } }) : await db.user.findFirst({ where: { name: who } });
  if (!user) throw new Error(`No trooper found for "${who}". Use their exact Steam name or SteamID64.`);

  await db.medalAward.create({ data: { medalId, userId: user.id, awardedById: staff.id, eventId, citation } });
  await notify(user.id, 'medal', `You were awarded the ${medal.name}`, `/trooper/${user.id}`);
  revalidatePath('/admin/medals');
  revalidatePath(`/trooper/${user.id}`);
}

export async function revokeAward(formData: FormData) {
  await requireUser('ADMIN');
  const a = await db.medalAward.delete({ where: { id: Number(formData.get('id')) } }).catch(() => null);
  revalidatePath('/admin/medals');
  if (a) revalidatePath(`/trooper/${a.userId}`);
}
