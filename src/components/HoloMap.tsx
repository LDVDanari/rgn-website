'use client';
// Holotable galaxy map. A procedural spiral galaxy drawn on a tilted disc;
// planets with scheduled ops pulse yellow. Drag to rotate, scroll or pinch
// to zoom, click a planet to see its operations.
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Planet } from '@/config/galaxy';
import { calm } from '@/lib/effects';

export type MapOp = { id: number; title: string; type: string; startsAt: string; planet: string; battalion: { shortName: string; color: string } | null; going: number; past?: boolean };

export default function HoloMap({ planets, ops }: { planets: Planet[]; ops: MapOp[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef({ yaw: -0.6, tilt: 1.05, zoom: 1, targetYaw: -0.6, targetZoom: 1 });
  const hoverRef = useRef<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const opsByPlanet = useMemo(() => {
    const m: Record<string, MapOp[]> = {};
    for (const o of ops) (m[o.planet] ??= []).push(o);
    return m;
  }, [ops]);
  const firstWithOps = planets.find((p) => opsByPlanet[p.key]?.some((o) => !o.past))?.key ?? planets.find((p) => opsByPlanet[p.key])?.key ?? planets[0]?.key ?? null;
  const [selected, setSelected] = useState<string | null>(firstWithOps);
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  // Galaxy dust: generated once (log-spiral arms + core)
  const dust = useMemo(() => {
    const pts: { x: number; y: number; z: number; b: number; c: number }[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) {
      const arm = i % 4;
      const r = Math.pow(rnd(), 0.6);
      const theta = arm * (Math.PI / 2) + r * 5.2 + (rnd() - 0.5) * 0.6 * (1 - r * 0.5);
      const spread = (rnd() - 0.5) * 0.12;
      pts.push({ x: Math.cos(theta) * r + spread, y: Math.sin(theta) * r + spread, z: (rnd() - 0.5) * 0.06 * (1 - r), b: 0.25 + rnd() * 0.75, c: r < 0.25 ? 0 : arm % 2 });
    }
    return pts;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    let w = 0, h = 0, raf = 0;
    let screen: { key: string; x: number; y: number; r: number }[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (x: number, y: number, z: number) => {
      const v = view.current;
      const cos = Math.cos(v.yaw), sin = Math.sin(v.yaw);
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      const ct = Math.cos(v.tilt), st = Math.sin(v.tilt);
      const py = ry * ct - z * st;
      const pz = ry * st + z * ct;
      const scale = Math.min(w, h * 1.6) * 0.46 * v.zoom;
      const persp = 1 / (1 + pz * 0.35);
      return { sx: w / 2 + rx * scale * persp, sy: h / 2 + py * scale * persp, depth: pz, persp };
    };

    const draw = (t: number) => {
      const v = view.current;
      const still = calm();
      if (!still && !dragging) v.targetYaw += 0.0006;
      v.yaw += (v.targetYaw - v.yaw) * 0.12;
      v.zoom += (v.targetZoom - v.zoom) * 0.12;

      ctx.clearRect(0, 0, w, h);

      // holotable base rings
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        for (let a = 0; a <= 64; a++) {
          const ang = (a / 64) * Math.PI * 2;
          const p = project(Math.cos(ang) * i * 0.27, Math.sin(ang) * i * 0.27, 0);
          a ? ctx.lineTo(p.sx, p.sy) : ctx.moveTo(p.sx, p.sy);
        }
        ctx.strokeStyle = `rgba(95,212,255,${0.1 + (i === 4 ? 0.08 : 0)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // dust
      for (const d of dust) {
        const p = project(d.x, d.y, d.z);
        const a = d.b * 0.55 * p.persp;
        ctx.fillStyle = d.c === 0 ? `rgba(255,214,150,${a})` : d.c === 1 ? `rgba(140,200,255,${a})` : `rgba(200,170,255,${a})`;
        const s = 1.2 * p.persp;
        ctx.fillRect(p.sx, p.sy, s, s);
      }
      // core glow
      const core = project(0, 0, 0);
      const g = ctx.createRadialGradient(core.sx, core.sy, 0, core.sx, core.sy, 90 * v.zoom);
      g.addColorStop(0, 'rgba(255,220,170,0.35)');
      g.addColorStop(1, 'rgba(255,220,170,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // planets (sorted back to front)
      screen = [];
      const placed = planets.map((pl) => ({ pl, p: project(pl.x, pl.y, 0) })).sort((a, b) => b.p.depth - a.p.depth);
      for (const { pl, p } of placed) {
        const all = opsByPlanet[pl.key] ?? [];
        const hasOps = all.some((o) => !o.past);
        const hasPast = all.some((o) => o.past);
        const isSel = selectedRef.current === pl.key;
        const isHover = hoverRef.current === pl.key;
        const r = (hasOps ? 7 : 5) * p.persp * (isSel || isHover ? 1.3 : 1);

        // stalk down to the table
        ctx.strokeStyle = 'rgba(95,212,255,0.25)';
        ctx.beginPath();
        ctx.moveTo(p.sx, p.sy);
        const base = project(pl.x, pl.y, 0.06);
        ctx.lineTo(base.sx, base.sy);
        ctx.stroke();

        if (hasPast && !hasOps) {
          ctx.strokeStyle = 'rgba(163,173,184,0.35)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (hasOps) {
          const pulse = still ? 0.5 : (Math.sin(t / 300) + 1) / 2;
          ctx.strokeStyle = `rgba(227,178,60,${0.35 + pulse * 0.5})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r + 5 + pulse * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
        const pg = ctx.createRadialGradient(p.sx - r * 0.4, p.sy - r * 0.4, r * 0.1, p.sx, p.sy, r);
        pg.addColorStop(0, '#ffffff');
        pg.addColorStop(0.35, pl.color);
        pg.addColorStop(1, '#0b0f14');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
        if (isSel) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.sx - r - 8, p.sy - r - 8, (r + 8) * 2, (r + 8) * 2);
        }
        if (isSel || isHover || hasOps || hasPast) {
          ctx.font = '700 13px "Saira Condensed", system-ui, sans-serif';
          ctx.fillStyle = hasOps ? '#f3d27a' : hasPast ? '#a3adb8' : '#dbe7f3';
          ctx.textAlign = 'center';
          ctx.fillText(pl.name, p.sx, p.sy - r - 12);
        }
        screen.push({ key: pl.key, x: p.sx, y: p.sy, r: Math.max(r + 8, 16) });
      }

      raf = requestAnimationFrame(draw);
    };

    // interaction
    let dragging = false, lastX = 0, moved = 0;
    const pinch = new Map<number, { x: number; y: number }>();
    let pinchDist = 0;
    const hit = (x: number, y: number) => screen.find((s) => Math.hypot(s.x - x, s.y - y) < s.r)?.key ?? null;
    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      if (pinch.size === 2) {
        const [a, b] = [...pinch.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    };
    const onMove = (e: PointerEvent) => {
      const { x, y } = local(e);
      if (pinch.has(e.pointerId)) pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch.size === 2) {
        const [a, b] = [...pinch.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        view.current.targetZoom = Math.min(2.6, Math.max(0.6, view.current.targetZoom * (d / (pinchDist || d))));
        pinchDist = d;
        return;
      }
      if (dragging) {
        const dx = e.clientX - lastX;
        moved += Math.abs(dx);
        view.current.targetYaw += dx * 0.008;
        lastX = e.clientX;
      } else {
        const k = hit(x, y);
        if (k !== hoverRef.current) {
          hoverRef.current = k;
          setHover(k);
        }
        canvas.style.cursor = k ? 'pointer' : 'grab';
      }
    };
    const onUp = (e: PointerEvent) => {
      pinch.delete(e.pointerId);
      if (dragging && moved < 6) {
        const { x, y } = local(e);
        const k = hit(x, y);
        if (k) setSelected(k);
      }
      dragging = pinch.size > 0;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      view.current.targetZoom = Math.min(2.6, Math.max(0.6, view.current.targetZoom * (e.deltaY > 0 ? 0.9 : 1.1)));
    };

    resize();
    if (w < 600) view.current.zoom = view.current.targetZoom = 1.6;
    raf = requestAnimationFrame(draw);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [dust, planets, opsByPlanet]);

  const sel = planets.find((p) => p.key === selected);
  const selOps = selected ? opsByPlanet[selected] ?? [] : [];
  void hover;

  return (
    <div className="grid gap-2 lg:grid-cols-[1fr_340px]">
      <div className="chamfer relative h-[min(70vh,620px)] min-h-[420px] overflow-hidden bg-[#070a0e]" style={{ boxShadow: 'inset 0 0 0 1px #2b3643' }}>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" style={{ cursor: 'grab' }} aria-label="Galaxy map. Use the planet list to choose a planet." />
        <div className="pointer-events-none absolute left-4 top-4 font-display text-sm font-bold text-term">
          <span className="live-dot mr-2 inline-block h-2 w-2 rounded-full bg-term" />
          Holotable
        </div>
        <div className="absolute bottom-3 right-3 flex gap-1">
          <button className="btn-ghost px-3 py-1.5" aria-label="Zoom in" onClick={() => (view.current.targetZoom = Math.min(2.6, view.current.targetZoom * 1.25))}>+</button>
          <button className="btn-ghost px-3 py-1.5" aria-label="Zoom out" onClick={() => (view.current.targetZoom = Math.max(0.6, view.current.targetZoom * 0.8))}>−</button>
        </div>
        <p className="pointer-events-none absolute bottom-4 left-4 text-xs text-muted">Drag to rotate, scroll to zoom</p>
      </div>

      <aside className="card flex flex-col p-6">
        {sel ? (
          <>
            <p className="font-display text-sm font-bold text-muted">{sel.region}</p>
            <h2 className="font-stencil text-4xl leading-none text-white">{sel.name}</h2>
            <div className="mt-5 flex-1 space-y-2">
              {selOps.length === 0 && <p className="text-muted">No operations planned here.</p>}
              {selOps.map((o) => (
                <Link key={o.id} href={`/events/${o.id}`} className={`card block p-4 ${o.past ? 'opacity-60' : ''}`} style={{ boxShadow: `inset 4px 0 0 ${o.battalion?.color ?? '#e3b23c'}, inset 0 0 0 1px #2b3643` }}>
                  <span className="block font-display text-lg font-extrabold text-white">{o.title}</span>
                  <span className="block text-sm text-muted">
                    {new Date(o.startsAt).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                    {o.battalion ? `, ${o.battalion.shortName}` : ''}, {o.past ? 'past campaign' : `${o.going} going`}
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <p className="text-muted">Choose a planet.</p>
        )}
        <label className="label mt-6" htmlFor="planet-pick">Jump to a planet</label>
        <select id="planet-pick" className="input" value={selected ?? ''} onChange={(e) => setSelected(e.target.value)}>
          {planets.map((p) => (
            <option key={p.key} value={p.key}>
              {p.name}
              {opsByPlanet[p.key] ? ` (${opsByPlanet[p.key].length} ops)` : ''}
            </option>
          ))}
        </select>
      </aside>
    </div>
  );
}
