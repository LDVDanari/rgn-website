import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SignJWT, jwtVerify } from 'jose';
import type { Role, User } from '@prisma/client';
import { db } from './db';

const COOKIE = 'rgn_session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('SESSION_SECRET must be set (32+ characters).');
  return new TextEncoder().encode(s);
}

export async function createSession(userId: number) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
}

export function destroySession() {
  cookies().delete(COOKIE);
}

/** The signed-in user, freshly loaded so role changes apply immediately. */
export async function getCurrentUser(): Promise<User | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const user = await db.user.findUnique({ where: { id: Number(payload.uid) } });
    if (!user || user.banned) return null;
    return user;
  } catch {
    return null;
  }
}

const rank: Record<Role, number> = { USER: 0, STAFF: 1, ADMIN: 2 };

export function hasRole(user: Pick<User, 'role'> | null, min: Role) {
  return !!user && rank[user.role] >= rank[min];
}

/** For pages and server actions. Redirects to login, or 404-style forbidden. */
export async function requireUser(min: Role = 'USER') {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!hasRole(user, min)) redirect('/?forbidden=1');
  return user;
}
