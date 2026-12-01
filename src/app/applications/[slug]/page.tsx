import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { requireUser } from '@/lib/session';
import { submitApplication, type Question } from '@/actions/applications';

export default async function ApplyPage({ params }: { params: { slug: string } }) {
  requireModule('applications');
  await requireUser();
  const form = await db.applicationForm.findUnique({ where: { slug: params.slug } });
  if (!form || !form.open) notFound();
  const questions = form.questions as unknown as Question[];

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/applications" className="text-sm text-muted hover:text-white">← Applications</Link>
      <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-wide text-white">{form.name}</h1>
      {form.description && <p className="mt-2 whitespace-pre-line text-slate-400">{form.description}</p>}

      <form action={submitApplication} className="card mt-8 space-y-5 p-6">
        <input type="hidden" name="formId" value={form.id} />
        {questions.map((q) => (
          <div key={q.id}>
            <label className="label" htmlFor={`q_${q.id}`}>
              {q.label} {q.required && <span className="text-accent">*</span>}
            </label>
            {q.type === 'long' ? (
              <textarea id={`q_${q.id}`} name={`q_${q.id}`} required={q.required} rows={5} maxLength={5000} className="input" />
            ) : (
              <input id={`q_${q.id}`} name={`q_${q.id}`} required={q.required} maxLength={300} className="input" />
            )}
          </div>
        ))}
        <button className="btn-primary">Submit application</button>
      </form>
    </div>
  );
}
