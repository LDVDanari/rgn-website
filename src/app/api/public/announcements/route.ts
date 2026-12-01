// GET /api/public/announcements?limit=5
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import { excerpt, siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!isEnabled('announcements')) return NextResponse.json({ error: 'disabled' }, { status: 404 });
  const limit = Math.min(20, Number(req.nextUrl.searchParams.get('limit')) || 5);

  const items = await db.announcement.findMany({
    orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
    take: limit,
    include: { author: { select: { name: true } } },
  });

  return NextResponse.json(
    items.map((a) => ({
      id: a.id,
      title: a.title,
      summary: excerpt(a.body, 240),
      pinned: a.pinned,
      author: a.author.name,
      createdAt: a.createdAt.toISOString(),
      url: siteUrl(`/announcements/${a.slug}`),
    })),
    { headers: { 'Cache-Control': 'public, max-age=60' } },
  );
}
