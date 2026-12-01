import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { deletePost, editPost, moderateThread, replyToThread, toggleReaction } from '@/actions/forums';
import { REACTIONS } from '@/lib/reactions';
import RichEditor from '@/components/RichEditor';
import Markdown from '@/components/Markdown';
import LocalTime from '@/components/LocalTime';
import Avatar from '@/components/Avatar';

const roleBadge = { ADMIN: 'bg-accent/25 text-accent', STAFF: 'bg-sky-950 text-sky-300', USER: '' } as const;

export async function generateMetadata({ params }: { params: { id: string } }) {
  const t = await db.forumThread.findUnique({ where: { id: Number(params.id) || 0 } });
  return t ? { title: t.title } : {};
}

export default async function ThreadPage({ params, searchParams }: { params: { id: string }; searchParams: { edit?: string; quote?: string } }) {
  requireModule('forums');
  const id = Number(params.id);
  if (!id) notFound();

  const user = await getCurrentUser();
  const staff = hasRole(user, 'STAFF');

  const thread = await db.forumThread.findUnique({
    where: { id },
    include: {
      category: true,
      posts: { orderBy: { createdAt: 'asc' }, include: { author: true, reactions: { select: { kind: true, userId: true } } } },
    },
  });
  if (!thread || (thread.category.staffOnlyView && !staff)) notFound();

  const editing = Number(searchParams.edit) || null;
  const quoted = thread.posts.find((p) => p.id === Number(searchParams.quote));
  const replyDefault = quoted ? `> **@${quoted.author.name}** wrote:\n${quoted.body.split('\n').slice(0, 12).map((l) => `> ${l}`).join('\n')}\n\n` : '';
  const canReply = !!user && (!thread.locked || staff);

  return (
    <div className="mx-auto max-w-4xl">
      <Link href={`/forums/${thread.category.slug}`} className="text-sm text-muted hover:text-white">← {thread.category.name}</Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
        <h1 className="font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
          {thread.locked && <span className="pill mr-2 bg-panel2 align-middle text-muted">Locked</span>}
          {thread.title}
        </h1>
        {staff && (
          <div className="flex gap-2">
            <form action={moderateThread}>
              <input type="hidden" name="id" value={thread.id} />
              <input type="hidden" name="action" value="pin" />
              <button className="btn-ghost text-xs">{thread.pinned ? 'Unpin' : 'Pin'}</button>
            </form>
            <form action={moderateThread}>
              <input type="hidden" name="id" value={thread.id} />
              <input type="hidden" name="action" value="lock" />
              <button className="btn-ghost text-xs">{thread.locked ? 'Unlock' : 'Lock'}</button>
            </form>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {thread.posts.map((p, i) => {
          const mine = user?.id === p.authorId;
          const canModify = mine || staff;
          return (
            <article key={p.id} id={`post-${p.id}`} className="card flex flex-col sm:flex-row">
              <div className="flex items-center gap-3 border-b border-line p-4 sm:w-44 sm:flex-col sm:border-b-0 sm:border-r sm:text-center">
                <Avatar src={p.author.avatar} name={p.author.name} size={56} />
                <div>
                  <p className="font-semibold text-white">{p.author.name}</p>
                  {p.author.role !== 'USER' && <span className={`pill ${roleBadge[p.author.role]}`}>{p.author.role}</span>}
                </div>
              </div>
              <div className="min-w-0 flex-1 p-5">
                <div className="mb-3 flex items-center justify-between text-xs text-muted">
                  <span>
                    <LocalTime iso={p.createdAt.toISOString()} style="short" />
                    {p.editedAt && ' · edited'}
                  </span>
                  {canModify && editing !== p.id && (
                    <span className="flex gap-3">
                      <Link href={`?edit=${p.id}#post-${p.id}`} className="hover:text-white">Edit</Link>
                      <form action={deletePost}>
                        <input type="hidden" name="id" value={p.id} />
                        <button className="hover:text-red-400">{i === 0 ? 'Delete thread' : 'Delete'}</button>
                      </form>
                    </span>
                  )}
                </div>
                {editing === p.id && canModify ? (
                  <form action={editPost} className="space-y-3">
                    <input type="hidden" name="id" value={p.id} />
                    <RichEditor name="body" label="Edit post" defaultValue={p.body} rows={8} />
                    <div className="flex gap-2">
                      <button className="btn-primary">Save</button>
                      <Link href={`/forums/thread/${thread.id}`} className="btn-ghost">Cancel</Link>
                    </div>
                  </form>
                ) : (
                  <>
                    <Markdown>{p.body}</Markdown>
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      {REACTIONS.map((r) => {
                        const count = p.reactions.filter((x) => x.kind === r.key).length;
                        const mineR = !!user && p.reactions.some((x) => x.kind === r.key && x.userId === user.id);
                        if (!user && count === 0) return null;
                        return (
                          <form key={r.key} action={toggleReaction}>
                            <input type="hidden" name="postId" value={p.id} />
                            <input type="hidden" name="kind" value={r.key} />
                            <button
                              disabled={!user}
                              title={r.label}
                              className={`react-btn chamfer-sm flex h-8 items-center gap-1 px-2 text-sm ${mineR ? 'bg-stencil/20 text-white' : 'bg-panel2 text-slate-300'} ${count === 0 ? 'opacity-50 hover:opacity-100' : ''}`}
                              style={{ ['--cut' as string]: '5px', boxShadow: mineR ? 'inset 0 0 0 1px #e3b23c' : 'inset 0 0 0 1px #2b3643' }}
                            >
                              <span aria-hidden>{r.emoji}</span>
                              {count > 0 && <span className="font-display font-bold">{count}</span>}
                              <span className="sr-only">{r.label}</span>
                            </button>
                          </form>
                        );
                      })}
                      {canReply && (
                        <Link href={`?quote=${p.id}#reply`} className="ml-auto font-display text-sm font-bold text-muted hover:text-white">
                          Quote
                        </Link>
                      )}
                    </div>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-8">
        {canReply ? (
          <form action={replyToThread} id="reply" className="card space-y-3 p-5">
            <input type="hidden" name="threadId" value={thread.id} />
            <RichEditor key={quoted?.id ?? 'new'} name="body" label="Reply" rows={6} defaultValue={replyDefault} />
            <button className="btn-primary">Post reply</button>
          </form>
        ) : !user ? (
          <p className="card p-5 text-center text-muted"><Link href="/login" className="text-accent">Sign in</Link> to reply.</p>
        ) : (
          <p className="card p-5 text-center text-muted">This thread is locked.</p>
        )}
      </div>
    </div>
  );
}
