/**
 * Phase 32, Stage 9 — the flat 2D drawing of a Meteorology route scene (the fallback without WebGL, with `gl=off`, or
 * if the 3D scene fails). It draws the SAME primitives as S9Scene3D in a fixed oblique (cabinet) view: depth recedes up
 * and to the right, so lanes that the 3D view separates in depth stay apart here.
 */
import type { Prim, S9Scene, V3 } from './model';

const KX = 0.35, KY = 0.3;
const proj = ([x, y, z]: V3): [number, number] => [x - KX * z, -(y - KY * z)];
const depth = (p: Prim) => (p.k === 'line' ? p.pts.reduce((s, v) => s + v[2], 0) / p.pts.length : p.p[2]);

export function flatBounds(prims: Prim[]): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (v: V3, rx = 0, ry = 0) => { const [x, y] = proj(v); x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
  for (const p of prims) {
    if (p.k === 'box') add(p.p, p.s[0] / 2, p.s[1] / 2);
    else if (p.k === 'ball') add(p.p, p.r, p.r);
    else if (p.k === 'line') p.pts.forEach((v) => add(v));
    else add(p.p, 0.2, (p.h ?? 0.45));
  }
  if (!Number.isFinite(x0)) return [-1, -1, 2, 2];
  const pad = 0.6;
  return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad];
}

export default function S9Flat({ scene }: { scene: S9Scene }) {
  const prims = [...scene.prims].sort((a, b) => depth(a) - depth(b));
  const [vx, vy, vw, vh] = flatBounds(prims);
  return (
    <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label={`Flat drawing: ${scene.title}`} style={{ width: '100%', maxWidth: 720, maxHeight: 460, background: '#0d1220', borderRadius: 6 }}>
      {prims.map((p, i) => {
        if (p.k === 'box') { const [x, y] = proj(p.p); return <rect key={i} x={x - p.s[0] / 2} y={y - p.s[1] / 2} width={p.s[0]} height={p.s[1]} fill={p.c} fillOpacity={p.o ?? 1} stroke={p.c} strokeOpacity={0.5} strokeWidth={0.02} />; }
        if (p.k === 'ball') { const [x, y] = proj(p.p); return <circle key={i} cx={x} cy={y} r={p.r} fill={p.c} fillOpacity={p.o ?? 1} />; }
        if (p.k === 'line') return <polyline key={i} points={p.pts.map((v) => proj(v).join(',')).join(' ')} fill="none" stroke={p.c} strokeWidth={(p.w ?? 2) * 0.03} strokeDasharray={p.dash ? '0.25 0.18' : undefined} />;
        const [x, y] = proj(p.p);
        return <text key={i} x={x} y={y} fontSize={(p.h ?? 0.45) * 0.85} fill={p.c ?? '#9aa6c8'} textAnchor="middle">{p.t}</text>;
      })}
    </svg>
  );
}
