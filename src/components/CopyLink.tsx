'use client';
import { useState } from 'react';

export default function CopyLink({ label = 'Copy link' }: { label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-primary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {}
      }}
    >
      {done ? 'Link copied' : label}
    </button>
  );
}
