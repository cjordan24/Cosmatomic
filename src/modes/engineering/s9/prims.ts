/**
 * Phase 32, Stage 9: the small shared scene vocabulary of the engineering mode's per-route 3D views.
 *
 * Each route builds a list of procedural primitives from its own model (src/modes/engineering/s9/scenes.ts); one
 * renderer draws them in 3D (EngS93D.tsx) and one draws the SAME list as a flat oblique SVG (EngS9Flat.tsx), so the
 * fallback always shows the same state. Pure TypeScript: no React, no three.js.
 */
export type V3 = [number, number, number];
export type Prim =
  | { k: 'box'; p: V3; s: V3; c: string; o?: number; glow?: number }
  | { k: 'ball'; p: V3; r: number; c: string; o?: number; glow?: number }
  /** cylinder centred at p; `ax` is its long axis (default y) */
  | { k: 'cyl'; p: V3; r: number; h: number; c: string; ax?: 'x' | 'y' | 'z'; o?: number; glow?: number }
  | { k: 'line'; pts: V3[]; c: string; dash?: boolean }
  | { k: 'text'; p: V3; t: string; c?: string; h?: number };

export interface S9Scene {
  prims: Prim[];
  /** what the scene shows now, in words (screen readers; the flat view's title) */
  description: string;
  /** label → value, shown beside the scene; changes with the control */
  readout: [string, string][];
}

export const ON = '#ff8a65', OFF = '#3a2a26', CY = '#7df9ff', GR = '#5cf2a6', GO = '#f5c76b', VI = '#b18cff', RD = '#ff7a90', GREY = '#9aa6c8', DIM = '#2a3146';

/** points of a circle of radius r about c, in the plane normal to `ax` */
export function circlePts(c: V3, r: number, ax: 'y' | 'z' = 'y', n = 48): V3[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI * 2, u = r * Math.cos(a), v = r * Math.sin(a);
    return ax === 'y' ? [c[0] + u, c[1], c[2] + v] : [c[0] + u, c[1] + v, c[2]];
  });
}

export interface Bar { label: string; value: number; c?: string; hi?: boolean }
/**
 * Bars along x, height proportional to value (or to log10 of it when `log`), tallest = `maxH`. Values ≤ 0 draw as a flat
 * marker. Returns the prims and the heights used (for tests). `scaleMax` fixes the top of the scale so a control can
 * visibly grow or shrink a bar instead of every bar being rescaled.
 */
export function bars(items: Bar[], opts: { maxH?: number; gap?: number; width?: number; log?: boolean; logMin?: number; scaleMax?: number; z?: number; labels?: boolean } = {}): { prims: Prim[]; heights: number[] } {
  const maxH = opts.maxH ?? 3, gap = opts.gap ?? 1.1, w = opts.width ?? 0.7, z = opts.z ?? 0;
  const f = (v: number) => (opts.log ? Math.max(0, Math.log10(Math.max(v, 1e-300)) - Math.log10(opts.logMin ?? 1)) : Math.max(0, v));
  const top = opts.scaleMax !== undefined ? f(opts.scaleMax) : Math.max(1e-12, ...items.map((b) => f(b.value)));
  const x0 = -((items.length - 1) * gap) / 2;
  const heights = items.map((b) => Math.max(0.02, Math.min(maxH * 1.2, (f(b.value) / (top || 1)) * maxH)));
  const prims: Prim[] = [];
  items.forEach((b, i) => {
    const h = heights[i], x = x0 + i * gap;
    prims.push({ k: 'box', p: [x, h / 2, z], s: [w, h, w], c: b.c ?? ON, glow: b.hi ? 0.6 : 0.1, o: b.hi === false ? 0.45 : 1 });
    if (opts.labels !== false) prims.push({ k: 'text', p: [x, -0.3, z + w], t: b.label, h: 0.22, c: b.hi ? '#ffffff' : '#c9d2ea' });
  });
  return { prims, heights };
}

