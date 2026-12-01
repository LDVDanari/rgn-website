import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { createThread } from '@/actions/forums';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';
import MarkdownField from '@/components/MarkdownField';

export default async function CategoryPage({ params, searchParams }: { params: { slug: string }; searchParams: { new?: string } }) {
  requireModule('forums');
  const user = await getCurrentUser();
  const staff = hasRole(user, 'STAFF');

  const cat = await db.forumCategory.findUnique({ where: { slug: params.slug } });
  if (!cat || (cat.staffOnlyView && !staff)) notFound();

  const threads = await db.forumThread.findMany({
    where: { categoryId: cat.id },
    orderBy: [{ pinned: 'desc' }, { lastPostAt: 'desc' }],
    take: 100,
    include: { author: true, _count: { select: { posts: true } } },
  });

  const canPost = !!user && (!cat.staffOnlyPost || staff);
  const showForm = canPost && searchParams.new === '1';

  return (
    <>
      <Link href="/forums" className="text-sm text-muted hover:text-white">← Forums</Link>
      <div className="mt-4">
        <PageHeader
          title={cat.name}
          subtitle={cat.description ?? undefined}
          action={
            canPost ? (
              <Link href={showForm ? `/forums/${cat.slug}` : `/forums/${cat.slug}?new=1`} className={showForm ? 'btn-ghost' : 'btn-primary'}>
                {showForm ? 'Cancel' : 'New thread'}
              </Link>
            ) : !user ? (
              <Link href="/login" className="btn-ghost">Sign in to post</Link>
            ) : null
          }
        />
      </div>

      {showForm && (
        <form action={createThread} className="card mb-6 space-y-4 p-5">
          <input type="hidden" name="categoryId" value={cat.id} />
          <div>
            <label className="label" htmlFor="title">Title</label>
            <input id="title" name="title" required maxLength={150} className="input" />
          </div>
          <MarkdownField name="body" label="Post" rows={8} />
          <button className="btn-primary">Post thread</button>
        </form>
      )}

      <div className="card divide-y divide-line">
        {threads.length === 0 && <p className="p-6 text-muted">No threads yet.</p>}
        {threads.map((t) => (
          <Link key={t.id} href={`/forums/thread/${t.id}`} className="flex items-center gap-4 p-4 transition hover:bg-panel2">
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">
                {t.pinned && <span className="pill mr-2 bg-accent/20 text-accent">Pinned</span>}
                {t.locked && <span className="pill mr-2 bg-panel2 text-muted">Locked</span>}
                {t.title}
              </p>
              <p className="text-xs text-muted">by {t.author.name}</p>
            </div>
            <div className="w-16 text-center text-sm text-muted">{t._count.posts - 1}<br />replies</div>
            <div className="hidden w-32 text-right text-xs text-muted sm:block">
              <LocalTime iso={t.lastPostAt.toISOString()} style="relative" />
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
