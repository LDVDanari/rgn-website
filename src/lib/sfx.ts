'use client';
// Tiny synthesized terminal sounds — no audio files needed.
// Browsers only allow sound after a click/keypress, which the boot screen provides.

let ctx: AudioContext | null = null;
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

export function unlockAudio() {
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.04, slideTo?: number) {
  if (!ctx || !soundEnabled()) return;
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

export const sfx = {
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
};
