'use client';
// Full-screen "Republic terminal" login shown once per browser session.
// The server always renders it; an inline script in <head> adds `rgn-booted`
// to <html> for returning visitors so it never flashes.
import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx, setSoundEnabled, soundEnabled, unlockAudio } from '@/lib/sfx';

type Line = { text: string; status?: string; bar?: boolean };
// Note: `script` is rebuilt each render but only read inside `run`.
type Phase = 'idle' | 'boot' | 'granted' | 'exit' | 'done';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function BootSequence({ userName, battalionCount, siteName }: { userName: string | null; battalionCount: number; siteName: string }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [lines, setLines] = useState<{ text: string; status?: string; bar?: number }[]>([]);
  const [sound, setSound] = useState(true);
  const cancelled = useRef(false);

  const script: Line[] = [
    { text: 'GAR SECURE NETWORK // NODE RGN-7' },
    { text: 'ESTABLISHING HOLONET UPLINK', status: 'OK' },
    { text: 'HANDSHAKE: CORUSCANT RELAY', status: 'OK' },
    { text: 'DECRYPTING TRANSMISSION', bar: true },
    { text: 'VERIFYING CLEARANCE', status: userName ? userName.toUpperCase() : 'GUEST // LIMITED' },
    { text: 'LOADING BATTALION REGISTRY', status: battalionCount > 0 ? `${battalionCount} UNITS` : 'STANDBY' },
    { text: 'SYNCING OPERATIONS SCHEDULE', status: 'OK' },
  ];

  const finish = useCallback(() => {
    cancelled.current = true;
    try {
      sessionStorage.setItem('rgn_booted', '1');
    } catch {}
    document.documentElement.classList.add('rgn-booted');
    setPhase('done');
  }, []);

  const exit = useCallback(async () => {
    setPhase('exit');
    sfx.powerDown();
    await wait(750);
    finish();
  }, [finish]);

  const run = useCallback(async () => {
    unlockAudio();
    sfx.start();
    setPhase('boot');
    for (const l of script) {
      if (cancelled.current) return;
      // start a new line, then type into it
      setLines((prev) => [...prev, { text: '' }]);
      for (let i = 1; i <= l.text.length; i++) {
        if (cancelled.current) return;
        setLines((prev) => [...prev.slice(0, -1), { text: l.text.slice(0, i) }]);
        if (i % 2 === 0) sfx.key();
        await wait(14);
      }
      sfx.line();
      if (l.bar) {
        for (let p = 0; p <= 100; p += 4) {
          if (cancelled.current) return;
          setLines((prev) => [...prev.slice(0, -1), { text: l.text, bar: p }]);
          await wait(18);
        }
        setLines((prev) => [...prev.slice(0, -1), { text: l.text, bar: 100, status: '100%' }]);
      } else if (l.status) {
        await wait(180);
        setLines((prev) => [...prev.slice(0, -1), { text: l.text, status: l.status }]);
        sfx.ok();
      }
      await wait(110);
    }
    if (cancelled.current) return;
    await wait(200);
    setPhase('granted');
    sfx.granted();
    await wait(1300);
    if (!cancelled.current) void exit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exit, userName, battalionCount]);

  // Skip entirely for returning visitors and reduced-motion users.
  useEffect(() => {
    setSound(soundEnabled());
    let booted = false;
    try {
      booted = sessionStorage.getItem('rgn_booted') === '1';
    } catch {}
    if (booted || window.matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
  }, [finish]);

  // Any key starts; Escape skips.
  useEffect(() => {
    if (phase === 'done') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return void exit();
      if (phase === 'idle') {
        e.preventDefault();
        void run();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, run, exit]);

  // Lock page scroll while the terminal is up.
  useEffect(() => {
    if (phase === 'done') document.body.style.overflow = '';
    else document.body.style.overflow = 'hidden';
  }, [phase]);

  if (phase === 'done') return null;

  return (
    <div
      id="rgn-boot"
      role="dialog"
      aria-label="Connecting to the network"
      className={`boot fixed inset-0 z-[100] flex items-center justify-center bg-black font-mono text-[13px] sm:text-[15px] ${phase === 'exit' ? 'boot-exit' : ''}`}
      onClick={() => phase === 'idle' && void run()}
    >
      <div className="boot-scan pointer-events-none absolute inset-0" />
      <div className="boot-vignette pointer-events-none absolute inset-0" />

      <div className="relative w-full max-w-3xl px-5">
        <div className="mb-6 flex items-center justify-between border-b border-term/30 pb-2 text-[11px] tracking-[0.25em] text-term/70">
          <span>GRAND ARMY OF THE REPUBLIC</span>
          <span className="hidden sm:inline">TERMINAL 7-ALPHA</span>
        </div>

        {phase === 'idle' && (
          <div className="py-10 text-center">
            <p className="boot-flicker font-display text-4xl font-bold uppercase tracking-[0.2em] text-term sm:text-6xl">{siteName}</p>
            <p className="mt-3 text-xs tracking-[0.4em] text-term/60">SECURE TERMINAL // AUTHORIZED PERSONNEL ONLY</p>
            <button
              className="boot-pulse mt-12 border border-term/60 px-6 py-3 tracking-[0.3em] text-term hover:bg-term/10"
              onClick={(e) => {
                e.stopPropagation();
                void run();
              }}
            >
              [ ESTABLISH UPLINK ]
            </button>
            <p className="mt-4 text-[11px] tracking-[0.3em] text-term/40">PRESS ANY KEY</p>
          </div>
        )}

        {(phase === 'boot' || phase === 'granted' || phase === 'exit') && (
          <div className="min-h-[260px] space-y-1.5 text-term">
            {lines.map((l, i) => (
              <div key={i} className="flex gap-2 whitespace-pre">
                <span className="text-term/50">&gt;</span>
                <span className="min-w-0 flex-1 truncate">
                  {l.text}
                  {i === lines.length - 1 && phase === 'boot' && !l.status && l.bar === undefined && <span className="boot-caret">█</span>}
                </span>
                {l.bar !== undefined && (
                  <span className="hidden w-40 sm:inline-block">
                    <span className="inline-block h-2.5 w-full border border-term/50 align-middle">
                      <span className="block h-full bg-term" style={{ width: `${l.bar}%` }} />
                    </span>
                  </span>
                )}
                {l.status && <span className={l.status.includes('GUEST') ? 'text-amber-300' : 'text-term'}>[{l.status}]</span>}
              </div>
            ))}
          </div>
        )}

        {(phase === 'granted' || phase === 'exit') && (
          <div className="boot-granted mt-8 border-y border-term/60 py-4 text-center">
            <p className="font-display text-4xl font-bold tracking-[0.3em] text-term sm:text-6xl">ACCESS GRANTED</p>
            <p className="mt-1 text-xs tracking-[0.4em] text-term/70">{userName ? `WELCOME BACK, ${userName.toUpperCase()}` : 'WELCOME, TROOPER'}</p>
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-0 right-0 flex items-center justify-between px-5 text-[11px] tracking-[0.2em] text-term/50">
        <button
          onClick={(e) => {
            e.stopPropagation();
            const next = !sound;
            setSound(next);
            setSoundEnabled(next);
          }}
          className="hover:text-term"
        >
          SOUND: {sound ? 'ON' : 'OFF'}
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            void exit();
          }}
          className="hover:text-term"
        >
          SKIP [ESC] ▸
        </button>
      </div>
    </div>
  );
}
