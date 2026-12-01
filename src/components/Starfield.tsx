'use client';
// Drifting starfield behind the site. On every page change the stars streak
// outward into a short hyperspace jump. Static when effects are reduced.
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { calm } from '@/lib/effects';

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);
  const jump = useRef(0); // timestamp the current jump started
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!calm()) jump.current = performance.now();
  }, [pathname]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0;
    type Star = { x: number; y: number; z: number; tw: number };
    let stars: Star[] = [];
    let scrollY = window.scrollY;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(280, Math.floor((w * h) / 5000));
      stars = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() * 0.8 + 0.2, tw: Math.random() * 6.3 }));
      if (calm()) draw(0);
    };

    const JUMP_MS = 700;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const still = calm();
      const since = t - jump.current;
      const k = !still && jump.current && since < JUMP_MS ? Math.sin((since / JUMP_MS) * Math.PI) : 0; // 0→1→0
      const cx = w / 2, cy = h / 2;

      for (const s of stars) {
        if (!still) s.x -= s.z * 0.06;
        if (s.x < 0) s.x += w;
        const y = (((s.y - scrollY * s.z * 0.15) % h) + h) % h;
        const a = still ? 0.6 * s.z : 0.35 + 0.45 * s.z * (0.6 + 0.4 * Math.sin(t / 900 + s.tw));
        if (k > 0.02) {
          // hyperspace: streak away from the center
          const dx = s.x - cx, dy = y - cy;
          const len = k * s.z * 0.9;
          ctx.strokeStyle = `rgba(200,235,255,${Math.min(1, a + k * 0.6)})`;
          ctx.lineWidth = s.z * 1.4;
          ctx.beginPath();
          ctx.moveTo(s.x, y);
          ctx.lineTo(s.x + dx * len, y + dy * len);
          ctx.stroke();
        } else {
          ctx.fillStyle = s.z > 0.85 ? `rgba(180,220,255,${a})` : `rgba(255,255,255,${a})`;
          ctx.fillRect(s.x, y, s.z * 1.3, s.z * 1.3);
        }
      }
      if (k > 0.02) {
        ctx.fillStyle = `rgba(150,210,255,${k * 0.08})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (!still) raf = requestAnimationFrame(draw);
    };

    const onScroll = () => (scrollY = window.scrollY);
    const restart = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('rgn-calm', restart);
    document.addEventListener('visibilitychange', restart);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('rgn-calm', restart);
      document.removeEventListener('visibilitychange', restart);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
