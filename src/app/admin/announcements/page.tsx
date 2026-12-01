import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { createAnnouncement, deleteAnnouncement, togglePinAnnouncement } from '@/actions/announcements';
import PageHeader from '@/components/PageHeader';
import MarkdownField from '@/components/MarkdownField';
import LocalTime from '@/components/LocalTime';

export default async function AdminAnnouncements() {
  requireModule('announcements');
  const items = await db.announcement.findMany({ orderBy: { createdAt: 'desc' }, take: 50, include: { author: true } });
  const discord = !!process.env.DISCORD_ANNOUNCEMENTS_WEBHOOK;

  return (
    <>
      <PageHeader title="Announcements" />
      <form action={createAnnouncement} className="card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" name="title" required maxLength={150} className="input" />
        </div>
        <MarkdownField name="body" label="Body" rows={12} />
        <div className="flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="pinned" /> Pin to top</label>
          <label className={`flex items-center gap-2 ${discord ? '' : 'opacity-40'}`}>
            <input type="checkbox" name="postToDiscord" defaultChecked={discord} disabled={!discord} /> Post to Discord
          </label>
          <label className={`flex items-center gap-2 ${discord && process.env.DISCORD_PING_ROLE_ID ? '' : 'opacity-40'}`}>
            <input type="checkbox" name="ping" disabled={!discord || !process.env.DISCORD_PING_ROLE_ID} /> Ping role
          </label>
        </div>
        {!discord && <p className="text-xs text-muted">Set DISCORD_ANNOUNCEMENTS_WEBHOOK to post to Discord.</p>}
        <button className="btn-primary">Publish</button>
      </form>

      <h2 className="h-section mb-3 mt-10">Published</h2>
      <div className="card divide-y divide-line">
        {items.length === 0 && <p className="p-5 text-muted">Nothing yet.</p>}
        {items.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <Link href={`/announcements/${a.slug}`} className="font-semibold text-white hover:text-accent">
                {a.pinned && '📌 '}{a.title}
              </Link>
              <p className="text-xs text-muted">{a.author.name} · <LocalTime iso={a.createdAt.toISOString()} style="date" /></p>
            </div>
            <form action={togglePinAnnouncement}>
              <input type="hidden" name="id" value={a.id} />
              <button className="btn-ghost text-xs">{a.pinned ? 'Unpin' : 'Pin'}</button>
            </form>
            <form action={deleteAnnouncement}>
              <input type="hidden" name="id" value={a.id} />
              <button className="btn-danger text-xs">Delete</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
