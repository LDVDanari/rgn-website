import Link from 'next/link';
import { site } from '@/config/site';
import { enabledNav } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import Avatar from './Avatar';

export default async function Navbar() {
  const user = await getCurrentUser();
  const links = enabledNav();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded bg-accent font-display text-lg font-bold text-white">
            {site.shortName.slice(0, 1)}
          </span>
          <span className="hidden whitespace-nowrap font-display text-xl font-bold uppercase tracking-wider xl:block">{site.name}</span>
          <span className="font-display text-xl font-bold uppercase tracking-wider xl:hidden">{site.shortName}</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded px-3 py-2 font-display text-sm font-semibold uppercase tracking-wider text-slate-300 hover:bg-panel2 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <a href={site.discordInvite} target="_blank" rel="noreferrer" className="btn-ghost hidden sm:inline-flex">
            Discord
          </a>
          {user ? (
            <>
              {hasRole(user, 'STAFF') && (
                <Link href="/admin" className="btn-ghost">
                  Admin
                </Link>
              )}
              <div className="flex items-center gap-2">
                <Avatar src={user.avatar} name={user.name} size={32} />
                <span className="hidden text-sm lg:block">{user.name}</span>
              </div>
              <form action="/api/auth/logout" method="post">
                <button className="text-xs text-muted hover:text-white">Log out</button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn-primary">
              Sign in
            </Link>
          )}
        </div>
      </div>

      {/* Mobile nav */}
      <nav className="container-x flex gap-1 overflow-x-auto pb-2 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap rounded px-3 py-1 font-display text-xs font-semibold uppercase tracking-wider text-slate-300 hover:bg-panel2">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
