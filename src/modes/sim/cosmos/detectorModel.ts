/**
 * Illustrative water-Cherenkov tank (Phase 32, Stage 7, dimensions/hidden "neutrinos-and-hard-to-detect-particles").
 * Pure and deterministic. Geometry and numbers are invented for this page (labelled illustrative); not detector data.
 *
 * A cylinder (radius 1, height 2, arbitrary units) lined with light sensors ("photomultipliers", PMTs) on the wall and
 * both caps. A seeded event starts at a vertex and travels in one direction; along a short track it gives off light on a
 * cone of half-angle θ_c with cos θ_c = 1/(nβ) (β = 1, n = 1.33 for water, an assumed round value). Each light ray is
 * followed in a straight line to the tank surface and switches on the nearest sensor: a "hit". Optional noise hits switch
 * on random sensors. The number of signal hits grows with the track length, our "energy proxy".
 *
 * Inference: with the vertex taken as known (a simplification), a guessed direction d̂ predicts a ring: a hit "supports"
 * the guess when the angle between (sensor − vertex) and d̂ is within a tolerance of θ_c. A direction fit tries many
 * directions and keeps the one that the most hits support.
 */
import { mulberry32 } from '@/core/simulation/random';

export const TANK_R = 1, TANK_H = 1; // radius, half height
export const N_PHI = 48, N_Z = 24, CAP_RINGS = 8;
export const N_WATER = 1.33;
export const THETA_C = Math.acos(1 / N_WATER);
export const RING_TOL = (9 * Math.PI) / 180;
const DZ = (2 * TANK_H) / N_Z, DR = TANK_R / CAP_RINGS;

export type V3 = [number, number, number];
export interface Pmt { pos: V3; part: 'wall' | 'top' | 'bottom' }

/** sensor layout: wall grid (N_PHI × N_Z) then concentric rings on the top and bottom caps */
export function makePmts(): Pmt[] {
  const out: Pmt[] = [];
  for (let iz = 0; iz < N_Z; iz++) for (let ip = 0; ip < N_PHI; ip++) {
    const phi = ((ip + 0.5) / N_PHI) * 2 * Math.PI, z = -TANK_H + (iz + 0.5) * DZ;
    out.push({ pos: [TANK_R * Math.cos(phi), TANK_R * Math.sin(phi), z], part: 'wall' });
  }
  for (const part of ['top', 'bottom'] as const) for (let ir = 0; ir < CAP_RINGS; ir++) {
    const r = (ir + 0.5) * DR, n = capCount(ir);
    for (let k = 0; k < n; k++) { const phi = ((k + 0.5) / n) * 2 * Math.PI; out.push({ pos: [r * Math.cos(phi), r * Math.sin(phi), part === 'top' ? TANK_H : -TANK_H], part }); }
  }
  return out;
}
const capCount = (ir: number) => Math.max(4, Math.round((2 * Math.PI * (ir + 0.5) * DR) / ((2 * Math.PI * TANK_R) / N_PHI)));
const CAP_OFFSET: number[] = (() => { const o: number[] = []; let s = 0; for (let ir = 0; ir < CAP_RINGS; ir++) { o.push(s); s += capCount(ir); } o.push(s); return o; })();
const WALL_N = N_PHI * N_Z;
export const PMT_COUNT = WALL_N + 2 * CAP_OFFSET[CAP_RINGS];

/** index of the sensor nearest a point on the tank surface */
export function pmtIndexAt(p: V3, part: Pmt['part']): number {
  const phi = (Math.atan2(p[1], p[0]) + 2 * Math.PI) % (2 * Math.PI);
  if (part === 'wall') {
    const ip = Math.min(N_PHI - 1, Math.floor((phi / (2 * Math.PI)) * N_PHI));
    const iz = Math.min(N_Z - 1, Math.max(0, Math.floor((p[2] + TANK_H) / DZ)));
    return iz * N_PHI + ip;
  }
  const r = Math.hypot(p[0], p[1]);
  const ir = Math.min(CAP_RINGS - 1, Math.floor(r / DR)), n = capCount(ir);
  const k = Math.min(n - 1, Math.floor((phi / (2 * Math.PI)) * n));
  return WALL_N + (part === 'top' ? 0 : CAP_OFFSET[CAP_RINGS]) + CAP_OFFSET[ir] + k;
}

/** first point where the ray o + s·u (s > 0) leaves the cylinder, with the part it lands on */
export function exitPoint(o: V3, u: V3): { p: V3; part: Pmt['part'] } | null {
  let best = Infinity, part: Pmt['part'] = 'wall';
  const A = u[0] * u[0] + u[1] * u[1];
  if (A > 1e-12) {
    const B = 2 * (o[0] * u[0] + o[1] * u[1]), C = o[0] * o[0] + o[1] * o[1] - TANK_R * TANK_R;
    const disc = B * B - 4 * A * C;
    if (disc >= 0) { const s = (-B + Math.sqrt(disc)) / (2 * A); if (s > 1e-9 && Math.abs(o[2] + s * u[2]) <= TANK_H) { best = s; part = 'wall'; } }
  }
  if (Math.abs(u[2]) > 1e-12) {
    const zc = u[2] > 0 ? TANK_H : -TANK_H, s = (zc - o[2]) / u[2];
    if (s > 1e-9 && s < best && Math.hypot(o[0] + s * u[0], o[1] + s * u[1]) <= TANK_R + 1e-9) { best = s; part = u[2] > 0 ? 'top' : 'bottom'; }
  }
  if (!Number.isFinite(best)) return null;
  return { p: [o[0] + best * u[0], o[1] + best * u[1], o[2] + best * u[2]], part };
}

