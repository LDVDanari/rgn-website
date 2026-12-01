import Link from 'next/link';
import { db } from '@/lib/db';
import { requireModule } from '@/lib/modules';
import PageHeader from '@/components/PageHeader';
import LocalTime from '@/components/LocalTime';
import Avatar from '@/components/Avatar';

const tabs = ['PENDING', 'ACCEPTED', 'DENIED'] as const;
const statusStyle = { PENDING: 'bg-amber-950 text-amber-300', ACCEPTED: 'bg-emerald-950 text-emerald-300', DENIED: 'bg-red-950 text-red-300' } as const;

export default async function AdminApplications({ searchParams }: { searchParams: { status?: string } }) {
  requireModule('applications');
  const status = tabs.find((t) => t === searchParams.status) ?? 'PENDING';
  const apps = await db.application.findMany({
    where: { status },
    orderBy: { createdAt: status === 'PENDING' ? 'asc' : 'desc' },
    take: 100,
    include: { form: true, user: true, reviewer: true },
  });

  return (
    <>
      <PageHeader
        title="Applications"
        action={
          <div className="flex gap-2">
            {tabs.map((t) => (
              <Link key={t} href={`?status=${t}`} className={t === status ? 'btn-primary' : 'btn-ghost'}>{t.toLowerCase()}</Link>
            ))}
          </div>
        }
      />
      <div className="card divide-y divide-line">
        {apps.length === 0 && <p className="p-5 text-muted">Nothing here.</p>}
        {apps.map((a) => (
          <Link key={a.id} href={`/admin/applications/${a.id}`} className="flex items-center gap-3 p-4 hover:bg-panel2">
            <Avatar src={a.user.avatar} name={a.user.name} size={36} />
            <div className="flex-1">
              <p className="font-semibold text-white">{a.user.name} <span className="font-normal text-muted">· {a.form.name}</span></p>
              <p className="text-xs text-muted">
                <LocalTime iso={a.createdAt.toISOString()} style="short" />
                {a.reviewer && ` · reviewed by ${a.reviewer.name}`}
              </p>
            </div>
            <span className={`pill ${statusStyle[a.status]}`}>{a.status}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
