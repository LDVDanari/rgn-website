// Original medal art: a ribbon in the ribbon color and a medal body in one of
// five generic shapes. `size` is the full height in px.
export type MedalLook = { name: string; shape: string; color: string; ribbon: string };

const bodies: Record<string, string> = {
  star: 'M50 58 L57 74 L75 76 L61 88 L66 106 L50 96 L34 106 L39 88 L25 76 L43 74 Z',
  hex: 'M50 58 L72 70 L72 96 L50 108 L28 96 L28 70 Z',
  shield: 'M50 58 L74 66 L74 86 Q74 102 50 110 Q26 102 26 86 L26 66 Z',
  disc: 'M50 58 A25 25 0 1 1 49.9 58 Z',
  chevron: 'M26 64 L50 78 L74 64 L74 80 L50 94 L26 80 Z M26 86 L50 100 L74 86 L74 98 L50 112 L26 98 Z',
};

export default function MedalBadge({ medal, size = 64, title = true }: { medal: MedalLook; size?: number; title?: boolean }) {
  const d = bodies[medal.shape] ?? bodies.star;
  return (
    <svg viewBox="0 0 100 116" width={(size * 100) / 116} height={size} role={title ? 'img' : undefined} aria-label={title ? medal.name : undefined} aria-hidden={title ? undefined : true} className="medal shrink-0 drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]">
      {/* ribbon */}
      <path d="M34 0 H66 L62 52 H38 Z" fill={medal.ribbon} />
      <path d="M46 0 H54 L53 52 H47 Z" fill="#ffffff" opacity="0.55" />
      <rect x="36" y="48" width="28" height="8" fill="#151a20" opacity="0.35" />
      {/* body */}
      <path d={d} fill={medal.color} stroke="#151a20" strokeOpacity="0.35" strokeWidth="1.5" />
      <path d={d} fill="url(#medal-sheen)" />
      <defs>
        <linearGradient id="medal-sheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Compact ribbon bar for ID cards. */
export function RibbonBar({ medals }: { medals: MedalLook[] }) {
  return (
    <div className="flex flex-wrap gap-[3px]" aria-label={`${medals.length} medals`}>
      {medals.map((m, i) => (
        <span key={i} title={m.name} className="block h-3 w-7" style={{ background: `linear-gradient(90deg, ${m.ribbon} 0 38%, #ffffff99 38% 62%, ${m.ribbon} 62%)`, boxShadow: `inset 0 -2px 0 ${m.color}` }} />
      ))}
    </div>
  );
}
