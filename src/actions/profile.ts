'use server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';

export async function setHomeBattalion(formData: FormData) {
  const user = await requireUser();
  const raw = formData.get('battalionId');
  const id = raw ? Number(raw) : null;
  if (id && !(await db.battalion.findUnique({ where: { id } }))) return;
  await db.user.update({ where: { id: user.id }, data: { battalionId: id } });
  revalidatePath('/profile');
  revalidatePath(`/trooper/${user.id}`);
}
