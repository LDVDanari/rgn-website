'use client';
/* eslint-disable @next/next/no-img-element */
// Screenshot grid with a fullscreen viewer (arrow keys, Esc).
import { useEffect, useState } from 'react';

export default function Gallery({ images }: { images: { url: string; caption: string | null }[] }) {
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, images.length]);

  if (!images.length) return null;
  const cur = open !== null ? images[open] : null;

  return (
    <>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {images.map((im, i) => (
          <button key={im.url + i} onClick={() => setOpen(i)} className={`chamfer-sm group relative overflow-hidden bg-panel ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
            <img src={im.url} alt={im.caption ?? `Screenshot ${i + 1}`} loading="lazy" className="aspect-video h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            {im.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 p-2 text-left text-xs text-white">{im.caption}</span>}
          </button>
        ))}
      </div>
      {cur && (
        <div className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)} role="dialog" aria-modal="true">
          <img src={cur.url} alt={cur.caption ?? ''} className="max-h-[80vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <p className="mt-3 text-sm text-slate-300">{cur.caption} <span className="text-muted">({(open ?? 0) + 1} of {images.length})</span></p>
          <p className="mt-1 text-xs text-muted">Arrow keys to browse, Esc to close</p>
        </div>
      )}
    </>
  );
}
