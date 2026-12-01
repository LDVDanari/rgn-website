'use client';
// Terminal sound effects.
//
// Each effect plays /public/sounds/<name>.(mp3|ogg|wav) if you've added one,
// otherwise a synthesized fallback tone. Drop files in public/sounds/ and
// list them in SOUND_FILES below — no other code changes needed.
//
// Browsers only allow sound after a click/keypress, which the boot screen provides.

export type SfxName = 'start' | 'key' | 'line' | 'ok' | 'granted' | 'powerDown' | 'click' | 'klaxon' | 'whoosh';

// Map each effect to a file in /public/sounds, or leave it out to use the synth.
// Example: { granted: '/sounds/access-granted.mp3', powerDown: '/sounds/hyperspace.ogg' }
export const SOUND_FILES: Partial<Record<SfxName, string>> = {};

// Volume per effect when playing files (0–1).
const FILE_VOLUME: Partial<Record<SfxName, number>> = { key: 0.25, line: 0.4, click: 0.35 };

let ctx: AudioContext | null = null;
const buffers = new Map<SfxName, AudioBuffer | null>();
const KEY = 'rgn_sound';

export function soundEnabled() {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundEnabled(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
}

/** Call from a click/keypress. Creates the audio context and preloads any sound files. */
export function unlockAudio() {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
    return;
  }
  for (const [name, url] of Object.entries(SOUND_FILES) as [SfxName, string][]) {
    if (buffers.has(name)) continue;
    buffers.set(name, null);
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
      .then((data) => ctx!.decodeAudioData(data))
      .then((buf) => buffers.set(name, buf))
      .catch(() => console.warn(`[sfx] could not load ${url}; using synth for "${name}"`));
  }
}

function playFile(name: SfxName) {
  const buf = buffers.get(name);
  if (!ctx || !buf) return false;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = FILE_VOLUME[name] ?? 0.6;
  src.buffer = buf;
  src.connect(gain).connect(ctx.destination);
  src.start();
  return true;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.04, slideTo?: number) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const synth: Record<SfxName, () => void> = {
  start: () => tone(220, 0.25, 'sine', 0.05, 660),
  key: () => tone(1800 + Math.random() * 400, 0.018, 'square', 0.012),
  line: () => tone(880, 0.05, 'square', 0.025),
  ok: () => {
    tone(660, 0.06, 'square', 0.03);
    setTimeout(() => tone(990, 0.08, 'square', 0.03), 70);
  },
  granted: () => {
    tone(523, 0.12, 'sawtooth', 0.035);
    setTimeout(() => tone(784, 0.12, 'sawtooth', 0.035), 120);
    setTimeout(() => tone(1046, 0.3, 'sawtooth', 0.035), 240);
  },
  powerDown: () => tone(400, 0.45, 'sine', 0.06, 40),
  click: () => tone(1200, 0.03, 'square', 0.015),
  // Two-tone alarm sweep
  klaxon: () => {
    tone(520, 0.5, 'sawtooth', 0.05, 780);
    setTimeout(() => tone(780, 0.5, 'sawtooth', 0.05, 520), 520);
  },
  whoosh: () => tone(180, 0.6, 'sine', 0.05, 1400),
};

function play(name: SfxName) {
  if (!soundEnabled()) return;
  if (!playFile(name)) synth[name]();
}

export const sfx = {
  start: () => play('start'),
  key: () => play('key'),
  line: () => play('line'),
  ok: () => play('ok'),
  granted: () => play('granted'),
  powerDown: () => play('powerDown'),
  click: () => play('click'),
  klaxon: () => play('klaxon'),
  whoosh: () => play('whoosh'),
};
