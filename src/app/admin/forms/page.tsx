import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { requireUser } from '@/lib/session';
import { deleteForm, saveForm, type Question } from '@/actions/applications';
import PageHeader from '@/components/PageHeader';

function questionsToText(q: Question[]) {
  return q.map((x) => `${x.label} | ${x.type} | ${x.required ? 'required' : 'optional'}`).join('\n');
}

export default async function AdminForms({ searchParams }: { searchParams: { edit?: string } }) {
  requireModule('applications');
  await requireUser('ADMIN');
  const forms = await db.applicationForm.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { _count: { select: { applications: true } } } });
  const editing = searchParams.edit ? forms.find((f) => f.id === Number(searchParams.edit)) : undefined;

  return (
    <>
      <PageHeader title="Application forms" />
      <form action={saveForm} key={editing?.id ?? 'new'} className="card space-y-4 p-6">
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <h2 className="font-display text-xl font-bold uppercase">{editing ? `Edit ${editing.name}` : 'New form'}</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_100px]">
          <div>
            <label className="label">Name</label>
            <input name="name" required defaultValue={editing?.name} className="input" placeholder="Staff Application" />
          </div>
          <div>
            <label className="label">Order</label>
            <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
          </div>
        </div>
        <div>
          <label className="label">Description</label>
          <textarea name="description" rows={3} defaultValue={editing?.description ?? ''} className="input" />
        </div>
        <div>
          <label className="label">Questions, one per line</label>
          <textarea
            name="questions"
            rows={8}
            required
            defaultValue={editing ? questionsToText(editing.questions as unknown as Question[]) : ''}
            className="input font-mono"
            placeholder={'How old are you? | short | required\nWhy do you want to join? | long | required\nAnything else? | long | optional'}
          />
          <p className="mt-1 text-xs text-muted">Format: <code>Question | short or long | required or optional</code></p>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="open" defaultChecked={editing?.open ?? true} /> Open for applications</label>
        <div className="flex gap-2">
          <button className="btn-primary">{editing ? 'Save' : 'Create form'}</button>
          {editing && <Link href="/admin/forms" className="btn-ghost">Cancel</Link>}
        </div>
      </form>

      <div className="card mt-8 divide-y divide-line">
        {forms.map((f) => (
          <div key={f.id} className="flex items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-semibold text-white">{f.name}</p>
              <p className="text-xs text-muted">{f.open ? 'Open' : 'Closed'} · {f._count.applications} submissions</p>
            </div>
            <Link href={`/admin/forms?edit=${f.id}`} className="btn-ghost text-xs">Edit</Link>
            <form action={deleteForm}>
              <input type="hidden" name="id" value={f.id} />
              <button className="btn-danger text-xs">Delete</button>
            </form>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">Deleting a form also deletes its submissions. Close it instead to keep the history.</p>
    </>
  );
}
