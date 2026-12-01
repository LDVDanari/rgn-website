'use client';
// Site-wide interaction effects, all opt-out via "Reduce effects":
//  - Cards tilt toward the cursor
//  - Buttons throw sparks when clicked
//  - Easter egg: type "order66" anywhere to trigger red alert mode
import { useEffect, useState } from 'react';
import { calm } from '@/lib/effects';
import { sfx, unlockAudio } from '@/lib/sfx';

const SECRET = 'order66';

export default function FxLayer() {
  const [alert, setAlert] = useState(false);

  // Card tilt (event delegation, so it works on every page)
  useEffect(() => {
    let current: HTMLElement | null = null;
    const reset = (el: HTMLElement | null) => {
      if (el) el.style.transform = '';
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || calm()) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>('a.card, .tilt');
      if (el !== current) {
        reset(current);
        current = el;
      }
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const max = r.width > 600 ? 2 : 5; // big panels tilt less
      el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
      el.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
    };
    const onLeave = () => {
      reset(current);
      current = null;
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // Button sparks
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (calm()) return;
      const btn = (e.target as HTMLElement).closest('.btn, .btn-primary, .btn-ghost, .btn-armor, .btn-danger');
      if (!btn) return;
      const color = getComputedStyle(btn).backgroundColor;
      for (let i = 0; i < 14; i++) {
        const s = document.createElement('span');
        s.className = 'spark';
        const ang = Math.random() * Math.PI * 2;
        const dist = 30 + Math.random() * 50;
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
        s.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
        s.style.background = i % 3 === 0 ? '#ffe7a3' : color === 'rgba(0, 0, 0, 0)' ? '#e3b23c' : color;
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 600);
      }
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Easter egg: type the code anywhere (not inside form fields)
  useEffect(() => {
    let typed = '';
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'Escape') return setAlert(false);
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
      if (typed === SECRET) {
        typed = '';
        unlockAudio();
        setAlert(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Red alert lifecycle: klaxon, red lighting, auto-stand-down after 12s
  useEffect(() => {
    const root = document.documentElement;
    if (!alert) {
      root.classList.remove('red-alert');
      return;
    }
    root.classList.add('red-alert');
    let n = 0;
    const klaxon = () => {
      sfx.klaxon();
      n++;
    };
    klaxon();
    const id = setInterval(() => (n < 6 ? klaxon() : clearInterval(id)), 1400);
    const off = setTimeout(() => setAlert(false), 12_000);
    return () => {
      clearInterval(id);
      clearTimeout(off);
      root.classList.remove('red-alert');
    };
  }, [alert]);

  if (!alert) return null;
  return (
    <div className="red-alert-overlay pointer-events-none fixed inset-0 z-[80]" role="alert">
      <div className="absolute inset-x-0 top-1/3 bg-black/70 py-8 text-center backdrop-blur-sm">
        <p className="red-alert-text font-stencil text-[clamp(2.5rem,9vw,7rem)] leading-none text-red-500">RED ALERT</p>
        <p className="mt-3 font-display text-lg font-bold tracking-[0.3em] text-red-300">PROTOCOL 66 IN EFFECT</p>
        <p className="mt-6 font-mono text-xs text-red-300/70">Press Esc to stand down</p>
      </div>
    </div>
  );
}
