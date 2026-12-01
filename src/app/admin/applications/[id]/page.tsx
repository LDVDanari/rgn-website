import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import { reviewApplication } from '@/actions/applications';
import LocalTime from '@/components/LocalTime';
import Avatar from '@/components/Avatar';

type Answer = { label: string; value: string };

export default async function ReviewApplication({ params }: { params: { id: string } }) {
  requireModule('applications');
  const a = await db.application.findUnique({
    where: { id: Number(params.id) || 0 },
    include: { form: true, user: true, reviewer: true },
  });
  if (!a) notFound();

  const history = await db.application.findMany({
    where: { userId: a.userId, id: { not: a.id } },
    orderBy: { createdAt: 'desc' },
    include: { form: true },
  });
  const answers = a.answers as unknown as Answer[];

  return (
    <div className="max-w-3xl">
      <Link href="/admin/applications" className="text-sm text-muted hover:text-white">← Applications</Link>
      <div className="mt-4 flex items-center gap-4">
        <Avatar src={a.user.avatar} name={a.user.name} size={56} />
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-white">{a.user.name}</h1>
          <p className="text-sm text-muted">
            {a.form.name} · <LocalTime iso={a.createdAt.toISOString()} style="short" /> ·{' '}
            <a href={`https://steamcommunity.com/profiles/${a.user.steamId}`} target="_blank" rel="noreferrer" className="text-accent">{a.user.steamId}</a>
          </p>
        </div>
      </div>

      <div className="card mt-6 divide-y divide-line">
        {answers.map((ans, i) => (
          <div key={i} className="p-5">
            <p className="label">{ans.label}</p>
            <p className="whitespace-pre-wrap text-slate-200">{ans.value || <span className="text-muted">No answer</span>}</p>
          </div>
        ))}
      </div>

      <form action={reviewApplication} className="card mt-6 space-y-4 p-5">
        <input type="hidden" name="id" value={a.id} />
        <p className="label">Decision · currently {a.status}{a.reviewer && ` (by ${a.reviewer.name})`}</p>
        <textarea name="reviewNote" rows={3} defaultValue={a.reviewNote ?? ''} className="input" placeholder="Note shown to the applicant (optional)" />
        <div className="flex flex-wrap gap-2">
          <button name="status" value="ACCEPTED" className="btn bg-emerald-700 text-white hover:bg-emerald-600">Accept</button>
          <button name="status" value="DENIED" className="btn-danger">Deny</button>
          {a.status !== 'PENDING' && <button name="status" value="PENDING" className="btn-ghost">Back to pending</button>}
        </div>
      </form>

      {history.length > 0 && (
        <div className="mt-6">
          <p className="label">Other applications by this user</p>
          <ul className="space-y-1 text-sm">
            {history.map((h) => (
              <li key={h.id}>
                <Link href={`/admin/applications/${h.id}`} className="hover:text-white">{h.form.name}: {h.status.toLowerCase()}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
