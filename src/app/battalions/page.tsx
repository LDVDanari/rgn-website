/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import PageHeader from '@/components/PageHeader';

export const metadata = { title: 'Battalions' };

export default async function BattalionsPage() {
  requireModule('battalions');
  const battalions = await db.battalion.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] });

  return (
    <>
      <PageHeader title="Battalions" subtitle="The units of the Grand Army of the Republic" />
      <div className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {battalions.length === 0 && <p className="card p-6 text-muted">No battalions have been added yet.</p>}
        {battalions.map((b) => (
          <Link
            key={b.id}
            href={`/battalions/${b.slug}`}
            className="card group overflow-hidden transition hover:-translate-y-0.5"
            style={{ borderTopColor: b.color, borderTopWidth: 4 }}
          >
            <div className="flex items-center gap-4 p-5">
              {b.logoUrl ? (
                <img src={b.logoUrl} alt="" className="h-16 w-16 object-contain" />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded font-display text-xl font-bold" style={{ background: `${b.color}22`, color: b.color }}>
                  {b.shortName}
                </div>
              )}
              <div>
                <h2 className="font-display text-xl font-bold uppercase tracking-wide text-white">{b.name}</h2>
                {b.tagline && <p className="text-sm text-muted">{b.tagline}</p>}
                <span className={`pill mt-2 ${b.recruiting ? 'bg-emerald-950 text-emerald-300' : 'bg-panel2 text-muted'}`}>
                  {b.recruiting ? 'Recruiting' : 'Closed'}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
