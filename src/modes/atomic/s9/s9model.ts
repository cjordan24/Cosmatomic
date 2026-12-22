/**
 * Phase 32, Stage 9 (atomic): pure maths behind the small 3D views added to every Atomic route.
 *
 * Each builder turns a route's EXISTING model or data into a scene description (`S9Spec`): columns, lines, balls,
 * boxes, a surface and labels in scene units. The same description draws the 3D scene (S9Scene3D) and the flat 2D
 * fallback (S9Svg), so both renderers show one state. No new data and no new claims: heights and positions are the
 * page's own numbers, rescaled to fit the view (the scaling is stated in each view's note).
 */
import { barrierTransmission } from '@/core/physics/quantum';
import { ELEMENTS, tablePosition, type ElementRecord } from '../atoms/elements';
import { SCHEMES, colorFor, schemeRange, type Scheme } from '../periodic-table/schemes';

export type V3 = [number, number, number];
export interface Column { key: string; x: number; z: number; h: number; color: string; size?: number }
export interface Line3 { pts: V3[]; color: string; width?: number }
export interface Ball { key?: string; p: V3; r: number; color: string; label?: string }
export interface Box3 { p: V3; size: V3; color: string; wire?: boolean; opacity?: number }
export interface Label3 { text: string; p: V3; h?: number; color?: string }
export interface Surface3 { nx: number; nz: number; x: [number, number]; z: [number, number]; y: number[]; color: string }
export interface S9Spec {
  columns?: Column[]; lines?: Line3[]; balls?: Ball[]; boxes?: Box3[]; labels?: Label3[]; surface?: Surface3;
  /** key of the picked column or ball */
  selected?: string | null;
  /** half-width of the scene (for camera and the flat view) */
  extent: number;
  /** starting camera position; default looks in from the front and above */
  camera?: V3;
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const lin = (v: number, a: number, b: number, A: number, B: number) => A + ((v - a) / (b - a || 1)) * (B - A);

/* ---------- periodic table: a trend landscape ---------- */

export const TREND_MAX_H = 3;
export interface TrendRead { Z: number; value: string; rank: number | null; ranked: number }
/** One column per element at its table position; height = the colour scheme's value, scaled 0.15 … 3.15 (log where the scheme is log). */
export function trendColumns(scheme: Scheme, elements: ElementRecord[] = ELEMENTS): Column[] {
  const range = schemeRange(scheme, elements);
  return elements.map((e) => {
    const p = tablePosition(e.Z);
    const c = colorFor(scheme, e, range);
    const v = scheme.get(e);
    let h = 0.06;
    if (c.color && scheme.kind === 'continuous' && typeof v === 'number') h = 0.15 + TREND_MAX_H * clamp(((scheme.log ? Math.log10(v) : v) - range[0]) / (range[1] - range[0] || 1), 0, 1);
    else if (c.color) h = 0.4;
    return { key: String(e.Z), x: (p.col - 9.5) * 0.55, z: (p.row - 5.5) * 0.55, h, color: c.color ?? '#3a4466', size: 0.48 };
  });
}
/** The selected element's value and its rank (1 = largest) among elements with a value; categorical schemes have no rank. */
export function trendRead(scheme: Scheme, Z: number, elements: ElementRecord[] = ELEMENTS): TrendRead {
  const range = schemeRange(scheme, elements);
  const e = elements.find((x) => x.Z === Z)!;
  const label = colorFor(scheme, e, range).label;
  if (scheme.kind !== 'continuous') return { Z, value: label, rank: null, ranked: 0 };
  const vals = elements.map((x) => ({ Z: x.Z, v: scheme.get(x) })).filter((x): x is { Z: number; v: number } => typeof x.v === 'number' && Number.isFinite(x.v) && (!scheme.log || x.v > 0));
  vals.sort((a, b) => b.v - a.v);
  const i = vals.findIndex((x) => x.Z === Z);
  return { Z, value: label, rank: i >= 0 ? i + 1 : null, ranked: vals.length };
}
export const CONTINUOUS_SCHEMES = SCHEMES.filter((s) => s.kind === 'continuous');

/* ---------- particles: mass columns ---------- */

export interface ParticleIn { id: string; symbol: string; group: 'quark' | 'lepton' | 'gauge' | 'scalar'; massMeV: number | null }
export const PARTICLE_GROUPS: ParticleIn['group'][] = ['quark', 'lepton', 'gauge', 'scalar'];
/** One column per particle: rows = PDG group, height = log10(mass / MeV) + 1 (10^-1 MeV = 0); massless/unlisted = a flat tile. */
export function particleColumns(ps: ParticleIn[], colourOf: (g: ParticleIn['group']) => string): Column[] {
  return ps.map((p) => {
    const gi = PARTICLE_GROUPS.indexOf(p.group);
    const k = ps.filter((q) => q.group === p.group).indexOf(p);
    const h = p.massMeV && p.massMeV > 0 ? 0.1 + 0.5 * (Math.log10(p.massMeV) + 1) : 0.05;
    return { key: p.id, x: (k - 2.5) * 0.9, z: (gi - 1.5) * 1.1, h, color: colourOf(p.group), size: 0.6 };
  });
}

/* ---------- quantum: levels and wavefunctions in depth ---------- */

/** sign changes of ψ, ignoring tiny values at the walls */
export function countNodes(psi: number[]): number {
  const m = Math.max(...psi.map(Math.abs));
  let n = 0, last = 0;
  for (const v of psi) { if (Math.abs(v) < 1e-3 * m) continue; const s = Math.sign(v); if (last && s !== last) n++; last = s; }
  return n;
}
/**
 * Bound states: x = position (scaled to ±3), y = energy (scaled to 0 … 3), z = level (one slice per level, ground state
 * in front). Each slice carries its ψ drawn at its energy; the potential is drawn on the back slice.
 */
export function quantumStatesSpec(x: number[], V: number[], E: number[], psi: number[][], sel: number): S9Spec {
  const Emax = Math.max(E[E.length - 1] * 1.15, 1e-9);
  const Emin = Math.min(0, ...V);
  const sx = (v: number) => lin(v, x[0], x[x.length - 1], -3, 3);
  const sy = (v: number) => lin(clamp(v, Emin, Emax), Emin, Emax, 0, 3);
  const amp = E.length > 1 ? (E[1] - E[0]) * 0.4 : Emax * 0.1;
  const step = Math.max(1, Math.floor(x.length / 160));
  const idx = x.map((_, i) => i).filter((i) => i % step === 0);
  const zOf = (n: number) => (n - (E.length - 1) / 2) * -0.9;
  const lines: Line3[] = [{ pts: idx.map((i) => [sx(x[i]), sy(V[i]), zOf(E.length - 1) - 0.9]), color: '#9aa6c8', width: 2 }];
  psi.forEach((p, n) => {
    const m = Math.max(...p.map(Math.abs)) || 1;
    lines.push({ pts: [[-3, sy(E[n]), zOf(n)], [3, sy(E[n]), zOf(n)]], color: '#55607a', width: 1 });
    lines.push({ pts: idx.map((i) => [sx(x[i]), sy(E[n] + (p[i] / m) * amp), zOf(n)]), color: n === sel ? '#f5c76b' : ['#7df9ff', '#5cf2a6', '#b18cff', '#ff7a90', '#8fb4ff'][n % 5], width: n === sel ? 3 : 1.5 });
  });
  return { lines, labels: E.map((_, n) => ({ text: `n = ${n + 1}`, p: [3.5, sy(E[n]), zOf(n)] as V3, h: 0.22 })), extent: 3.5 };
}

/* ---------- tunnelling: T over energy and width ---------- */

export const TUNNEL_A: [number, number] = [0.05, 3];
/** T(E, a) on a grid: E from 3V₀/nx to 3V₀ (x), barrier width a from 0.05 to 3 nm (z), height = 2·T. */
export function tunnelSurface(V0: number, nx = 48, nz = 32): Surface3 & { E: number[]; a: number[]; T: number[] } {
  const E = Array.from({ length: nx }, (_, i) => ((i + 1) * 3 * V0) / nx);
  const a = Array.from({ length: nz }, (_, j) => TUNNEL_A[0] + (j * (TUNNEL_A[1] - TUNNEL_A[0])) / (nz - 1));
  const T: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) T.push(barrierTransmission(E[i], V0, a[j]));
  return { nx, nz, x: [-3, 3], z: [-2, 2], y: T.map((t) => 2 * t), color: '#5cf2a6', E, a, T };
}
export const tunnelPoint = (V0: number, a: number, E: number): V3 => [lin(E, (3 * V0) / 48, 3 * V0, -3, 3), 2 * barrierTransmission(E, V0, a), lin(a, TUNNEL_A[0], TUNNEL_A[1], -2, 2)];

