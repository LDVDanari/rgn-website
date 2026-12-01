'use client';
// Text that "decrypts" from random glyphs into the real words on mount.
import { useEffect, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/\\|';

export default function DecryptText({ text, speed = 28, className }: { text: string; speed?: number; className?: string }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const total = text.length + 8;
    const id = setInterval(() => {
      frame++;
      setOut(
        text
          .split('')
          .map((ch, i) => (ch === ' ' || i < frame - 8 ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join(''),
      );
      if (frame >= total) {
        clearInterval(id);
        setOut(text);
      }
    }, speed);
    return () => clearInterval(id);
  }, [text, speed]);

  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}
