'use client';
// One switch for all motion: "reduce effects" (footer toggle) or the OS
// reduced-motion setting. Components check calm() before animating.

const KEY = 'rgn_calm';

export function calm() {
  if (typeof window === 'undefined') return true;
  return document.documentElement.classList.contains('calm') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function setCalm(on: boolean) {
  document.documentElement.classList.toggle('calm', on);
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {}
  window.dispatchEvent(new Event('rgn-calm'));
}

/** Inline <head> script: applies saved settings before first paint. */
export const headScript = `try{var d=document.documentElement;if(localStorage.getItem('${KEY}')==='1')d.classList.add('calm');if(sessionStorage.getItem('rgn_booted')==='1'||d.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('rgn-booted')}catch(e){}`;
