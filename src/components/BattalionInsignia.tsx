// Original generated insignia: a chevron shield in the battalion color,
// a slowly rotating tick ring, and the battalion's short name.
export default function BattalionInsignia({ color, shortName, size = 220 }: { color: string; shortName: string; size?: number }) {
  const label = shortName.length > 6 ? shortName.slice(0, 6) : shortName;
  const fs = label.length <= 3 ? 64 : label.length <= 5 ? 46 : 36;
  return (
    <svg viewBox="0 0 240 240" width={size} height={size} aria-hidden className="overflow-visible drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <g className="insignia-ring" style={{ transformOrigin: '120px 120px' }}>
        {Array.from({ length: 36 }, (_, i) => (
          <rect key={i} x="118" y="4" width="4" height={i % 3 === 0 ? 14 : 7} fill={color} opacity={i % 3 === 0 ? 0.9 : 0.4} transform={`rotate(${i * 10} 120 120)`} />
        ))}
      </g>
      {/* shield plate */}
      <path d="M120 30 L196 58 L196 130 Q196 186 120 214 Q44 186 44 130 L44 58 Z" fill="#e7ebef" />
      <path d="M120 30 L196 58 L196 130 Q196 186 120 214 Q44 186 44 130 L44 58 Z" fill="none" stroke="#151a20" strokeOpacity="0.25" strokeWidth="2" />
      {/* battalion chevrons */}
      <path d="M60 150 L120 120 L180 150 L180 166 L120 136 L60 166 Z" fill={color} />
      <path d="M68 176 L120 150 L172 176 L172 188 L120 162 L68 188 Z" fill={color} opacity="0.65" />
      {/* seam */}
      <line x1="120" y1="34" x2="120" y2="112" stroke="#151a20" strokeOpacity="0.15" strokeWidth="2" />
      <text x="120" y={92 + fs * 0.12} textAnchor="middle" fontFamily='"Saira Stencil One", "Saira Condensed", sans-serif' fontSize={fs} fill="#151a20">
        {label}
      </text>
    </svg>
  );
}
