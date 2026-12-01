import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { excerpt } from '@/lib/utils';
import Markdown from '@/components/Markdown';
import LocalTime from '@/components/LocalTime';
import Avatar from '@/components/Avatar';

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const a = await db.announcement.findUnique({ where: { slug: params.slug } });
  return a ? { title: a.title, description: excerpt(a.body, 160) } : {};
}

export default async function AnnouncementPage({ params }: { params: { slug: string } }) {
  requireModule('announcements');
  const a = await db.announcement.findUnique({ where: { slug: params.slug }, include: { author: true } });
  if (!a) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/announcements" className="text-sm text-muted hover:text-white">← All news</Link>
      <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-wide text-white sm:text-5xl">{a.title}</h1>
      <div className="mt-4 flex items-center gap-3 border-b border-line pb-6 text-sm text-muted">
        <Avatar src={a.author.avatar} name={a.author.name} size={28} />
        <span className="text-slate-300">{a.author.name}</span>·
        <LocalTime iso={a.createdAt.toISOString()} style="date" />
      </div>
      <div className="mt-8">
        <Markdown>{a.body}</Markdown>
      </div>
    </article>
  );
}
