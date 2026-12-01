'use client';
// Plays an op's briefing like a mission brief: a header stamps in, the title
// types out, each section of the briefing reveals in turn, then the RSVP
// panel slides in. Plays once per op per session; "Replay briefing" re-runs it.
import { useCallback, useEffect, useRef, useState } from 'react';
import { calm } from '@/lib/effects';
import { sfx, unlockAudio } from '@/lib/sfx';

export default function BriefingPlayer({
  eventId,
  title,
  kicker,
  children,
}: {
  eventId: number;
  title: string;
  kicker: string;
  children: React.ReactNode;
}) {
  const body = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState(title);
  const [playing, setPlaying] = useState(false);
  const run = useRef(0);

  const finish = useCallback(() => {
    run.current++;
    setTyped(title);
    setPlaying(false);
    body.current?.querySelectorAll<HTMLElement>('.prose-rgn > *').forEach((el) => {
      el.classList.remove('brief-hidden');
      el.classList.add('brief-shown');
    });
    document.documentElement.classList.add('briefing-done');
    try {
      sessionStorage.setItem(`rgn_brief_${eventId}`, '1');
    } catch {}
  }, [eventId, title]);

  const play = useCallback(async () => {
    const id = ++run.current;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const blocks = [...(body.current?.querySelectorAll<HTMLElement>('.prose-rgn > *') ?? [])];
    document.documentElement.classList.remove('briefing-done');
    blocks.forEach((el) => {
      el.classList.add('brief-hidden');
      el.classList.remove('brief-shown');
    });
    setPlaying(true);
    setTyped('');
    await wait(500);
    for (let i = 1; i <= title.length; i++) {
      if (id !== run.current) return;
      setTyped(title.slice(0, i));
      if (i % 2) sfx.key();
      await wait(35);
    }
    sfx.ok();
    await wait(300);
    for (const el of blocks) {
      if (id !== run.current) return;
      el.classList.remove('brief-hidden');
      el.classList.add('brief-shown');
      if (/^H[1-3]$/.test(el.tagName)) sfx.line();
      await wait(/^H[1-3]$/.test(el.tagName) ? 420 : 260);
    }
    if (id === run.current) finish();
  }, [title, finish]);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(`rgn_brief_${eventId}`) === '1';
    } catch {}
    if (seen || calm()) finish();
    else void play();
    return () => {
      run.current++;
      document.documentElement.classList.add('briefing-done');
    };
  }, [eventId, play, finish]);

  return (
    <div ref={body}>
      <div className="flex flex-wrap items-center gap-3">
        <p className={`brief-stamp font-display text-sm font-bold text-stencil ${playing ? 'is-playing' : ''}`}>{kicker}</p>
        {playing ? (
          <button className="font-display text-sm font-bold text-muted hover:text-white" onClick={finish}>
            Skip briefing
          </button>
        ) : (
          <button
            className="font-display text-sm font-bold text-muted hover:text-white"
            onClick={() => {
              unlockAudio();
              void play();
            }}
          >
            Replay briefing
          </button>
        )}
      </div>
      <h1 className="mt-2 min-h-[1.1em] font-stencil text-4xl leading-none text-white sm:text-6xl" aria-label={title}>
        <span aria-hidden>{typed}</span>
        {playing && typed.length < title.length && <span className="boot-caret text-stencil">▌</span>}
      </h1>
      <div className="mt-8">{children}</div>
    </div>
  );
}
