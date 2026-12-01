'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { slugify } from '@/lib/utils';
import { archiveSections } from '@/config/site';

const schema = z.object({
  title: z.string().trim().min(2).max(150),
  section: z.string().refine((s) => archiveSections.some((a) => a.key === s), 'Unknown section'),
  summary: z.string().trim().max(300).optional(),
  body: z.string().trim().min(1).max(200_000),
  sortOrder: z.coerce.number().int().default(0),
});

export async function saveArchivePage(formData: FormData) {
  requireModule('archive');
  const user = await requireUser('STAFF');
  const id = formData.get('id') ? Number(formData.get('id')) : null;
  const data = schema.parse({
    title: formData.get('title'),
    section: formData.get('section'),
    summary: formData.get('summary') || undefined,
    body: formData.get('body'),
    sortOrder: formData.get('sortOrder') || 0,
  });
  let slug: string;
  if (id) {
    const p = await db.archivePage.update({ where: { id }, data: { ...data, summary: data.summary ?? null } });
    slug = p.slug;
  } else {
    slug = slugify(data.title);
    if (await db.archivePage.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.archivePage.create({ data: { ...data, slug, authorId: user.id } });
  }
  revalidatePath('/archive', 'layout');
  redirect(`/archive/${slug}`);
}

export async function deleteArchivePage(formData: FormData) {
  await requireUser('ADMIN');
  await db.archivePage.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/archive', 'layout');
  revalidatePath('/admin/archive');
}