export const dirFrom = (azDeg: number, elDeg: number): V3 => {
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
  return [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
};
export const toAzEl = (d: V3): [number, number] => [((Math.atan2(d[1], d[0]) * 180) / Math.PI + 360) % 360, (Math.asin(Math.max(-1, Math.min(1, d[2]))) * 180) / Math.PI];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const angleBetween = (a: V3, b: V3) => Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b)))));

export interface DetEvent {
  vertex: V3; dir: V3; energy: number;
  /** sensors switched on by Cherenkov light */
  signal: Set<number>;
  /** sensors switched on by noise (may overlap signal; those count as signal) */
  noise: Set<number>;
}

/**
 * A seeded event. `energy` (1 to 10) sets the track length and so the number of light rays; `noiseHits` random sensors
 * are switched on as noise.
 */
export function makeEvent(seed: number, energy: number, noiseHits: number): DetEvent {
  const rnd = mulberry32(seed);
  const vertex: V3 = [(rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8];
  const cz = rnd() * 2 - 1, ph = rnd() * 2 * Math.PI, sz = Math.sqrt(1 - cz * cz);
  const dir: V3 = [sz * Math.cos(ph), sz * Math.sin(ph), cz];
  // two unit vectors perpendicular to dir
  const ref: V3 = Math.abs(dir[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const e1 = norm([dir[1] * ref[2] - dir[2] * ref[1], dir[2] * ref[0] - dir[0] * ref[2], dir[0] * ref[1] - dir[1] * ref[0]]);
  const e2: V3 = [dir[1] * e1[2] - dir[2] * e1[1], dir[2] * e1[0] - dir[0] * e1[2], dir[0] * e1[1] - dir[1] * e1[0]];
  const E = Math.max(1, Math.min(10, energy));
  const track = 0.015 * E, rays = Math.round(14 * E);
  const signal = new Set<number>();
  const st = Math.sin(THETA_C), ct = Math.cos(THETA_C);
  for (let k = 0; k < rays; k++) {
    const s = rnd() * track, a = rnd() * 2 * Math.PI;
    const o: V3 = [vertex[0] + s * dir[0], vertex[1] + s * dir[1], vertex[2] + s * dir[2]];
    const u: V3 = [0, 1, 2].map((i) => ct * dir[i] + st * (Math.cos(a) * e1[i] + Math.sin(a) * e2[i])) as V3;
    const hit = exitPoint(o, u);
    if (hit) signal.add(pmtIndexAt(hit.p, hit.part));
  }
  const nrnd = mulberry32(seed ^ 0x9e3779b9);
  const noise = new Set<number>();
  for (let k = 0; k < Math.max(0, Math.round(noiseHits)); k++) noise.add(Math.floor(nrnd() * PMT_COUNT));
  return { vertex, dir, energy: E, signal, noise };
}

/** all recorded hits: the union of signal and noise; `kind` says which (for the reveal only) */
export function recordedHits(ev: DetEvent, withNoise: boolean): { index: number; kind: 'signal' | 'noise' }[] {
  const out: { index: number; kind: 'signal' | 'noise' }[] = [];
  for (const i of ev.signal) out.push({ index: i, kind: 'signal' });
  if (withNoise) for (const i of ev.noise) if (!ev.signal.has(i)) out.push({ index: i, kind: 'noise' });
  return out.sort((a, b) => a.index - b.index);
}

/** does a hit sensor lie on the ring predicted by direction d from the vertex? */
export const inRing = (pmt: Pmt, vertex: V3, d: V3, tol = RING_TOL) =>
  Math.abs(angleBetween([pmt.pos[0] - vertex[0], pmt.pos[1] - vertex[1], pmt.pos[2] - vertex[2]], d) - THETA_C) <= tol;

export interface RingTally { inRing: number; inRingSignal: number; inRingNoise: number; outside: number; total: number }
export function tally(pmts: Pmt[], hits: { index: number; kind: 'signal' | 'noise' }[], vertex: V3, d: V3): RingTally {
  let a = 0, s = 0, n = 0;
  for (const h of hits) if (inRing(pmts[h.index], vertex, d)) { a++; if (h.kind === 'signal') s++; else n++; }
  return { inRing: a, inRingSignal: s, inRingNoise: n, outside: hits.length - a, total: hits.length };
}

/** grid search over directions (every 3° in elevation, matching steps in azimuth); returns the best [az, el] in degrees */
export function fitDirection(pmts: Pmt[], hits: { index: number; kind: 'signal' | 'noise' }[], vertex: V3): { az: number; el: number; count: number } {
  let best = { az: 0, el: 0, count: -1 };
  for (let el = -87; el <= 87; el += 3) {
    const step = Math.max(3, 3 / Math.max(0.05, Math.cos((el * Math.PI) / 180)));
    for (let az = 0; az < 360; az += step) {
      const c = tally(pmts, hits, vertex, dirFrom(az, el)).inRing;
      if (c > best.count) best = { az, el, count: c };
    }
  }
  return { az: Math.round(best.az), el: best.el, count: best.count };
}
