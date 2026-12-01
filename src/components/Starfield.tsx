'use client';
// Slow-drifting, twinkling starfield behind the whole site.
// Pauses when the tab is hidden; static for reduced-motion users.
import { useEffect, useRef } from 'react';

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    type Star = { x: number; y: number; z: number; tw: number };
    let stars: Star[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(260, Math.floor((w * h) / 5200));
      stars = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() * 0.8 + 0.2, tw: Math.random() * Math.PI * 2 }));
    };

    let scrollY = window.scrollY;
    const onScroll = () => (scrollY = window.scrollY);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        if (!reduce) s.x -= s.z * 0.06;
        if (s.x < 0) s.x += w;
        const y = (((s.y - scrollY * s.z * 0.15) % h) + h) % h; // parallax on scroll
        const a = reduce ? 0.6 * s.z : 0.35 + 0.45 * s.z * (0.6 + 0.4 * Math.sin(t / 900 + s.tw));
        ctx.fillStyle = s.z > 0.85 ? `rgba(180,220,255,${a})` : `rgba(255,255,255,${a})`;
        const r = s.z * 1.3;
        ctx.fillRect(s.x, y, r, r);
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
