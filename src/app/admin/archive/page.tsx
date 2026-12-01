import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { archiveSections } from '@/config/site';
import { deleteArchivePage, saveArchivePage } from '@/actions/archive';
import PageHeader from '@/components/PageHeader';
import RichEditor from '@/components/RichEditor';

export default async function AdminArchive({ searchParams }: { searchParams: { edit?: string } }) {
  requireModule('archive');
  const user = await getCurrentUser();
  const pages = await db.archivePage.findMany({ orderBy: [{ section: 'asc' }, { sortOrder: 'asc' }, { title: 'asc' }] });
  const editing = searchParams.edit ? pages.find((p) => p.id === Number(searchParams.edit)) : undefined;

  return (
    <>
      <PageHeader title="Holocron archive" subtitle="Rules, SOPs, ranks, guides and lore. Use ## headings to build each page's table of contents." />
      <form action={saveArchivePage} key={editing?.id ?? 'new'} className="card space-y-4 p-6">
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <h2 className="font-display text-xl font-extrabold text-white">{editing ? `Edit ${editing.title}` : 'New archive page'}</h2>
        <div className="grid gap-4 sm:grid-cols-[1fr_200px_100px]">
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input id="title" name="title" required defaultValue={editing?.title} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="section">Section</label>
            <select id="section" name="section" defaultValue={editing?.section ?? 'rules'} className="input">
              {archiveSections.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="sortOrder">Order</label>
            <input id="sortOrder" name="sortOrder" type="number" defaultValue={editing?.sortOrder ?? 0} className="input" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="summary">One-line summary</label>
          <input id="summary" name="summary" maxLength={300} defaultValue={editing?.summary ?? ''} className="input" />
        </div>
        <RichEditor name="body" label="Page" defaultValue={editing?.body} rows={18} />
        <div className="flex gap-2">
          <button className="btn-primary">{editing ? 'Save page' : 'Publish page'}</button>
          {editing && <Link href="/admin/archive" className="btn-ghost">Cancel</Link>}
        </div>
      </form>

      <div className="card mt-8 divide-y divide-line">
        {pages.map((p) => (
          <div key={p.id} className="flex items-center gap-3 p-4">
            <span className="pill bg-panel2 text-muted">{archiveSections.find((s) => s.key === p.section)?.label}</span>
            <Link href={`/archive/${p.slug}`} className="flex-1 font-semibold text-white hover:text-stencil">{p.title}</Link>
            <Link href={`/admin/archive?edit=${p.id}`} className="btn-ghost px-3 py-1 text-xs">Edit</Link>
            {hasRole(user, 'ADMIN') && (
              <form action={deleteArchivePage}>
                <input type="hidden" name="id" value={p.id} />
                <button className="btn-danger px-3 py-1 text-xs">Delete</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
