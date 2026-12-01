// Live chatbox. GET ?after=id returns new messages; POST { body } sends one;
// DELETE { id } (staff) removes one.
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';

export const dynamic = 'force-dynamic';

const lastSent = new Map<number, number>(); // simple per-process rate limit

function shape(m: { id: number; body: string; createdAt: Date; user: { id: number; name: string; avatar: string | null; role: string } }) {
  return { id: m.id, body: m.body, at: m.createdAt.toISOString(), user: m.user };
}

export async function GET(req: NextRequest) {
  if (!isEnabled('chat')) return NextResponse.json({ messages: [] }, { status: 404 });
  const after = Number(req.nextUrl.searchParams.get('after')) || 0;
  const rows = await db.chatMessage.findMany({
    where: after ? { id: { gt: after } } : {},
    orderBy: { id: 'desc' },
    take: 40,
    include: { user: { select: { id: true, name: true, avatar: true, role: true } } },
  });
  return NextResponse.json({ messages: rows.reverse().map(shape) });
}

export async function POST(req: NextRequest) {
  if (!isEnabled('chat')) return NextResponse.json({ ok: false }, { status: 404 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: 'Sign in to chat.' }, { status: 401 });
  const now = Date.now();
  if (now - (lastSent.get(user.id) ?? 0) < 2500) return NextResponse.json({ ok: false, error: 'Slow down a little.' }, { status: 429 });
  const { body } = await req.json().catch(() => ({}));
  const text = String(body ?? '').trim().slice(0, 300);
  if (!text) return NextResponse.json({ ok: false, error: 'Message is empty.' }, { status: 400 });
  lastSent.set(user.id, now);
  const m = await db.chatMessage.create({ data: { userId: user.id, body: text }, include: { user: { select: { id: true, name: true, avatar: true, role: true } } } });
  return NextResponse.json({ ok: true, message: shape(m) });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!hasRole(user, 'STAFF')) return NextResponse.json({ ok: false }, { status: 403 });
  const { id } = await req.json().catch(() => ({}));
  await db.chatMessage.delete({ where: { id: Number(id) } }).catch(() => {});
  return NextResponse.json({ ok: true });
}
