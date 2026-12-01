import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { getCurrentUser } from '@/lib/session';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';

export const metadata = { title: 'Applications' };

const statusStyle = {
  PENDING: 'bg-amber-950 text-amber-300',
  ACCEPTED: 'bg-emerald-950 text-emerald-300',
  DENIED: 'bg-red-950 text-red-300',
} as const;

export default async function ApplicationsPage({ searchParams }: { searchParams: { submitted?: string; already?: string } }) {
  requireModule('applications');
  const user = await getCurrentUser();

  const [forms, mine] = await Promise.all([
    db.applicationForm.findMany({ where: { open: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
    user
      ? db.application.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, include: { form: true } })
      : [],
  ]);

  return (
    <>
      <PageHeader title="Applications" subtitle="Join the staff team, a battalion, or a special unit" />

      {searchParams.submitted && (
        <p className="mb-6 rounded border border-emerald-900 bg-emerald-950/50 p-4 text-emerald-300">
          Application submitted. Staff will review it, and you can check its status below.
        </p>
      )}
      {searchParams.already && (
        <p className="mb-6 rounded border border-amber-900 bg-amber-950/50 p-4 text-amber-300">
          You already have a pending application for that. Please wait for it to be reviewed.
        </p>
      )}

      <div className="stagger grid gap-4 sm:grid-cols-2">
        {forms.length === 0 && <p className="card p-6 text-muted">No applications are open right now.</p>}
        {forms.map((f) => (
          <div key={f.id} className="card flex flex-col p-6">
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">{f.name}</h2>
            {f.description && <p className="mt-2 flex-1 whitespace-pre-line text-sm text-slate-400">{f.description}</p>}
            <Link href={user ? `/applications/${f.slug}` : '/login'} className="btn-primary mt-5 self-start">
              {user ? 'Apply' : 'Sign in to apply'}
            </Link>
          </div>
        ))}
      </div>

      {mine.length > 0 && (
        <section className="mt-12">
          <h2 className="h-section mb-4">Your applications</h2>
          <div className="card divide-y divide-line">
            {mine.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="flex-1">
                  <p className="font-semibold text-white">{a.form.name}</p>
                  <p className="text-xs text-muted">Submitted <LocalTime iso={a.createdAt.toISOString()} style="date" /></p>
                  {a.reviewNote && a.status !== 'PENDING' && <p className="mt-1 text-sm text-slate-400">“{a.reviewNote}”</p>}
                </div>
                <span className={`pill ${statusStyle[a.status]}`}>{a.status}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
