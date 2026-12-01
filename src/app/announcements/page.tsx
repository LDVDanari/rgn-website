import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { excerpt } from '@/lib/utils';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';

export const metadata = { title: 'News' };

export default async function AnnouncementsPage({ searchParams }: { searchParams: { page?: string } }) {
  requireModule('announcements');
  const page = Math.max(1, Number(searchParams.page) || 1);
  const perPage = 10;
  const [items, total] = await Promise.all([
    db.announcement.findMany({
      orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
      skip: (page - 1) * perPage,
      take: perPage,
      include: { author: true },
    }),
    db.announcement.count(),
  ]);

  return (
    <>
      <PageHeader title="News" subtitle="Announcements from the command staff" />
      <div className="stagger space-y-4">
        {items.length === 0 && <p className="card p-6 text-muted">No announcements yet.</p>}
        {items.map((a) => (
          <Link key={a.id} href={`/announcements/${a.slug}`} className="card block p-6 transition hover:border-accent/50">
            <div className="flex items-center gap-2 text-xs text-muted">
              {a.pinned && <span className="pill bg-accent/20 text-accent">Pinned</span>}
              <LocalTime iso={a.createdAt.toISOString()} style="date" /> · {a.author.name}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">{a.title}</h2>
            <p className="mt-2 text-slate-400">{excerpt(a.body, 260)}</p>
          </Link>
        ))}
      </div>
      {total > perPage && (
        <div className="mt-8 flex justify-center gap-3">
          {page > 1 && <Link className="btn-ghost" href={`?page=${page - 1}`}>← Newer</Link>}
          {page * perPage < total && <Link className="btn-ghost" href={`?page=${page + 1}`}>Older →</Link>}
        </div>
      )}
    </>
  );
}
