import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { archiveSections } from '@/config/site';
import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Holocron archive' };

export default async function ArchiveIndex() {
  requireModule('archive');
  const pages = await db.archivePage.findMany({ orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }], select: { title: true, slug: true, section: true, summary: true, updatedAt: true } });

  return (
    <>
      <PageHeader title="Holocron archive" subtitle="Rules, SOPs, ranks, guides and lore. Press Ctrl+K to search everything." />
      <div className="space-y-12">
        {archiveSections.map((sec) => {
          const list = pages.filter((p) => p.section === sec.key);
          return (
            <section key={sec.key} id={sec.key}>
              <div className="mb-4 flex items-end justify-between gap-4 border-b border-line pb-3">
                <div>
                  <h2 className="h-section">{sec.label}</h2>
                  <p className="text-muted">{sec.blurb}</p>
                </div>
                <span className="font-stencil text-3xl text-line">{String(list.length).padStart(2, '0')}</span>
              </div>
              {list.length === 0 ? (
                <p className="text-muted">Nothing filed here yet.</p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <Link key={p.slug} href={`/archive/${p.slug}`} className="card block p-5" style={{ boxShadow: 'inset 0 3px 0 #5fd4ff55, inset 0 0 0 1px #2b3643' }}>
                      <span className="block font-display text-xl font-extrabold text-white">{p.title}</span>
                      {p.summary && <span className="mt-1 block text-sm text-slate-400">{p.summary}</span>}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
