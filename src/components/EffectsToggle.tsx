'use client';
import { useEffect, useState } from 'react';
import { setCalm } from '@/lib/effects';

export default function EffectsToggle() {
  const [isCalm, setIsCalm] = useState(false);
  useEffect(() => setIsCalm(document.documentElement.classList.contains('calm')), []);

  return (
    <button
      type="button"
      aria-pressed={isCalm}
      onClick={() => {
        setCalm(!isCalm);
        setIsCalm(!isCalm);
      }}
      className="btn-armor px-3 py-1.5 text-xs"
    >
      {isCalm ? 'Turn effects back on' : 'Reduce effects'}
    </button>
  );
}
