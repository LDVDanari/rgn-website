// /u/Name → that trooper's ID card (used by @mentions).
import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: { name: string } }) {
  const user = await db.user.findFirst({ where: { name: decodeURIComponent(params.name), banned: false }, select: { id: true } });
  return NextResponse.redirect(siteUrl(user ? `/trooper/${user.id}` : '/forums'));
}
