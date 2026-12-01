'use client';
// Homepage comms channel: live chat that refreshes every few seconds.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

type Msg = { id: number; body: string; at: string; user: { id: number; name: string; avatar: string | null; role: string } };

export default function ChatBox({ signedIn, staff }: { signedIn: boolean; staff: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const last = useRef(0);
  const list = useRef<HTMLDivElement>(null);

  const stick = () => requestAnimationFrame(() => list.current && (list.current.scrollTop = list.current.scrollHeight));

  const poll = useCallback(async () => {
    try {
      const r = await fetch(`/api/chat?after=${last.current}`, { cache: 'no-store' });
      const d = await r.json();
      if (d.messages?.length) {
        last.current = d.messages[d.messages.length - 1].id;
        setMsgs((m) => [...m, ...d.messages].slice(-80));
        stick();
      }
    } catch {}
  }, []);

  useEffect(() => {
    void poll();
    const id = setInterval(() => !document.hidden && poll(), 4000);
    return () => clearInterval(id);
  }, [poll]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const body = text.trim();
    if (!body) return;
    const r = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ body }) });
    const d = await r.json().catch(() => ({}));
    if (!d.ok) return setErr(d.error ?? 'Message not sent.');
    setText('');
    await poll();
  };

  const remove = async (id: number) => {
    await fetch('/api/chat', { method: 'DELETE', body: JSON.stringify({ id }) });
    setMsgs((m) => m.filter((x) => x.id !== id));
  };

  return (
    <div className="card flex h-[440px] flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <p className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
          <span className="live-dot h-2 w-2 rounded-full bg-term" /> Open comms
        </p>
        <span className="text-xs text-muted">Live</span>
      </div>
      <div ref={list} className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4" aria-live="polite">
        {msgs.length === 0 && <p className="text-sm text-muted">Channel is quiet. Say hello.</p>}
        {msgs.map((m) => (
          <div key={m.id} className="chat-in group flex gap-2.5 text-sm">
            <span className="shrink-0 font-bold" style={{ color: m.user.role === 'ADMIN' ? '#f87171' : m.user.role === 'STAFF' ? '#7dd3fc' : '#e3b23c' }}>
              {m.user.name}
            </span>
            <span className="min-w-0 flex-1 break-words text-slate-300">{m.body}</span>
            <span className="shrink-0 text-xs text-muted">{new Date(m.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
            {staff && (
              <button onClick={() => remove(m.id)} className="hidden shrink-0 text-xs text-red-400 group-hover:block" aria-label="Delete message">
                ✕
              </button>
            )}
          </div>
        ))}
      </div>
      {signedIn ? (
        <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Transmit a message…" className="input flex-1" aria-label="Chat message" />
          <button className="btn-primary px-4">Send</button>
        </form>
      ) : (
        <p className="border-t border-line p-4 text-center text-sm text-muted">
          <Link href="/login" className="text-stencil hover:underline">Sign in</Link> to join the channel.
        </p>
      )}
      {err && <p className="px-4 pb-3 text-xs text-red-400">{err}</p>}
    </div>
  );
}
