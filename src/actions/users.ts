'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';

export async function setRole(formData: FormData) {
  const admin = await requireUser('ADMIN');
  const id = Number(formData.get('id'));
  if (id === admin.id) throw new Error("You can't change your own role.");
  const role = z.enum(['USER', 'STAFF', 'ADMIN']).parse(formData.get('role'));
  await db.user.update({ where: { id }, data: { role } });
  revalidatePath('/admin/users');
}

export async function toggleBan(formData: FormData) {
  const admin = await requireUser('ADMIN');
  const id = Number(formData.get('id'));
  if (id === admin.id) throw new Error("You can't ban yourself.");
  const u = await db.user.findUnique({ where: { id } });
  if (!u) return;
  await db.user.update({ where: { id }, data: { banned: !u.banned } });
  revalidatePath('/admin/users');
}
