/**
 * Where a site of a colony sits in space (Phase 36). Pure geometry, no three.js.
 *
 * A flat Conway board keeps its own topology: the surface only says where each cell is drawn. Boundary and surface are
 * matched, so cells that are neighbours in the rule are neighbours to the eye:
 *   sphere, dome  left edge joins right edge (boundary 'cylinder'); the poles / rim are real edges
 *   clifford      both pairs of edges join (boundary 'torus')
 *   wave, layers, helix   open sheets (boundary 'dead')
 * All shapes are about 10 units across, centred on the origin.
 */
import type { SimSpec } from '@/core/simulation/colony';

export type Surface =
  | { kind: 'sphere'; radius: number; cap: number }
  /** an open ribbon carrying a travelling wave whose wavelength shortens from left to right */
  | { kind: 'wave'; length: number; height: number }
  | { kind: 'layers'; size: number; gap: number }
  /** each kept generation is one upright slice; the newest leads and older ones trail down the spiral */
  | { kind: 'helix'; inner: number; turns: number; pitch: number }
  /** the flat torus of 4-space, turned in the x–w plane and seen in perspective from outside along w */
  | { kind: 'clifford'; size: number; eye: number; speed: number }
  /** log-polar disc raised into a dome; cells stay square because radius grows geometrically */
  | { kind: 'dome'; inner: number; rise: number }
  | { kind: 'lattice'; size: number };

/** position, unit normal, unit tangent, cell size */
export interface Placement { p: [number, number, number]; n: [number, number, number]; t: [number, number, number]; s: number }
export const placement = (): Placement => ({ p: [0, 0, 0], n: [0, 1, 0], t: [1, 0, 0], s: 1 });
export interface Embedding {
  /** true when positions change with time, so they must be recomputed for every drawn frame */
  animated: boolean;
  /** `time` in seconds of running; `head` the newest history slot; `mix` 0…1 progress to the next generation */
  at(i: number, time: number, head: number, mix: number, out: Placement): Placement;
}

const TAU = Math.PI * 2;
const unit = (v: [number, number, number]) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
const set = (v: [number, number, number], a: number, b: number, c: number) => { v[0] = a; v[1] = b; v[2] = c; return v; };

