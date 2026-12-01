'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { requireModule } from '@/lib/modules';
import { slugify } from '@/lib/utils';
import { notifyApplication } from '@/lib/discord';
import { notify } from '@/lib/notify';

export type Question = { id: string; label: string; type: 'short' | 'long'; required: boolean };

// ---------- Applying ----------

export async function submitApplication(formData: FormData) {
  requireModule('applications');
  const user = await requireUser();
  const formId = Number(formData.get('formId'));
  const form = await db.applicationForm.findUnique({ where: { id: formId } });
  if (!form || !form.open) throw new Error('This application is closed.');

  const pending = await db.application.findFirst({ where: { formId, userId: user.id, status: 'PENDING' } });
  if (pending) redirect(`/applications?already=${form.slug}`);

  const questions = form.questions as unknown as Question[];
  const answers = questions.map((q) => {
    const value = String(formData.get(`q_${q.id}`) ?? '').trim().slice(0, q.type === 'long' ? 5000 : 300);
    if (q.required && !value) throw new Error(`"${q.label}" is required`);
    return { label: q.label, value };
  });

  const app = await db.application.create({ data: { formId, userId: user.id, answers } });
  await notifyApplication({ id: app.id, formName: form.name, userName: user.name, steamId: user.steamId });

  revalidatePath('/applications');
  revalidatePath('/admin/applications');
  redirect('/applications?submitted=1');
}

// ---------- Reviewing (staff) ----------

export async function reviewApplication(formData: FormData) {
  const staff = await requireUser('STAFF');
  const id = Number(formData.get('id'));
  const status = z.enum(['ACCEPTED', 'DENIED', 'PENDING']).parse(formData.get('status'));
  const app = await db.application.update({
    where: { id },
    include: { form: { select: { name: true } } },
    data: {
      status,
      reviewNote: String(formData.get('reviewNote') || '').slice(0, 5000) || null,
      reviewerId: status === 'PENDING' ? null : staff.id,
      reviewedAt: status === 'PENDING' ? null : new Date(),
    },
  });
  if (status !== 'PENDING') {
    await notify(app.userId, 'application', `Your ${app.form.name} was ${status === 'ACCEPTED' ? 'accepted' : 'denied'}`, '/applications');
  }
  revalidatePath('/admin/applications');
  revalidatePath(`/admin/applications/${id}`);
  revalidatePath('/applications');
}

// ---------- Forms (admin) ----------

/** Questions are entered one per line: `Label | short|long | required|optional` */
function parseQuestions(raw: string): Question[] {
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) throw new Error('Add at least one question');
  return lines.slice(0, 30).map((line, i) => {
    const [label, type = 'short', req = 'required'] = line.split('|').map((s) => s.trim());
    return {
      id: `${i}_${slugify(label).slice(0, 20)}`,
      label: label.slice(0, 200),
      type: type.toLowerCase().startsWith('l') ? 'long' : 'short',
      required: !req.toLowerCase().startsWith('o'),
    };
  });
}

export async function saveForm(formData: FormData) {
  await requireUser('ADMIN');
  const id = formData.get('id') ? Number(formData.get('id')) : null;
  const name = z.string().trim().min(2).max(100).parse(formData.get('name'));
  const data = {
    name,
    description: String(formData.get('description') || '').slice(0, 5000) || null,
    questions: parseQuestions(String(formData.get('questions') || '')),
    open: formData.get('open') === 'on',
    sortOrder: Number(formData.get('sortOrder') || 0),
  };
  if (id) {
    await db.applicationForm.update({ where: { id }, data });
  } else {
    let slug = slugify(name);
    if (await db.applicationForm.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.applicationForm.create({ data: { ...data, slug } });
  }
  revalidatePath('/applications', 'layout');
  revalidatePath('/admin/forms');
  redirect('/admin/forms');
}

export async function deleteForm(formData: FormData) {
  await requireUser('ADMIN');
  await db.applicationForm.delete({ where: { id: Number(formData.get('id')) } }).catch(() => {});
  revalidatePath('/applications', 'layout');
  revalidatePath('/admin/forms');
}
