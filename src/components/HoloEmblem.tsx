// Original rotating holographic targeting emblem (no franchise logos).
export default function HoloEmblem({ label = 'RGN' }: { label?: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="holo-emblem relative aspect-square w-full max-w-[380px]" aria-hidden>
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="hg-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.5" />
            <stop offset="70%" stopColor="rgb(var(--accent))" stopOpacity="0.05" />
            <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hg-sweep" x1="0" x2="1">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <circle cx="200" cy="200" r="190" fill="url(#hg-core)" />

        {/* outer tick ring */}
        <g className="spin-slow" style={{ transformOrigin: '200px 200px' }}>
          {ticks.map((i) => (
            <line key={i} x1="200" y1="14" x2="200" y2={i % 5 === 0 ? 34 : 24} stroke="#7dd3fc" strokeOpacity={i % 5 === 0 ? 0.8 : 0.35} strokeWidth={i % 5 === 0 ? 2 : 1} transform={`rotate(${i * 6} 200 200)`} />
          ))}
        </g>

        {/* segmented ring, counter-rotating */}
        <g className="spin-rev" style={{ transformOrigin: '200px 200px' }}>
          <circle cx="200" cy="200" r="150" fill="none" stroke="rgb(var(--accent))" strokeWidth="6" strokeDasharray="60 18 8 18" strokeOpacity="0.85" />
        </g>

        {/* radar sweep */}
        <g className="spin-fast" style={{ transformOrigin: '200px 200px' }}>
          <path d="M200 200 L200 60 A140 140 0 0 1 321 130 Z" fill="url(#hg-sweep)" />
        </g>

        {/* hexagon */}
        <polygon points="200,92 293,146 293,254 200,308 107,254 107,146" fill="none" stroke="#7dd3fc" strokeOpacity="0.6" strokeWidth="1.5" />
        <polygon points="200,120 269,160 269,240 200,280 131,240 131,160" fill="rgb(10 13 18 / 0.7)" stroke="rgb(var(--accent))" strokeWidth="2" />

        {/* crosshair */}
        <g stroke="#7dd3fc" strokeOpacity="0.5" strokeWidth="1">
          <line x1="200" y1="40" x2="200" y2="110" />
          <line x1="200" y1="290" x2="200" y2="360" />
          <line x1="40" y1="200" x2="100" y2="200" />
          <line x1="300" y1="200" x2="360" y2="200" />
        </g>

        <text x="200" y="214" textAnchor="middle" className="font-display" fontSize="44" fontWeight="700" fill="#fff" letterSpacing="4">
          {label}
        </text>
      </svg>
      <span className="absolute left-2 top-6 font-mono text-[10px] tracking-[0.25em] text-sky-300/60">SIG 7.42</span>
      <span className="absolute bottom-6 right-2 font-mono text-[10px] tracking-[0.25em] text-sky-300/60">LOCK ▮▮▮▯</span>
    </div>
  );
}
