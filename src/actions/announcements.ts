'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { slugify } from '@/lib/utils';
import { announceNews } from '@/lib/discord';

const schema = z.object({
  title: z.string().trim().min(3).max(150),
  body: z.string().trim().min(1).max(50_000),
});

export async function createAnnouncement(formData: FormData) {
  requireModule('announcements');
  const user = await requireUser('STAFF');
  const data = schema.parse({ title: formData.get('title'), body: formData.get('body') });

  let slug = slugify(data.title);
  if (await db.announcement.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;

  const a = await db.announcement.create({
    data: { ...data, slug, pinned: formData.get('pinned') === 'on', authorId: user.id },
  });

  if (formData.get('postToDiscord') === 'on') {
    await announceNews({ title: a.title, slug: a.slug, body: a.body, authorName: user.name }, formData.get('ping') === 'on');
  }

  revalidatePath('/');
  revalidatePath('/announcements');
  redirect(`/announcements/${a.slug}`);
}

export async function togglePinAnnouncement(formData: FormData) {
  await requireUser('STAFF');
  const id = Number(formData.get('id'));
  const a = await db.announcement.findUnique({ where: { id } });
  if (!a) return;
  await db.announcement.update({ where: { id }, data: { pinned: !a.pinned } });
  revalidatePath('/admin/announcements');
  revalidatePath('/');
}

export async function deleteAnnouncement(formData: FormData) {
  await requireUser('STAFF');
  await db.announcement.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/admin/announcements');
  revalidatePath('/announcements');
  revalidatePath('/');
}
