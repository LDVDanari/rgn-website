import Link from 'next/link';
import { db } from '@/lib/db';
import { isEnabled } from '@/lib/modules';
import PageHeader from '@/components/PageHeader';

export default async function AdminDashboard() {
  const [users, pendingApps, upcoming, threads] = await Promise.all([
    db.user.count(),
    isEnabled('applications') ? db.application.count({ where: { status: 'PENDING' } }) : 0,
    isEnabled('events') ? db.event.count({ where: { startsAt: { gte: new Date() }, cancelled: false } }) : 0,
    isEnabled('forums') ? db.forumThread.count() : 0,
  ]);

  const stats = [
    { label: 'Registered users', value: users, href: '/admin/users' },
    isEnabled('applications') && { label: 'Pending applications', value: pendingApps, href: '/admin/applications' },
    isEnabled('events') && { label: 'Upcoming events', value: upcoming, href: '/admin/events' },
    isEnabled('forums') && { label: 'Forum threads', value: threads, href: '/forums' },
  ].filter(Boolean) as { label: string; value: number; href: string }[];

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="card p-5 transition hover:border-accent/50">
            <p className="font-display text-4xl font-bold text-white">{s.value}</p>
            <p className="text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        {isEnabled('announcements') && <Link href="/admin/announcements" className="btn-primary">Post announcement</Link>}
        {isEnabled('events') && <Link href="/admin/events" className="btn-primary">Schedule an op</Link>}
      </div>
    </>
  );
}
