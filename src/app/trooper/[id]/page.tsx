import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';
import { ctNumber } from '@/lib/trooper';
import { site } from '@/config/site';
import TrooperCard from '@/components/TrooperCard';
import CopyLink from '@/components/CopyLink';

async function load(id: string) {
  const n = Number(id);
  if (!n) return null;
  return db.user.findUnique({ where: { id: n }, include: { battalion: { select: { name: true, shortName: true, color: true } } } });
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const u = await load(params.id);
  if (!u || u.banned) return {};
  const title = `${ctNumber(u.steamId)} ${u.name}`;
  const description = `${u.battalion?.name ?? 'Unassigned'} · ${site.name}`;
  return { title, description, openGraph: { title, description }, twitter: { card: 'summary_large_image' } };
}

export default async function TrooperPage({ params }: { params: { id: string } }) {
  const [u, me] = await Promise.all([load(params.id), getCurrentUser()]);
  if (!u || u.banned) notFound();
  const mine = me?.id === u.id;

  return (
    <div className="py-6">
      <div className="card-drop">
        <TrooperCard user={u} />
      </div>
      <div className="mx-auto mt-8 flex max-w-[520px] flex-wrap items-center justify-center gap-3">
        <CopyLink label="Copy card link" />
        {mine && (
          <Link href="/profile" className="btn-ghost">
            Change battalion
          </Link>
        )}
      </div>
      <p className="mx-auto mt-4 max-w-[520px] text-center text-sm text-muted">
        Paste the link in Discord and it shows up as a card.
      </p>
    </div>
  );
}
