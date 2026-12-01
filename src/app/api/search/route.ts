// GET /api/search?q=... — powers the Ctrl+K HoloNet search.
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import { planets } from '@/config/galaxy';

export const dynamic = 'force-dynamic';

type Hit = { type: string; title: string; sub?: string; url: string };

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get('q') || '').trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ hits: [] });
  const user = await getCurrentUser();
  const staff = hasRole(user, 'STAFF');
  const like = { contains: q };
  const hits: Hit[] = [];

  const [events, batts, threads, pages, news, people] = await Promise.all([
    isEnabled('events') ? db.event.findMany({ where: { title: like }, orderBy: { startsAt: 'desc' }, take: 5 }) : [],
    isEnabled('battalions') ? db.battalion.findMany({ where: { OR: [{ name: like }, { shortName: like }] }, take: 5 }) : [],
    isEnabled('forums')
      ? db.forumThread.findMany({ where: { title: like, ...(staff ? {} : { category: { staffOnlyView: false } }) }, orderBy: { lastPostAt: 'desc' }, take: 5, include: { category: { select: { name: true } } } })
      : [],
    isEnabled('archive') ? db.archivePage.findMany({ where: { OR: [{ title: like }, { summary: like }, { body: like }] }, take: 6 }) : [],
    isEnabled('announcements') ? db.announcement.findMany({ where: { title: like }, orderBy: { createdAt: 'desc' }, take: 4 }) : [],
    db.user.findMany({ where: { name: like, banned: false }, take: 4, select: { id: true, name: true } }),
  ]);

  pages.forEach((p) => hits.push({ type: 'Archive', title: p.title, sub: p.summary ?? undefined, url: `/archive/${p.slug}` }));
  events.forEach((e) => hits.push({ type: 'Operation', title: e.title, sub: e.startsAt.toISOString(), url: `/events/${e.id}` }));
  batts.forEach((b) => hits.push({ type: 'Battalion', title: b.name, sub: b.tagline ?? undefined, url: `/battalions/${b.slug}` }));
  threads.forEach((t) => hits.push({ type: 'Forum', title: t.title, sub: t.category.name, url: `/forums/thread/${t.id}` }));
  news.forEach((n) => hits.push({ type: 'News', title: n.title, url: `/announcements/${n.slug}` }));
  people.forEach((u) => hits.push({ type: 'Trooper', title: u.name, url: `/trooper/${u.id}` }));
  if (isEnabled('events')) planets.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).forEach((p) => hits.push({ type: 'Planet', title: p.name, sub: p.region, url: '/map' }));

  return NextResponse.json({ hits: hits.slice(0, 20) });
}
