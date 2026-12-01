import { NextResponse } from 'next/server';
import { destroySession } from '@/lib/session';
import { siteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

// POST only, so a link/image on another site can't log people out.
export function POST() {
  destroySession();
  return NextResponse.redirect(siteUrl('/'), { status: 303 });
}
