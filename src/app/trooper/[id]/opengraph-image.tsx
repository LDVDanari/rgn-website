// Share image for Discord/Twitter embeds of a Trooper ID card.
import { ImageResponse } from 'next/og';
import { db } from '@/lib/db';
import { clearance, ctNumber } from '@/lib/trooper';
import { site } from '@/config/site';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({ params }: { params: { id: string } }) {
  const u = await db.user
    .findUnique({ where: { id: Number(params.id) || 0 }, include: { battalion: { select: { name: true, shortName: true, color: true } } } })
    .catch(() => null);
  const name = u?.name ?? 'Unknown trooper';
  const color = u?.battalion?.color ?? '#a3adb8';
  const c = u ? clearance[u.role] : clearance.USER;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#10151b' }}>
        <div style={{ width: 960, height: 500, display: 'flex', flexDirection: 'column', background: '#e7ebef', color: '#151a20' }}>
          <div style={{ height: 24, background: color }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '24px 48px 0', fontSize: 28, fontWeight: 700 }}>
            <span>{site.shortName}</span>
            <span style={{ fontSize: 20, opacity: 0.6, letterSpacing: 4 }}>GRAND ARMY IDENTIFICATION</span>
          </div>
          <div style={{ display: 'flex', padding: '32px 48px', gap: 40 }}>
            {u?.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={u.avatar} width={220} height={260} style={{ objectFit: 'cover' }} alt="" />
            ) : (
              <div style={{ width: 220, height: 260, background: '#151a20', color: '#e7ebef', fontSize: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{name.slice(0, 1)}</div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1 }}>{u ? ctNumber(u.steamId) : 'CT-0000'}</div>
              <div style={{ fontSize: 44, fontWeight: 700, marginTop: 8 }}>{name}</div>
              <div style={{ display: 'flex', gap: 48, marginTop: 36, fontSize: 28 }}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 18, opacity: 0.5 }}>BATTALION</span>
                  <span style={{ fontWeight: 700 }}>{u?.battalion?.name ?? 'Unassigned'}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: 18, opacity: 0.5 }}>CLEARANCE</span>
                  <span style={{ fontWeight: 700 }}>
                    {c.level} {c.label}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
