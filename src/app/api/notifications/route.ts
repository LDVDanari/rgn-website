// GET: latest notifications + unread count. POST { all: true } or { id }: mark read.
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ items: [], unread: 0 });
  const [items, unread] = await Promise.all([
    db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 20 }),
    db.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  return NextResponse.json({ items, unread });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  if (body.all) await db.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  else if (Number(body.id)) await db.notification.updateMany({ where: { id: Number(body.id), userId: user.id }, data: { read: true } });
  return NextResponse.json({ ok: true });
}
