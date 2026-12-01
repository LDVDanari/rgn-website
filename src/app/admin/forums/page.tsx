import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { requireUser } from '@/lib/session';
import { deleteCategory, saveCategory } from '@/actions/forums';
import PageHeader from '@/components/PageHeader';

export default async function AdminForums() {
  requireModule('forums');
  await requireUser('ADMIN');
  const cats = await db.forumCategory.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], include: { _count: { select: { threads: true } } } });

  return (
    <>
      <PageHeader title="Forum categories" />
      <form action={saveCategory} className="card grid gap-4 p-6 sm:grid-cols-[1fr_2fr_100px]">
        <div>
          <label className="label">Name</label>
          <input name="name" required className="input" />
        </div>
        <div>
          <label className="label">Description</label>
          <input name="description" className="input" />
        </div>
        <div>
          <label className="label">Order</label>
          <input name="sortOrder" type="number" defaultValue={cats.length} className="input" />
        </div>
        <div className="flex flex-wrap gap-5 text-sm sm:col-span-3">
          <label className="flex items-center gap-2"><input type="checkbox" name="staffOnlyPost" /> Only staff can start threads</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="staffOnlyView" /> Hidden from non-staff</label>
        </div>
        <button className="btn-primary sm:justify-self-start">Add category</button>
      </form>

      <div className="mt-8 space-y-3">
        {cats.map((c) => (
          <form key={c.id} action={saveCategory} className="card grid items-end gap-3 p-4 sm:grid-cols-[1fr_2fr_80px_auto_auto]">
            <input type="hidden" name="id" value={c.id} />
            <div>
              <label className="label">Name</label>
              <input name="name" defaultValue={c.name} required className="input" />
            </div>
            <div>
              <label className="label">Description · {c._count.threads} threads</label>
              <input name="description" defaultValue={c.description ?? ''} className="input" />
            </div>
            <div>
              <label className="label">Order</label>
              <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="input" />
            </div>
            <div className="flex flex-col gap-1 text-xs">
              <label className="flex items-center gap-1"><input type="checkbox" name="staffOnlyPost" defaultChecked={c.staffOnlyPost} /> Staff post</label>
              <label className="flex items-center gap-1"><input type="checkbox" name="staffOnlyView" defaultChecked={c.staffOnlyView} /> Staff view</label>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost text-xs">Save</button>
              <button formAction={deleteCategory} className="btn-danger text-xs">Delete</button>
            </div>
          </form>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted">Deleting a category also deletes every thread in it.</p>
    </>
  );
}
