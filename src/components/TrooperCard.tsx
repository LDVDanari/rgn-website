/* eslint-disable @next/next/no-img-element */
// Trooper ID card: an armor-plate credential with the player's Steam avatar,
// CT number, clearance, and home battalion stripe.
import { site } from '@/config/site';
import { barcode, clearance, ctNumber } from '@/lib/trooper';
import type { Role } from '@prisma/client';
import { RibbonBar, type MedalLook } from './MedalBadge';

export type CardUser = {
  name: string;
  steamId: string;
  avatar: string | null;
  role: Role;
  createdAt: Date;
  battalion: { name: string; shortName: string; color: string } | null;
  medals?: MedalLook[];
  opsAttended?: number;
};

export default function TrooperCard({ user }: { user: CardUser }) {
  const color = user.battalion?.color ?? '#a3adb8';
  const c = clearance[user.role];
  return (
    <div className="tilt id-card plate chamfer relative mx-auto w-full max-w-[520px] overflow-hidden text-ink" style={{ ['--cut' as string]: '22px' }}>
      <div className="id-shine pointer-events-none absolute inset-0" />
      {/* battalion stripe */}
      <div className="h-3" style={{ background: color }} />
      <div className="flex items-center justify-between px-6 pt-4">
        <span className="font-stencil text-xl">{site.shortName}</span>
        <span className="font-display text-[10px] font-bold tracking-[0.12em] text-ink/60 sm:text-xs sm:tracking-[0.15em]">GRAND ARMY ID</span>
      </div>

      <div className="grid grid-cols-[84px_1fr] gap-4 px-5 pb-5 pt-4 sm:grid-cols-[112px_1fr] sm:gap-5 sm:px-6">
        <div className="chamfer-sm relative h-[104px] w-[84px] overflow-hidden bg-ink sm:h-[136px] sm:w-[112px]">
          {user.avatar ? (
            <img src={user.avatar} alt="" className="h-full w-full object-cover grayscale-[35%] contrast-125" />
          ) : (
            <span className="grid h-full w-full place-items-center font-stencil text-5xl text-armor">{user.name.slice(0, 1)}</span>
          )}
          <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(255_255_255/0.06)_0_1px,transparent_1px_3px)]" />
        </div>
        <div className="min-w-0">
          <p className="font-stencil text-3xl leading-none sm:text-4xl">{ctNumber(user.steamId)}</p>
          <p className="mt-1 truncate font-display text-xl font-extrabold">{user.name}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs sm:gap-x-4 sm:text-sm">
            <div>
              <dt className="font-display text-xs font-bold text-ink/50">Battalion</dt>
              <dd className="font-bold">{user.battalion?.name ?? 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold text-ink/50">Clearance</dt>
              <dd className="font-bold">
                {c.level} {c.label}
              </dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold text-ink/50">Enlisted</dt>
              <dd className="font-bold">{user.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</dd>
            </div>
            <div>
              <dt className="font-display text-xs font-bold text-ink/50">Ops attended</dt>
              <dd className="font-bold">{user.opsAttended ?? 0}</dd>
            </div>
          </dl>
        </div>
      </div>

      {user.medals && user.medals.length > 0 && (
        <div className="px-6 pb-3">
          <RibbonBar medals={user.medals.slice(0, 12)} />
        </div>
      )}
      <div className="flex items-end justify-between gap-4 border-t border-ink/10 px-6 py-3">
        <div className="flex h-8 min-w-0 items-end gap-[2px] overflow-hidden" aria-hidden>
          {barcode(user.steamId).map((wdt, i) => (
            <span key={i} className="h-full bg-ink" style={{ width: wdt }} />
          ))}
        </div>
        {user.battalion && (
          <span className="font-stencil text-3xl leading-none" style={{ color }}>
            {user.battalion.shortName}
          </span>
        )}
      </div>
    </div>
  );
}
