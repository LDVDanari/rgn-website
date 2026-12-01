import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { requireUser } from '@/lib/session';
import { deleteBattalion, saveBattalion } from '@/actions/battalions';
import PageHeader from '@/components/PageHeader';
import MarkdownField from '@/components/MarkdownField';

export default async function AdminBattalions({ searchParams }: { searchParams: { edit?: string } }) {
  requireModule('battalions');
  await requireUser('ADMIN');
  const battalions = await db.battalion.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });
  const editing = searchParams.edit ? battalions.find((b) => b.id === Number(searchParams.edit)) : undefined;

  return (
    <>
      <PageHeader title="Battalions" subtitle="Info pages only, with no rosters" />

      <form action={saveBattalion} key={editing?.id ?? 'new'} className="card grid gap-4 p-6 sm:grid-cols-2">
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <h2 className="font-display text-xl font-bold uppercase sm:col-span-2">{editing ? `Edit ${editing.name}` : 'Add battalion'}</h2>
        <div>
          <label className="label">Name</label>
          <input name="name" required defaultValue={editing?.name} className="input" placeholder="501st Legion" />
        </div>
        <div>
          <label className="label">Short name</label>
          <input name="shortName" required maxLength={20} defaultValue={editing?.shortName} className="input" placeholder="501st" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Tagline</label>
          <input name="tagline" maxLength={160} defaultValue={editing?.tagline ?? ''} className="input" />
        </div>
        <div>
          <label className="label">Logo URL (optional)</label>
          <input name="logoUrl" type="url" defaultValue={editing?.logoUrl ?? ''} className="input" placeholder="https://…/501st.png" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Color</label>
            <input name="color" type="color" defaultValue={editing?.color ?? '#c82634'} className="input h-10 p-1" />
          </div>
          <div>
            <label className="label">Sort order</label>
            <input name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
          </div>
        </div>
        <div className="sm:col-span-2">
          <MarkdownField name="description" label="Description" defaultValue={editing?.description} rows={8} />
        </div>
        <div className="sm:col-span-2">
          <MarkdownField name="leadership" label="Leadership (optional)" defaultValue={editing?.leadership ?? ''} rows={4} required={false} placeholder={'- **Commander:** Name\n- **Executive Officer:** Name'} />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="recruiting" defaultChecked={editing?.recruiting ?? true} /> Recruiting
        </label>
        <div className="flex gap-2 sm:col-span-2">
          <button className="btn-primary">{editing ? 'Save changes' : 'Add battalion'}</button>
          {editing && <Link href="/admin/battalions" className="btn-ghost">Cancel</Link>}
        </div>
      </form>

      <div className="card mt-8 divide-y divide-line">
        {battalions.map((b) => (
          <div key={b.id} className="flex items-center gap-3 p-4">
            <span className="h-4 w-4 rounded-full" style={{ background: b.color }} />
            <Link href={`/battalions/${b.slug}`} className="flex-1 font-semibold text-white hover:text-accent">{b.name}</Link>
            <Link href={`/admin/battalions?edit=${b.id}`} className="btn-ghost text-xs">Edit</Link>
            <form action={deleteBattalion}>
              <input type="hidden" name="id" value={b.id} />
              <button className="btn-danger text-xs">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
