/** The data explorer's cube without WebGL: the same points, colours, axes and ticks, turned and drawn on a 2D canvas. */
import { useCallback, useRef } from 'react';
import { FlatCanvas, type FlatDraw } from '@/rendering/flat/FlatCanvas';
import { cameraFrom, projector } from '@/rendering/flat/project';

type P3 = [number, number, number];
const START = cameraFrom([2.7, 1.9, 3.1]);
export function ScatterFlat({ pts, colors, labels, ticks, sel, onPick, label }: { pts: { id: string; name: string; p: P3 }[]; colors: string[]; labels: [string, string, string]; ticks: { text: string; p: number }[][]; sel: string | null; onPick: (id: string) => void; label: string }) {
  const seen = useRef<{ x: number; y: number; z: number; id: string }[]>([]);
  const draw = useCallback<FlatDraw>((g, w, h, cam) => {
    const P = projector(cam), s = (Math.min(w, h) / 2 / 1.95) * cam.zoom, at = (p: P3): [number, number, number] => { const [a, b, z] = P(...p); return [w / 2 + a * s, h / 2 - b * s, z]; };
    g.strokeStyle = 'rgba(90, 112, 165, 0.6)'; g.lineWidth = 1; g.beginPath();
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const [p, q] of [[[-1, a, b], [1, a, b]], [[a, -1, b], [a, 1, b]], [[a, b, -1], [a, b, 1]]] as [P3, P3][]) { const u = at(p), v = at(q); g.moveTo(u[0], u[1]); g.lineTo(v[0], v[1]); }
    g.stroke();
    const r = pts.length > 2000 ? 1.4 : pts.length > 300 ? 2.2 : 3.5;
    const q = pts.map((d, i) => { const [x, y, z] = at(d.p); return { x, y, z, id: d.id, name: d.name, c: colors[i] }; }).sort((a, b) => a.z - b.z);
    seen.current = q; g.globalAlpha = 0.9;
    for (const d of q) { g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, r, 0, 2 * Math.PI); g.fill(); }
    g.globalAlpha = 1;
    const text = (t: string, p: P3, c: string, size: number) => { const [x, y] = at(p); g.font = `${size}px system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = c; g.fillText(t, x, y); };
    ticks[0].forEach((t) => text(t.text, [t.p, -1.13, 1.06], '#9fb3e0', 10)); ticks[1].forEach((t) => text(t.text, [-1.12, t.p, 1.06], '#9fb3e0', 10)); ticks[2].forEach((t) => text(t.text, [1.1, -1.08, t.p], '#9fb3e0', 10));
    text(labels[0], [0, -1.32, 1.12], '#7df9ff', 12); text(labels[1], [-1.2, 0.12, 1.15], '#ff7ab6', 12); text(labels[2], [1.2, -1.3, 0], '#f5c76b', 12);
    const on = q.find((d) => d.id === sel);
    if (on) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(on.x, on.y, r + 4, 0, 2 * Math.PI); g.stroke(); g.font = '12px system-ui, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(on.name, on.x + r + 7, on.y - 6); }
  }, [pts, colors, labels, ticks, sel]);
  const pick = (x: number, y: number) => {
    let best: string | null = null, d = 12;
    for (const p of seen.current) { const k = Math.hypot(p.x - x, p.y - y); if (k <= d) { d = k; best = p.id; } }
    if (best) onPick(best);
  };
  return <FlatCanvas fill="stage" label={label} draw={draw} start={START} onPick={pick} testid="explore-flat" />;
}