export function makeEmbedding(sim: SimSpec, g: Surface): Embedding {
  if (sim.mode === 'volumetric') {
    const { nx, ny, nz } = sim, s = (g.kind === 'lattice' ? g.size : 9) / Math.max(nx, ny, nz);
    return { animated: false, at(i, _t, _h, _m, o) {
      const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / (nx * ny));
      set(o.p, (x - (nx - 1) / 2) * s, (y - (ny - 1) / 2) * s, (z - (nz - 1) / 2) * s); set(o.n, 0, 1, 0); set(o.t, 1, 0, 0); o.s = s;
      return o;
    } };
  }
  const { w, h } = sim, size = w * h;
  const X = (i: number) => (i % size) % w, Y = (i: number) => Math.floor((i % size) / w);
  switch (g.kind) {
    case 'sphere': {
      const cap = (g.cap * Math.PI) / 180;
      return { animated: false, at(i, _t, _h, _m, o) {
        const lon = (X(i) / w) * TAU, lat = cap * (1 - (2 * (Y(i) + 0.5)) / h), c = Math.cos(lat);
        set(o.n, c * Math.cos(lon), Math.sin(lat), -c * Math.sin(lon));
        set(o.p, o.n[0] * g.radius, o.n[1] * g.radius, o.n[2] * g.radius);
        set(o.t, -Math.sin(lon), 0, -Math.cos(lon)); o.s = (TAU * g.radius * c) / w;
        return o;
      } };
    }
    case 'wave': {
      const d = g.length / w, k0 = 1.5 * TAU, k1 = 2.2 * TAU; // phase k0·u + k1·u²: long waves on the left, short on the right
      return { animated: true, at(i, t, _h, _m, o) {
        const u = X(i) / (w - 1), z = (Y(i) - (h - 1) / 2) * d, amp = g.height * (1 - 0.55 * u), ph = k0 * u + k1 * u * u - t * 0.7 + z * 0.12;
        const slope = (amp * Math.cos(ph) * (k0 + 2 * k1 * u)) / g.length;
        set(o.p, (u - 0.5) * g.length, amp * Math.sin(ph), z); unit(set(o.t, 1, slope, 0)); unit(set(o.n, -slope, 1, 0)); o.s = d;
        return o;
      } };
    }
    case 'layers': {
      const L = sim.layers ?? 1, d = g.size / Math.max(w, h);
      return { animated: true, at(i, t, _h, _m, o) {
        const l = Math.floor(i / size), x = (X(i) - (w - 1) / 2) * d, z = (Y(i) - (h - 1) / 2) * d, a = 0.1 + 0.04 * l;
        set(o.p, x, (l - (L - 1) / 2) * g.gap - (x * x + z * z) * 0.028 + a * Math.sin(x * 0.9 + t * 0.35 + l) * Math.cos(z * 0.8 - t * 0.25), z);
        unit(set(o.n, x * 0.056, 1, z * 0.056)); unit(set(o.t, 1, -x * 0.056, 0)); o.s = d * (1 - 0.08 * l);
        return o;
      } };
    }
    case 'helix': {
      const K = sim.history ?? 1, d = (5 - g.inner) / w, height = g.pitch * g.turns;
      return { animated: true, at(i, _t, head, mix, o) {
        const slot = Math.floor(i / size), back = ((head - slot + K) % K) + mix, f = back / K, a = -f * g.turns * TAU;
        const r = g.inner + (X(i) + 0.5) * d, taper = Math.min(1, (1 - f) * 5);
        set(o.p, r * Math.cos(a), height * (0.5 - f) + ((h - 1) / 2 - Y(i)) * d, r * Math.sin(a));
        set(o.n, -Math.sin(a), 0, Math.cos(a)); set(o.t, Math.cos(a), 0, Math.sin(a)); o.s = Math.max(0, d * taper);
        return o;
      } };
    }
    case 'clifford': {
      const q = Math.SQRT1_2, k = (g.size / 2) * Math.sqrt(g.eye * g.eye - 1); // the image never leaves a ball of diameter `size`
      const point = (u: number, v: number, a: number, r: [number, number, number]) => {
        const x = q * Math.cos(u), y = q * Math.sin(u), z = q * Math.cos(v), W = q * Math.sin(v), c = Math.cos(a), s = Math.sin(a);
        const f = k / (g.eye - (s * x + c * W));
        set(r, (c * x - s * W) * f, z * f, y * f); return f;
      };
      const e = 1e-3, pu: [number, number, number] = [0, 0, 0], pv: [number, number, number] = [0, 0, 0];
      return { animated: true, at(i, t, _h, _m, o) {
        const u = (X(i) / w) * TAU, v = (Y(i) / h) * TAU, a = t * g.speed, f = point(u, v, a, o.p);
        point(u + e, v, a, pu); point(u, v + e, a, pv);
        unit(set(o.t, pu[0] - o.p[0], pu[1] - o.p[1], pu[2] - o.p[2])); unit(set(pv, pv[0] - o.p[0], pv[1] - o.p[1], pv[2] - o.p[2]));
        unit(set(o.n, o.t[1] * pv[2] - o.t[2] * pv[1], o.t[2] * pv[0] - o.t[0] * pv[2], o.t[0] * pv[1] - o.t[1] * pv[0]));
        o.s = (f * q * TAU) / Math.max(w, h);
        return o;
      } };
    }
    default: {
      const inner = g.kind === 'dome' ? g.inner : 0.7, rise = g.kind === 'dome' ? g.rise : 2, outer = inner * Math.exp((TAU * h) / w);
      return { animated: false, at(i, _t, _h, _m, o) {
        const a = (X(i) / w) * TAU, r = inner * Math.exp((TAU * (Y(i) + 0.5)) / w), f = r / outer, dy = (-2 * rise * f) / outer;
        set(o.p, r * Math.cos(a), rise * (0.5 - f * f), r * Math.sin(a));
        unit(set(o.n, -dy * Math.cos(a), 1, -dy * Math.sin(a))); set(o.t, -Math.sin(a), 0, Math.cos(a)); o.s = (TAU * r) / w;
        return o;
      } };
    }
  }
}