/** a floor plate under a scene */
export const floor = (w: number, d: number, y = 0, c = DIM): Prim => ({ k: 'box', p: [0, y - 0.03, 0], s: [w, 0.06, d], c, o: 0.9 });

// ---------------------------------------------------------------- flat oblique projection (the 2D fallback)

/** oblique projection: x to the right, y up, z drawn up-left at half scale (SVG y grows downward) */
export const project = ([x, y, z]: V3): [number, number] => [x - 0.45 * z, -(y + 0.3 * z)];

/** every 3D point a prim occupies (corners for solids), for bounds */
export function primPoints(p: Prim): V3[] {
  if (p.k === 'line') return p.pts;
  if (p.k === 'text') return [p.p];
  const [x, y, z] = p.p;
  const [hx, hy, hz] = p.k === 'box' ? [p.s[0] / 2, p.s[1] / 2, p.s[2] / 2] : p.k === 'ball' ? [p.r, p.r, p.r] : p.ax === 'x' ? [p.h / 2, p.r, p.r] : p.ax === 'z' ? [p.r, p.r, p.h / 2] : [p.r, p.h / 2, p.r];
  return [[x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz], [x - hx, y + hy, z + hz], [x + hx, y - hy, z - hz]];
}

export interface FlatShape { kind: 'poly' | 'circle' | 'line' | 'text'; pts: [number, number][]; r?: number; c: string; o?: number; t?: string; dash?: boolean; depth: number }

/** the prims as SVG shapes in a `w` × `h` box with margin, back to front */
export function flatten(prims: Prim[], w = 600, h = 340, margin = 24): FlatShape[] {
  const all = prims.flatMap(primPoints).map(project);
  if (!all.length) return [];
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min((w - 2 * margin) / Math.max(1e-9, x1 - x0), (h - 2 * margin) / Math.max(1e-9, y1 - y0));
  const ox = (w - (x1 - x0) * k) / 2, oy = (h - (y1 - y0) * k) / 2;
  const P = (v: V3): [number, number] => { const [a, b] = project(v); return [ox + (a - x0) * k, oy + (b - y0) * k]; };
  const out: FlatShape[] = [];
  for (const p of prims) {
    if (p.k === 'line') { out.push({ kind: 'line', pts: p.pts.map(P), c: p.c, dash: p.dash, depth: Math.max(...p.pts.map((q) => q[2])) }); continue; }
    if (p.k === 'text') { out.push({ kind: 'text', pts: [P(p.p)], c: p.c ?? '#c9d2ea', t: p.t, depth: 1e9 }); continue; }
    if (p.k === 'ball') { out.push({ kind: 'circle', pts: [P(p.p)], r: p.r * k, c: p.c, o: p.o, depth: p.p[2] }); continue; }
    const [x, y, z] = p.p;
    const [hx, hy, hz] = p.k === 'box' ? [p.s[0] / 2, p.s[1] / 2, p.s[2] / 2] : p.ax === 'x' ? [p.h / 2, p.r, p.r] : p.ax === 'z' ? [p.r, p.r, p.h / 2] : [p.r, p.h / 2, p.r];
    // top face, then front face (front = +z, drawn last so it sits on top)
    out.push({ kind: 'poly', pts: [P([x - hx, y + hy, z + hz]), P([x + hx, y + hy, z + hz]), P([x + hx, y + hy, z - hz]), P([x - hx, y + hy, z - hz])], c: p.c, o: (p.o ?? 1) * 0.7, depth: z - hz });
    out.push({ kind: 'poly', pts: [P([x - hx, y - hy, z + hz]), P([x + hx, y - hy, z + hz]), P([x + hx, y + hy, z + hz]), P([x - hx, y + hy, z + hz])], c: p.c, o: p.o ?? 1, depth: z + hz });
  }
  return out.sort((a, b) => a.depth - b.depth);
}

export const sig = (v: number, n = 3): string => {
  if (!Number.isFinite(v)) return String(v);
  if (v === 0) return '0';
  const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-3) return v.toExponential(n - 1).replace('e+', 'e');
  return String(Number(v.toPrecision(n)));
};
