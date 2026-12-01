'use client';
// Archive page framed as a datapad. Headings get anchor ids, and sections
// light up as they scroll into view.
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { calm } from '@/lib/effects';

const slug = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export default function Datapad({ title, meta, editHref, children }: { title: string; meta: string; editHref?: string; children: React.ReactNode }) {
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = body.current;
    if (!root) return;
    root.querySelectorAll('h2').forEach((h) => (h.id = slug(h.textContent || '')));
    if (calm()) return;
    const blocks = [...root.querySelectorAll<HTMLElement>('.prose-rgn > *')];
    blocks.forEach((b) => b.classList.add('pad-dim'));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('pad-lit'), io.unobserve(e.target))),
      { rootMargin: '0px 0px -10% 0px' },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <article className="datapad chamfer relative overflow-hidden bg-[#0b0f14] p-6 sm:p-10" style={{ boxShadow: 'inset 0 0 0 1px #2b3643, inset 0 4px 0 #5fd4ff' }}>
      <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,rgb(95_212_255/0.025)_0_1px,transparent_1px_4px)]" />
      <header className="relative mb-8 border-b border-line pb-5">
        <p className="flex items-center gap-2 font-display text-sm font-bold text-term">
          <span className="live-dot h-2 w-2 rounded-full bg-term" /> Holocron record
        </p>
        <h1 className="mt-2 font-stencil text-4xl leading-none text-white sm:text-5xl">{title}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted">
          <span>{meta}</span>
          {editHref && (
            <Link href={editHref} className="text-stencil hover:underline">
              Edit page
            </Link>
          )}
        </div>
      </header>
      <div ref={body} className="relative">
        {children}
      </div>
    </article>
  );
}
