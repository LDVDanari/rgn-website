import Link from 'next/link';
import { site } from '@/config/site';
import { enabledNav } from '@/lib/modules';
import { getCurrentUser, hasRole } from '@/lib/session';
import Avatar from './Avatar';
import NotificationBell from './NotificationBell';
import SearchButton from './SearchButton';
import { isEnabled } from '@/lib/modules';

export default async function Navbar() {
  const user = await getCurrentUser().catch(() => null);
  const links = enabledNav();

  return (
    <header className="plate sticky top-0 z-40 shadow-[0_6px_24px_-12px_rgb(0_0_0/0.8)]">
      <div className="container-x flex h-16 items-center gap-6">
        <Link href="/" className="flex items-center gap-3 text-ink">
          <span className="chamfer-sm grid h-10 w-10 place-items-center bg-accent font-stencil text-xl text-white">R</span>
          <span className="hidden whitespace-nowrap leading-none xl:block">
            <span className="block font-stencil text-2xl">RANCOR</span>
            <span className="block whitespace-nowrap font-display text-[11px] font-bold tracking-[0.18em] text-ink/60">GAMING NETWORK</span>
          </span>
          <span className="font-stencil text-2xl xl:hidden">RGN</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-0 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link px-2 py-2 font-display text-[16px] xl:px-2.5 xl:text-[17px] font-bold text-ink/80 hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <SearchButton />
          <a href={site.discordInvite} target="_blank" rel="noreferrer" className={`hidden font-display text-[15px] font-bold text-ink/70 hover:text-ink ${user ? '2xl:block' : 'sm:block'}`}>
            Discord
          </a>
          {user ? (
            <>
              {hasRole(user, 'STAFF') && (
                <Link href="/admin" className="btn-armor hidden px-4 py-2 sm:inline-flex">
                  Command
                </Link>
              )}
              {isEnabled('notifications') && <NotificationBell />}
              <Link href="/deck" className="flex items-center gap-2" title="Your command deck">
                <Avatar src={user.avatar} name={user.name} size={32} />
                <span className="hidden text-sm font-bold text-ink 2xl:block">{user.name}</span>
              </Link>
              <form action="/api/auth/logout" method="post">
                <button className="text-xs text-ink/60 hover:text-ink">Log out</button>
              </form>
            </>
          ) : (
            <Link href="/login" className="btn-primary px-4 py-2">
              Sign in
            </Link>
          )}
        </div>
      </div>

      <nav className="container-x flex gap-1 overflow-x-auto pb-2 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap px-3 py-1 font-display text-sm font-bold text-ink/80">
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
