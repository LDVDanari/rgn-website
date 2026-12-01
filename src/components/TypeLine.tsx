'use client';
// Cycles through lines, typing and deleting each like a terminal readout.
import { useEffect, useState } from 'react';

export default function TypeLine({ lines, className }: { lines: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(lines[0]?.length ?? 0);
  const [del, setDel] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || lines.length < 2) return;
    const full = lines[i];
    const t = setTimeout(
      () => {
        if (!del && n < full.length) setN(n + 1);
        else if (!del) setDel(true);
        else if (n > 0) setN(n - 1);
        else {
          setDel(false);
          setI((i + 1) % lines.length);
        }
      },
      !del && n === full.length ? 2600 : del ? 22 : 45,
    );
    return () => clearTimeout(t);
  }, [i, n, del, lines]);

  return (
    <span className={className}>
      {lines[i].slice(0, n)}
      <span className="boot-caret">▌</span>
    </span>
  );
}
