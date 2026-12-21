/**
 * Phase 32, Stage 9 (biologic): one small scene description shared by every route's 3D view.
 *
 * Each route turns its EXISTING model or quoted data into a list of procedural primitives (spheres, boxes, rods,
 * lines, labels) plus a readout. The same list feeds the 3D renderer (S9Scene3D.tsx, through Scene3D) and the 2D
 * fallback (a front view drawn as SVG by S9Flat), so both renderers always show the same state.
 * Pure TypeScript: no React, no three.js, nothing stored or sent.
 */
export type V3 = [number, number, number];
export type Prim =
  | { k: 'sphere'; p: V3; r: number; c: string; o?: number; s?: V3 }
  | { k: 'box'; p: V3; s: V3; c: string; o?: number }
  | { k: 'rod'; a: V3; b: V3; r: number; c: string; o?: number }
  | { k: 'line'; pts: V3[]; c: string }
  | { k: 'text'; p: V3; text: string; c?: string; h?: number };

export interface Built {
  prims: Prim[];
  /** label, value (both plain text); the first row is the main result */
  readout: [string, string][];
  /** the scene in words (screen readers; also the text under the scene) */
  description: string;
}

export type Control =
  | { kind: 'range'; key: string; label: string; min: number; max: number; step: number; def: number; unit?: string; log?: boolean }
  | { kind: 'select'; key: string; label: string; options: [value: string, label: string][]; def: string };

export type Vals = Record<string, number | string>;

export interface RouteSpec {
  /** testid slug: '<route>' or '<route>-<tab>' */
  slug: string;
  route: string;
  tab: string | null;
  title: string;
  /** one line: what to change and what changes */
  action: string;
  controls: Control[];
  build: (v: Vals, data?: unknown) => Built;
  /** keys of the 2D page read when present in the address (no control here), e.g. permeability overrides */
  extra?: string[];
  /** for data loaded on demand: the key of the item to load (the page loads it and passes it to build) */
  load?: (v: Vals) => string;
  /** schematic / to-scale statement shown under the scene */
  honesty: string;
  /** source ids already in the app */
  sources: string[];
  life: string;
  camera?: V3;
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** values of a spec's controls from the address (defaults and clamping as the existing 2D page does) */
export function readVals(controls: Control[], q: URLSearchParams, extra: string[] = []): Vals {
  const v: Vals = {};
  for (const k of extra) { const raw = q.get(k), x = Number(raw); if (raw !== null && raw !== '' && Number.isFinite(x)) v[k] = x; }
  for (const c of controls) {
    const raw = q.get(c.key);
    if (c.kind === 'range') { const n = Number(raw); v[c.key] = raw !== null && raw !== '' && Number.isFinite(n) ? clamp(n, c.min, c.max) : c.def; }
    else v[c.key] = c.options.some(([o]) => o === raw) ? (raw as string) : c.def;
  }
  return v;
}
export const defaults = (controls: Control[]): Vals => readVals(controls, new URLSearchParams());

export const sig = (x: number, n = 3) => {
  if (!Number.isFinite(x)) return String(x);
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e6 || a < 1e-3) return x.toExponential(n - 1).replace('e', ' × 10^').replace('+', '');
  return Number(x.toPrecision(n)).toLocaleString('en-GB', { maximumFractionDigits: 10 });
};

/** bounding box of the primitives in x and y (front view) */
export function bounds2D(prims: Prim[]): { x0: number; x1: number; y0: number; y1: number } {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const add = (x: number, y: number, r = 0) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (const p of prims) {
    if (p.k === 'sphere') { const s = p.s ?? [1, 1, 1]; add(p.p[0], p.p[1], p.r * Math.max(s[0], s[1])); }
    else if (p.k === 'box') { add(p.p[0] - p.s[0] / 2, p.p[1] - p.s[1] / 2); add(p.p[0] + p.s[0] / 2, p.p[1] + p.s[1] / 2); }
    else if (p.k === 'rod') { add(p.a[0], p.a[1], p.r); add(p.b[0], p.b[1], p.r); }
    else if (p.k === 'line') p.pts.forEach((q) => add(q[0], q[1]));
    else add(p.p[0], p.p[1]);
  }
  if (!Number.isFinite(x0)) return { x0: -1, x1: 1, y0: -1, y1: 1 };
  return { x0, x1, y0, y1 };
}

/** front-view draw order: far (negative z) first */
export const depthOf = (p: Prim) => (p.k === 'rod' ? (p.a[2] + p.b[2]) / 2 : p.k === 'line' ? p.pts.reduce((s, q) => s + q[2], 0) / Math.max(1, p.pts.length) : p.p[2]);

/** n points on a regular grid of `cols` columns, centred, spacing d, in the x–z plane at height y */
export function gridXZ(n: number, cols: number, d: number, y = 0): V3[] {
  const rows = Math.ceil(n / cols), out: V3[] = [];
  for (let i = 0; i < n; i++) out.push([((i % cols) - (cols - 1) / 2) * d, y, (Math.floor(i / cols) - (rows - 1) / 2) * d]);
  return out;
}
/** n points in a cubic lattice (side ⌈∛n⌉), centred, spacing d */
export function lattice3(n: number, d: number): V3[] {
  const s = Math.max(1, Math.ceil(Math.cbrt(n))), out: V3[] = [];
  for (let i = 0; i < n; i++) out.push([((i % s) - (s - 1) / 2) * d, (Math.floor(i / (s * s)) - (s - 1) / 2) * d, ((Math.floor(i / s) % s) - (s - 1) / 2) * d]);
  return out;
}
