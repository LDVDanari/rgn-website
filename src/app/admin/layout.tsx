import Link from 'next/link';
import { requireUser, hasRole } from '@/lib/session';
import { isEnabled } from '@/lib/modules';
import type { ModuleKey } from '@/config/site';

export const metadata = { title: 'Admin' };

const items: { href: string; label: string; module?: ModuleKey; adminOnly?: boolean }[] = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/announcements', label: 'Announcements', module: 'announcements' },
  { href: '/admin/events', label: 'Events & Ops', module: 'events' },
  { href: '/admin/applications', label: 'Applications', module: 'applications' },
  { href: '/admin/forms', label: 'Application Forms', module: 'applications', adminOnly: true },
  { href: '/admin/battalions', label: 'Battalions', module: 'battalions', adminOnly: true },
  { href: '/admin/forums', label: 'Forum Categories', module: 'forums', adminOnly: true },
  { href: '/admin/archive', label: 'Holocron Archive', module: 'archive' },
  { href: '/admin/medals', label: 'Medals', module: 'medals' },
  { href: '/admin/debriefs', label: 'Op Debriefs', module: 'events' },
  { href: '/admin/users', label: 'Users & Roles', adminOnly: true },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('STAFF');
  const admin = hasRole(user, 'ADMIN');
  const visible = items.filter((i) => (!i.module || isEnabled(i.module)) && (!i.adminOnly || admin));

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside>
        <p className="label mb-3">Admin panel · {user.role}</p>
        <nav className="card flex flex-row flex-wrap gap-1 p-2 lg:flex-col">
          {visible.map((i) => (
            <Link key={i.href} href={i.href} className="rounded px-3 py-2 text-sm text-slate-300 hover:bg-panel2 hover:text-white">
              {i.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
