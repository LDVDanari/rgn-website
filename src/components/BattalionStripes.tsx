'use client';
// Battalions as a row of armor-color stripes. Hover, focus or tap a stripe
// and it opens into that battalion's panel.
import Link from 'next/link';
import { useState } from 'react';

type B = { id: number; slug: string; name: string; shortName: string; tagline: string | null; color: string; recruiting: boolean };

export default function BattalionStripes({ battalions }: { battalions: B[] }) {
  const [active, setActive] = useState(0);
  if (!battalions.length) return null;

  return (
    <div className="flex h-auto flex-col gap-1.5 md:h-[340px] md:flex-row">
      {battalions.map((b, i) => {
        const open = i === active;
        return (
          <div
            key={b.id}
            className={`chamfer group relative overflow-hidden transition-[flex-grow,background-color] ${open ? "min-h-[240px] md:min-h-0" : "min-h-[56px] md:min-h-0"} duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]`}
            style={{ flexGrow: open ? 6 : 1, flexBasis: 0, background: open ? `linear-gradient(160deg, ${b.color}40, #161d26 55%)` : '#161d26', boxShadow: `inset 0 4px 0 ${b.color}` }}
            onMouseEnter={() => setActive(i)}
          >
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="flex h-full w-full items-start gap-3 p-4 text-left md:flex-col md:items-stretch"
            >
              <span className={`leading-none ${open ? "font-stencil text-3xl" : "font-display text-lg font-extrabold [overflow-wrap:anywhere]"}`} style={{ color: b.color }}>
                {b.shortName}
              </span>
              {!open && (
                <span className="ml-auto self-center font-display text-sm font-bold text-muted md:ml-0 md:mt-auto md:[writing-mode:vertical-rl] md:rotate-180">
                  {b.name}
                </span>
              )}
            </button>
            {open && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 md:p-7">
                <div className="pointer-events-auto">
                  <p className="font-display text-3xl font-extrabold leading-tight text-white md:text-4xl">{b.name}</p>
                  {b.tagline && <p className="mt-1 max-w-md text-slate-300">{b.tagline}</p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <Link href={`/battalions/${b.slug}`} className="btn-ghost">
                      View battalion
                    </Link>
                    <span className={`pill ${b.recruiting ? 'bg-emerald-400 text-ink' : 'bg-line text-muted'}`}>{b.recruiting ? 'Recruiting' : 'Not recruiting'}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
