import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';

export const metadata = { title: 'Forums' };

export default async function ForumsPage() {
  requireModule('forums');
  const user = await getCurrentUser();
  const staff = hasRole(user, 'STAFF');

  const categories = await db.forumCategory.findMany({
    where: staff ? {} : { staffOnlyView: false },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { threads: true } },
      threads: { orderBy: { lastPostAt: 'desc' }, take: 1, include: { author: true } },
    },
  });

  return (
    <>
      <PageHeader title="Forums" subtitle="Discuss, report, and plan with the community" />
      <div className="card divide-y divide-line">
        {categories.length === 0 && <p className="p-6 text-muted">No categories yet. An admin can add them under Admin → Forums.</p>}
        {categories.map((c) => {
          const latest = c.threads[0];
          return (
            <Link key={c.id} href={`/forums/${c.slug}`} className="flex flex-wrap items-center gap-4 p-5 transition hover:bg-panel2">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {c.name}
                  {c.staffOnlyView && <span className="pill ml-2 bg-accent/20 align-middle text-accent">Staff</span>}
                </h2>
                {c.description && <p className="text-sm text-muted">{c.description}</p>}
              </div>
              <div className="w-20 text-center text-sm text-muted">
                <span className="font-display text-xl font-bold text-white">{c._count.threads}</span>
                <br />threads
              </div>
              <div className="hidden w-56 text-sm sm:block">
                {latest ? (
                  <>
                    <p className="truncate text-slate-300">{latest.title}</p>
                    <p className="text-xs text-muted">{latest.author.name} · <LocalTime iso={latest.lastPostAt.toISOString()} style="relative" /></p>
                  </>
                ) : (
                  <p className="text-muted">No posts yet</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
