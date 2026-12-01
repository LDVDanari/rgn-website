import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { fetchSteamProfile, verifySteamCallback } from '@/lib/steam';
import { createSession } from '@/lib/session';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const steamId = await verifySteamCallback(req.nextUrl.searchParams);
  if (!steamId) return NextResponse.redirect(siteUrl('/login?error=steam'));

  const profile = await fetchSteamProfile(steamId);
  const admins = (process.env.ADMIN_STEAM_IDS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const isBootAdmin = admins.includes(steamId);

  const user = await db.user.upsert({
    where: { steamId },
    create: {
      steamId,
      name: profile?.name ?? `Trooper ${steamId.slice(-4)}`,
      avatar: profile?.avatar ?? null,
      role: isBootAdmin ? 'ADMIN' : 'USER',
    },
    update: {
      lastSeen: new Date(),
      ...(profile ? { name: profile.name, avatar: profile.avatar } : {}),
      ...(isBootAdmin ? { role: 'ADMIN' } : {}),
    },
  });

  if (user.banned) return NextResponse.redirect(siteUrl('/login?error=banned'));

  await createSession(user.id);
  return NextResponse.redirect(siteUrl('/'));
}
