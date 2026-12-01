'use client';
// HoloNet search: a terminal-style palette. Type to search ops, battalions,
// archive pages, forum threads, news, troopers and planets. Arrow keys + Enter.
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { enabledNavClient } from '@/lib/navClient';

type Hit = { type: string; title: string; sub?: string; url: string };

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const quick: Hit[] = enabledNavClient().map((n) => ({ type: 'Go to', title: n.label, url: n.href }));
  const list = q.trim().length >= 2 ? hits : quick;

  useEffect(() => {
    input.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return setHits([]);
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => {
          setHits(d.hits ?? []);
          setActive(0);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 160);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const go = (h: Hit) => {
    onClose();
    router.push(h.url);
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose} role="dialog" aria-modal="true" aria-label="Search">
      <div className="palette-in chamfer w-full max-w-xl bg-[#0b0f14] font-mono text-term" style={{ boxShadow: 'inset 0 0 0 1px #2b3643, inset 0 3px 0 #5fd4ff, 0 30px 60px rgb(0 0 0 / 0.6)' }} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="text-term/60">&gt;</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(list.length - 1, a + 1));
              }
              if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              }
              if (e.key === 'Enter' && list[active]) go(list[active]);
            }}
            placeholder="Search the HoloNet…"
            className="flex-1 bg-transparent text-[16px] text-white placeholder:text-term/40 focus:outline-none"
            aria-label="Search"
            aria-controls="palette-results"
          />
          {loading && <span className="text-xs text-term/60">scanning</span>}
          <kbd className="rounded border border-line px-1.5 text-[11px] text-muted">Esc</kbd>
        </div>
        <ul id="palette-results" className="max-h-[50vh] overflow-y-auto py-2" role="listbox">
          {q.trim().length >= 2 && !loading && hits.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No records match “{q}”.</li>}
          {list.map((h, i) => (
            <li key={h.url + h.title} role="option" aria-selected={i === active}>
              <button
                onMouseEnter={() => setActive(i)}
                onClick={() => go(h)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left ${i === active ? 'bg-term/10 text-white' : 'text-slate-300'}`}
              >
                <span className="w-24 shrink-0 text-[11px] text-term/70">{h.type}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-body text-[15px]">{h.title}</span>
                  {h.sub && h.type !== 'Operation' && <span className="block truncate font-body text-xs text-muted">{h.sub}</span>}
                  {h.sub && h.type === 'Operation' && <span className="block font-body text-xs text-muted">{new Date(h.sub).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>}
                </span>
                {i === active && <span className="text-xs text-term/70">Enter ↵</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
