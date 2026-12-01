'use client';
// Navbar comms icon: unread count, dropdown of recent alerts, and an opt-in
// for browser push alerts (op reminders, replies, decisions).
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

type N = { id: number; kind: string; title: string; url: string; read: boolean; createdAt: string };

const kindLabel: Record<string, string> = { reply: 'Reply', mention: 'Mention', application: 'Application', medal: 'Medal', reminder: 'Op reminder' };
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlB64ToUint8(base64: string) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<N[]>([]);
  const [unread, setUnread] = useState(0);
  const [push, setPush] = useState<'unsupported' | 'off' | 'on' | 'blocked'>('unsupported');
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch('/api/notifications', { cache: 'no-store' });
      const d = await r.json();
      setItems(d.items ?? []);
      setUnread(d.unread ?? 0);
    } catch {}
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(load, 30_000);
    return () => clearInterval(id);
  }, [load]);

  useEffect(() => {
    if (!VAPID || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'denied') return setPush('blocked');
    navigator.serviceWorker.getRegistration('/sw.js').then(async (reg) => setPush((await reg?.pushManager.getSubscription()) ? 'on' : 'off'));
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const markAll = async () => {
    await fetch('/api/notifications', { method: 'POST', body: JSON.stringify({ all: true }) });
    setItems((x) => x.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  const togglePush = async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await fetch('/api/push/subscribe', { method: 'DELETE', body: JSON.stringify({ endpoint: existing.endpoint }) });
        await existing.unsubscribe();
        return setPush('off');
      }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return setPush(perm === 'denied' ? 'blocked' : 'off');
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8(VAPID!) });
      await fetch('/api/push/subscribe', { method: 'POST', body: JSON.stringify(sub.toJSON()) });
      setPush('on');
    } catch {
      setPush('off');
    }
  };

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        aria-label={`Comms, ${unread} unread`}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="relative grid h-9 w-9 place-items-center text-ink/70 hover:text-ink"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 10a8 8 0 0 1 16 0M7 10a5 5 0 0 1 10 0M12 10v10M9 20h6" strokeLinecap="round" />
          <circle cx="12" cy="10" r="1.5" fill="currentColor" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div className="comms-drop chamfer absolute right-0 top-12 z-50 w-[min(92vw,360px)] bg-panel text-slate-200 shadow-2xl" style={{ boxShadow: 'inset 0 0 0 1px #2b3643, 0 20px 40px rgb(0 0 0 / 0.5)' }}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-display text-lg font-extrabold text-white">Comms</p>
            {unread > 0 && (
              <button onClick={markAll} className="text-sm text-stencil hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-[360px] overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No messages yet. Replies, op reminders and decisions show up here.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.url}
                  onClick={() => {
                    setOpen(false);
                    if (!n.read) void fetch('/api/notifications', { method: 'POST', body: JSON.stringify({ id: n.id }) }).then(load);
                  }}
                  className={`block border-b border-line px-4 py-3 hover:bg-panel2 ${n.read ? 'opacity-60' : ''}`}
                >
                  <span className="flex items-center gap-2 text-xs text-muted">
                    {!n.read && <span className="h-2 w-2 rounded-full bg-term" />}
                    {kindLabel[n.kind] ?? 'Alert'} · {ago(n.createdAt)}
                  </span>
                  <span className="mt-0.5 block text-sm text-white">{n.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          {push !== 'unsupported' && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span className="text-muted">{push === 'blocked' ? 'Browser alerts are blocked in your browser settings.' : 'Alerts on this device'}</span>
              {push !== 'blocked' && (
                <button onClick={togglePush} className={push === 'on' ? 'btn-ghost px-3 py-1 text-xs' : 'btn-primary px-3 py-1 text-xs'}>
                  {push === 'on' ? 'Turn off' : 'Turn on'}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