/* ---------- nuclei: the N–Z chart as columns ---------- */

export interface NucIn { Z: number; A: number; N: number; perA: number; stable: boolean; halfLifeS: number | null }
export const NZ_SCALE = 0.04;
/** same colour classes as the chart tab's legend */
export function halfLifeColour(n: { stable: boolean; halfLifeS: number | null }): string {
  if (n.stable) return '#f5f5f5';
  const s = n.halfLifeS;
  if (s === null) return '#55607a';
  const l = Math.log10(s);
  return l > 9 ? '#5cf2a6' : l > 3 ? '#7df9ff' : l > 0 ? '#f5c76b' : l > -3 ? '#ff9a5c' : '#ff5a6e';
}
/** height of a half-life: log10(t½ / s) mapped from 10⁻⁹ s … 10²⁰ s to 0.05 … 2.5; stable = 2.6; unknown = 0.03 */
export function halfLifeHeight(n: { stable: boolean; halfLifeS: number | null }): number {
  if (n.stable) return 2.6;
  if (n.halfLifeS === null || !(n.halfLifeS > 0)) return 0.03;
  return 0.05 + 2.45 * clamp((Math.log10(n.halfLifeS) + 9) / 29, 0, 1);
}
export const nzPos = (N: number, Z: number): [number, number] => [(N - 80) * NZ_SCALE, (60 - Z) * NZ_SCALE];
/** unstable columns by B/A: dark blue at 7 MeV or less, through teal, to green at 8.8 MeV (stable stays white) */
export function perAColour(perA: number): string {
  const t = clamp((perA - 7) / 1.8, 0, 1);
  const stops = [[0x2f, 0x3f, 0x86], [0x3f, 0x9f, 0xc9], [0x5c, 0xf2, 0xa6]];
  const u = t * 2, k = Math.min(1, Math.floor(u)), f = u - k;
  const c = stops[k].map((v, i) => Math.round(v + (stops[k + 1][i] - v) * f));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
/** metric 'perA': height = B/A × 0.3 (9 MeV ≈ 2.7), colour perAColour; 'halflife': halfLifeHeight */
export function nuclideColumns(nucs: NucIn[], metric: 'perA' | 'halflife'): Column[] {
  return nucs.map((n) => {
    const [x, z] = nzPos(n.N, n.Z);
    const h = metric === 'perA' ? Math.max(0.02, n.perA * 0.3) : halfLifeHeight(n);
    const color = metric === 'perA' ? (n.stable ? '#f5f5f5' : perAColour(n.perA)) : halfLifeColour(n);
    return { key: `${n.Z}-${n.A}`, x, z, h, color, size: NZ_SCALE * 0.92 };
  });
}

/* ---------- nuclei: a decay series as a path on the chart ---------- */

export interface ChainStep { Z: number; A: number; mode: string }
export interface ChainMove { from: ChainStep; to: ChainStep; dZ: number; dN: number; dA: number; consistent: boolean }
/** Each step's change in Z, N and A, and whether it matches its stated mode (α: ΔZ −2, ΔA −4; β⁻: ΔZ +1, ΔA 0). */
export function chainMoves(steps: ChainStep[]): ChainMove[] {
  return steps.slice(0, -1).map((s, i) => {
    const t = steps[i + 1];
    const dZ = t.Z - s.Z, dA = t.A - s.A, dN = dA - dZ;
    const consistent = s.mode === 'α' ? dZ === -2 && dA === -4 : s.mode === 'β' ? dZ === 1 && dA === 0 : false;
    return { from: s, to: t, dZ, dN, dA, consistent };
  });
}
/** The series as balls on the N–Z floor (height = half-life height), joined in order; centred on its own span. */
export function chainSpec(steps: (ChainStep & { stable: boolean; halfLifeS: number | null })[], sel: number): S9Spec {
  const N = steps.map((s) => s.A - s.Z), Zs = steps.map((s) => s.Z);
  const cN = (Math.max(...N) + Math.min(...N)) / 2, cZ = (Math.max(...Zs) + Math.min(...Zs)) / 2;
  const pos = (s: ChainStep, y: number): V3 => [(s.A - s.Z - cN) * 0.35, y, (cZ - s.Z) * 0.35];
  const balls: Ball[] = steps.map((s, i) => ({ key: String(i), p: pos(s, halfLifeHeight(s)), r: i === sel ? 0.2 : 0.12, color: i === sel ? '#f5c76b' : halfLifeColour(s) }));
  const lines: Line3[] = [
    { pts: steps.map((s) => pos(s, halfLifeHeight(s))), color: '#9aa6c8', width: 1.5 },
    ...steps.map((s) => ({ pts: [pos(s, 0), pos(s, halfLifeHeight(s))] as V3[], color: '#3a4466', width: 1 })),
  ];
  return { balls, lines, selected: String(sel), extent: Math.max(3, (Math.max(...N) - Math.min(...N)) * 0.2) };
}

/* ---------- fusion: nucleons in and out of one pp-chain step ---------- */

export interface Piece { label: string; p: number; n: number; charge: number; lepton?: boolean }
export const PP_PIECES: { inp: Piece[]; out: Piece[] }[] = [
  { inp: [{ label: 'p', p: 1, n: 0, charge: 1 }, { label: 'p', p: 1, n: 0, charge: 1 }], out: [{ label: 'd', p: 1, n: 1, charge: 1 }, { label: 'e⁺', p: 0, n: 0, charge: 1, lepton: true }, { label: 'ν', p: 0, n: 0, charge: 0, lepton: true }] },
  { inp: [{ label: 'p', p: 1, n: 0, charge: 1 }, { label: 'd', p: 1, n: 1, charge: 1 }], out: [{ label: '³He', p: 2, n: 1, charge: 2 }, { label: 'γ', p: 0, n: 0, charge: 0, lepton: true }] },
  { inp: [{ label: '³He', p: 2, n: 1, charge: 2 }, { label: '³He', p: 2, n: 1, charge: 2 }], out: [{ label: '⁴He', p: 2, n: 2, charge: 2 }, { label: 'p', p: 1, n: 0, charge: 1 }, { label: 'p', p: 1, n: 0, charge: 1 }] },
  { inp: [1, 2, 3, 4].map(() => ({ label: 'p', p: 1, n: 0, charge: 1 })), out: [{ label: '⁴He', p: 2, n: 2, charge: 2 }, { label: 'e⁺', p: 0, n: 0, charge: 1, lepton: true }, { label: 'e⁺', p: 0, n: 0, charge: 1, lepton: true }, { label: 'ν', p: 0, n: 0, charge: 0, lepton: true }, { label: 'ν', p: 0, n: 0, charge: 0, lepton: true }] },
];
export const tally = (ps: Piece[]) => ({ nucleons: ps.reduce((t, x) => t + x.p + x.n, 0), charge: ps.reduce((t, x) => t + x.charge, 0) });
/** schematic clusters: inputs on the left, outputs on the right; protons red, neutrons grey, leptons/photons small */
export function ppSpec(step: number): S9Spec {
  const { inp, out } = PP_PIECES[clamp(step, 0, PP_PIECES.length - 1)];
  const balls: Ball[] = [], labels: Label3[] = [];
  const place = (ps: Piece[], x0: number) => ps.forEach((pc, i) => {
    const cz = (i - (ps.length - 1) / 2) * 1.1;
    if (pc.lepton) { balls.push({ p: [x0, 0, cz], r: 0.1, color: '#f5c76b' }); labels.push({ text: pc.label, p: [x0, 0.4, cz], h: 0.26 }); return; }
    const k = pc.p + pc.n;
    for (let j = 0; j < k; j++) {
      const a = (j / k) * Math.PI * 2, rr = k > 1 ? 0.2 : 0;
      balls.push({ p: [x0 + rr * Math.cos(a), rr * Math.sin(a), cz], r: 0.18, color: j < pc.p ? '#ff6b6b' : '#b8bcc8' });
    }
    labels.push({ text: pc.label, p: [x0, 0.6, cz], h: 0.3 });
  });
  place(inp, -2); place(out, 2);
  labels.push({ text: 'in', p: [-2, 1.4, 0], h: 0.3 }, { text: 'out', p: [2, 1.4, 0], h: 0.3 });
  return { balls, labels, lines: [{ pts: [[-0.9, 0, 0], [0.9, 0, 0]], color: '#9aa6c8', width: 2 }], extent: 3.2 };
}

/* ---------- phases: the liquid–vapour coexistence curve with density ---------- */

export interface SatRow { T: number; p: number; rhoL: number; rhoV: number }
/**
 * x = temperature (triple → critical, scaled to ±3), z = log10 pressure (scaled to ±2), y = log10 density (kg/m³)
 * scaled 0 … 3 over 10⁻³ … 10³·⁵. The liquid and vapour branches rise apart from one (T, p) curve on the floor and
 * close in towards the critical point (the bundled table stops just below Tc).
 */
export function coexistenceSpec(rows: SatRow[], T: number | null): S9Spec & { at: SatRow | null } {
  const T0 = rows[0].T, T1 = rows[rows.length - 1].T;
  const lp = rows.map((r) => Math.log10(r.p)), lp0 = Math.min(...lp), lp1 = Math.max(...lp);
  const X = (t: number) => lin(t, T0, T1, -3, 3), Zp = (p: number) => lin(Math.log10(p), lp0, lp1, 2, -2);
  const Y = (rho: number) => lin(clamp(Math.log10(rho), -3, 3.5), -3, 3.5, 0, 3);
  const lines: Line3[] = [
    { pts: rows.map((r) => [X(r.T), 0, Zp(r.p)]), color: '#9aa6c8', width: 1.5 },
    { pts: rows.map((r) => [X(r.T), Y(r.rhoL), Zp(r.p)]), color: '#7df9ff', width: 2.5 },
    { pts: rows.map((r) => [X(r.T), Y(r.rhoV), Zp(r.p)]), color: '#ffb36b', width: 2.5 },
  ];
  let at: SatRow | null = null;
  const balls: Ball[] = [];
  if (T !== null && T >= T0 && T <= T1) {
    const i = Math.max(0, rows.findIndex((r) => r.T >= T) - 1), a = rows[i], b = rows[Math.min(rows.length - 1, i + 1)];
    const u = b.T === a.T ? 0 : (T - a.T) / (b.T - a.T);
    at = { T, p: Math.exp(Math.log(a.p) + u * (Math.log(b.p) - Math.log(a.p))), rhoL: a.rhoL + u * (b.rhoL - a.rhoL), rhoV: a.rhoV + u * (b.rhoV - a.rhoV) };
    balls.push({ key: 'L', p: [X(T), Y(at.rhoL), Zp(at.p)], r: 0.13, color: '#7df9ff' }, { key: 'V', p: [X(T), Y(at.rhoV), Zp(at.p)], r: 0.13, color: '#ffb36b' });
    lines.push({ pts: [[X(T), 0, Zp(at.p)], [X(T), Y(at.rhoL), Zp(at.p)]], color: '#f5c76b', width: 1.5 });
  }
  return { lines, balls, labels: [{ text: 'liquid', p: [X(T0), Y(rows[0].rhoL) + 0.3, Zp(rows[0].p)], h: 0.26 }, { text: 'vapour', p: [X(T0), Y(rows[0].rhoV) + 0.3, Zp(rows[0].p)], h: 0.26 }, { text: 'towards Tc (table ends)', p: [3, Y(rows[rows.length - 1].rhoL) + 0.4, -2], h: 0.24 }], extent: 3.5, at };
}

/* ---------- scale: nested sizes at one view width ---------- */

export interface RungIn { level: 'nucleus' | 'atom' | 'object'; w: number; h: number; color: string }
export interface NestOut { spec: S9Spec; shown: string[]; tooSmall: string[]; tooLarge: string[] }
/** Every rung at its sourced size against one view width 10^z m (scene width 6 units): nucleus and atom as spheres, the object as a box. */
export function scaleNest(rungs: RungIn[], z: number): NestOut {
  const W = 10 ** z, k = 6 / W;
  const balls: Ball[] = [], boxes: Box3[] = [], shown: string[] = [], tooSmall: string[] = [], tooLarge: string[] = [];
  for (const r of rungs) {
    const w = r.w * k, h = r.h * k, d = Math.max(w, h);
    if (d < 0.01) { tooSmall.push(r.level); continue; }
    if (Math.min(w, h) > 60) { tooLarge.push(r.level); continue; }
    shown.push(r.level);
    if (r.level === 'object') boxes.push({ p: [0, h / 2, 0], size: [w, h, Math.min(w, h)], color: r.color, wire: true, opacity: 0.6 });
    else balls.push({ key: r.level, p: [0, w / 2, 0], r: w / 2, color: r.color });
  }
  return { spec: { balls, boxes, extent: 3.5 }, shown, tooSmall, tooLarge };
}

/* ---------- flat projection used by the fallbacks of the existing 3D views ---------- */

export interface ProjAtom { x: number; y: number; z: number; r: number; color: string }
/** orthographic view down −z: atoms sorted back to front, fitted into a w × h box with padding */
/** a fixed window on the atoms: centre and width in the atoms' own units */
export interface AtomFrame { x: number; y: number; span: number }
export function projectAtoms(atoms: ProjAtom[], w: number, h: number, pad = 16, frame?: AtomFrame): { cx: number; cy: number; r: number; color: string; i: number }[] {
  if (!atoms.length) return [];
  const xs = atoms.map((a) => a.x), ys = atoms.map((a) => a.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const span = frame?.span ?? Math.max(maxX - minX, maxY - minY, 1e-6);
  const s = Math.min(w - 2 * pad, h - 2 * pad) / span;
  const ox = w / 2 - (frame?.x ?? (minX + maxX) / 2) * s, oy = h / 2 + (frame?.y ?? (minY + maxY) / 2) * s;
  return atoms.map((a, i) => ({ cx: ox + a.x * s, cy: oy - a.y * s, r: Math.max(2, a.r * s), color: a.color, i, z: a.z }))
    .sort((p, q) => p.z - q.z).map(({ cx, cy, r, color, i }) => ({ cx, cy, r, color, i }));
}
