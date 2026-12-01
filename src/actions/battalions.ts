'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { slugify } from '@/lib/utils';

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  shortName: z.string().trim().min(1).max(20),
  tagline: z.string().trim().max(160).optional(),
  description: z.string().trim().min(1).max(20_000),
  logoUrl: z.string().trim().url().max(255).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  leadership: z.string().trim().max(5_000).optional(),
  sortOrder: z.coerce.number().int().default(0),
});

export async function saveBattalion(formData: FormData) {
  await requireUser('ADMIN');
  const id = formData.get('id') ? Number(formData.get('id')) : null;
  const data = schema.parse({
    name: formData.get('name'),
    shortName: formData.get('shortName'),
    tagline: formData.get('tagline') || undefined,
    description: formData.get('description'),
    logoUrl: formData.get('logoUrl') || undefined,
    color: formData.get('color'),
    leadership: formData.get('leadership') || undefined,
    sortOrder: formData.get('sortOrder') || 0,
  });
  const recruiting = formData.get('recruiting') === 'on';

  if (id) {
    await db.battalion.update({ where: { id }, data: { ...data, recruiting, tagline: data.tagline ?? null, logoUrl: data.logoUrl ?? null, leadership: data.leadership ?? null } });
  } else {
    let slug = slugify(data.name);
    if (await db.battalion.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.battalion.create({ data: { ...data, slug, recruiting } });
  }
  revalidatePath('/battalions', 'layout');
  revalidatePath('/admin/battalions');
  redirect('/admin/battalions');
}

export async function deleteBattalion(formData: FormData) {
  await requireUser('ADMIN');
  await db.battalion.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/battalions', 'layout');
  revalidatePath('/admin/battalions');
}
