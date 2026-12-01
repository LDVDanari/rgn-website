'use client';
// Live countdown to the next deployment. Each unit re-mounts when it changes,
// so the digits "tick" in.
import { useEffect, useState } from 'react';

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export default function Countdown({ iso }: { iso: string }) {
  const target = new Date(iso).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = parts(now === null ? 0 : target - now);
  const live = now !== null && target - now <= 0;
  const units: [string, number][] = [
    ['days', p.d],
    ['hrs', p.h],
    ['min', p.m],
    ['sec', p.s],
  ];

  if (live) {
    return <p className="font-stencil text-5xl text-stencil sm:text-6xl">Deploying now</p>;
  }

  return (
    <div className="flex items-end gap-2 sm:gap-3" role="timer" aria-label="Time until deployment">
      {units.map(([label, v], i) => (
        <div key={label} className="flex items-end gap-2 sm:gap-3">
          <div className="text-center">
            <span key={now === null ? 'x' : v} className={`tick block font-stencil text-[clamp(1.9rem,8vw,3.5rem)] lg:text-[clamp(2.2rem,3.4vw,3.5rem)] leading-none tabular-nums text-stencil ${now === null ? 'opacity-30' : ''}`}>
              {String(v).padStart(2, '0')}
            </span>
            <span className="mt-1 block font-display text-xs font-bold text-muted">{label}</span>
          </div>
          {i < units.length - 1 && <span className="pb-6 font-stencil text-3xl text-stencil/40">:</span>}
        </div>
      ))}
    </div>
  );
}
