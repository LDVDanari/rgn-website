'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { hasRole, requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { slugify } from '@/lib/utils';
import { findMentions, notify } from '@/lib/notify';
import { isReaction } from '@/lib/reactions';

const body = z.string().trim().min(1).max(20_000);

// ---------- Categories (admin) ----------

export async function saveCategory(formData: FormData) {
  await requireUser('ADMIN');
  const id = formData.get('id') ? Number(formData.get('id')) : null;
  const data = {
    name: z.string().trim().min(2).max(80).parse(formData.get('name')),
    description: z.string().trim().max(255).parse(formData.get('description') || ''),
    sortOrder: Number(formData.get('sortOrder') || 0),
    staffOnlyPost: formData.get('staffOnlyPost') === 'on',
    staffOnlyView: formData.get('staffOnlyView') === 'on',
  };
  if (id) {
    await db.forumCategory.update({ where: { id }, data });
  } else {
    let slug = slugify(data.name);
    if (await db.forumCategory.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.forumCategory.create({ data: { ...data, slug } });
  }
  revalidatePath('/forums', 'layout');
  revalidatePath('/admin/forums');
}

export async function deleteCategory(formData: FormData) {
  await requireUser('ADMIN');
  await db.forumCategory.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/forums', 'layout');
  revalidatePath('/admin/forums');
}

// ---------- Threads & posts ----------

export async function createThread(formData: FormData) {
  requireModule('forums');
  const user = await requireUser();
  const categoryId = Number(formData.get('categoryId'));
  const title = z.string().trim().min(3).max(150).parse(formData.get('title'));
  const text = body.parse(formData.get('body'));

  const cat = await db.forumCategory.findUnique({ where: { id: categoryId } });
  if (!cat) throw new Error('Category not found');
  const staff = hasRole(user, 'STAFF');
  if ((cat.staffOnlyPost || cat.staffOnlyView) && !staff) throw new Error('Not allowed');

  const thread = await db.forumThread.create({
    data: { title, categoryId, authorId: user.id, posts: { create: { body: text, authorId: user.id } } },
  });
  const mentioned = await findMentions(text, user.id);
  if (mentioned.length) await notify(mentioned, 'mention', `${user.name} mentioned you in "${title}"`, `/forums/thread/${thread.id}`);
  revalidatePath(`/forums/${cat.slug}`);
  revalidatePath('/forums');
  redirect(`/forums/thread/${thread.id}`);
}

export async function replyToThread(formData: FormData) {
  requireModule('forums');
  const user = await requireUser();
  const threadId = Number(formData.get('threadId'));
  const text = body.parse(formData.get('body'));

  const thread = await db.forumThread.findUnique({ where: { id: threadId }, include: { category: true } });
  if (!thread) throw new Error('Thread not found');
  const staff = hasRole(user, 'STAFF');
  if (thread.locked && !staff) throw new Error('Thread is locked');
  if (thread.category.staffOnlyView && !staff) throw new Error('Not allowed');

  const [post] = await db.$transaction([
    db.forumPost.create({ data: { threadId, authorId: user.id, body: text } }),
    db.forumThread.update({ where: { id: threadId }, data: { lastPostAt: new Date() } }),
  ]);
  const link = `/forums/thread/${threadId}#post-${post.id}`;
  const mentioned = await findMentions(text, user.id);
  if (mentioned.length) await notify(mentioned, 'mention', `${user.name} mentioned you in "${thread.title}"`, link);
  if (thread.authorId !== user.id && !mentioned.includes(thread.authorId)) {
    await notify(thread.authorId, 'reply', `${user.name} replied to "${thread.title}"`, link);
  }
  revalidatePath(`/forums/thread/${threadId}`);
  revalidatePath(`/forums/${thread.category.slug}`);
}

export async function editPost(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get('id'));
  const post = await db.forumPost.findUnique({ where: { id } });
  if (!post) return;
  if (post.authorId !== user.id && !hasRole(user, 'STAFF')) throw new Error('Not allowed');
  await db.forumPost.update({ where: { id }, data: { body: body.parse(formData.get('body')), editedAt: new Date() } });
  revalidatePath(`/forums/thread/${post.threadId}`);
}

export async function deletePost(formData: FormData) {
  const user = await requireUser();
  const id = Number(formData.get('id'));
  const post = await db.forumPost.findUnique({ where: { id }, include: { thread: { include: { posts: { select: { id: true }, orderBy: { createdAt: 'asc' }, take: 1 } } } } });
  if (!post) return;
  if (post.authorId !== user.id && !hasRole(user, 'STAFF')) throw new Error('Not allowed');

  // Deleting the first post deletes the whole thread.
  if (post.thread.posts[0]?.id === post.id) {
    const cat = await db.forumCategory.findUnique({ where: { id: post.thread.categoryId } });
    await db.forumThread.delete({ where: { id: post.threadId } });
    revalidatePath('/forums', 'layout');
    redirect(cat ? `/forums/${cat.slug}` : '/forums');
  }
  await db.forumPost.delete({ where: { id } });
  revalidatePath(`/forums/thread/${post.threadId}`);
}

export async function moderateThread(formData: FormData) {
  await requireUser('STAFF');
  const id = Number(formData.get('id'));
  const action = String(formData.get('action'));
  const t = await db.forumThread.findUnique({ where: { id } });
  if (!t) return;
  if (action === 'pin') await db.forumThread.update({ where: { id }, data: { pinned: !t.pinned } });
  if (action === 'lock') await db.forumThread.update({ where: { id }, data: { locked: !t.locked } });
  revalidatePath(`/forums/thread/${id}`);
  revalidatePath('/forums', 'layout');
}

export async function toggleReaction(formData: FormData) {
  requireModule('forums');
  const user = await requireUser();
  const postId = Number(formData.get('postId'));
  const kind = String(formData.get('kind'));
  if (!isReaction(kind)) return;
  const post = await db.forumPost.findUnique({ where: { id: postId }, select: { threadId: true } });
  if (!post) return;
  const key = { postId_userId_kind: { postId, userId: user.id, kind } };
  const existing = await db.forumReaction.findUnique({ where: key });
  if (existing) await db.forumReaction.delete({ where: key });
  else await db.forumReaction.create({ data: { postId, userId: user.id, kind } });
  revalidatePath(`/forums/thread/${post.threadId}`);
}
