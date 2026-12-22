/**
 * Phase 32, Stage 9 — Meteorology: one small 3D scene per route and tab, built from the route's EXISTING model and data.
 *
 * Every scene is described by plain data (boxes, balls, lines, labels) computed by a pure function of the address, so
 * the 3D renderer (S9Scene3D) and the flat 2D fallback (S9Flat) draw the same state, and the arithmetic is unit-tested.
 * Each scene's control writes the SAME address key that the route's own controls use, so the page's existing readouts,
 * the scene and the scene's readout change together. Nothing is stored or sent.
 *
 * Units in the scene are drawing units; each builder says what one unit stands for. No new facts: values come from the
 * app's datasets and models, and anything computed here is labelled as our calculation.
 */
import { formatSig } from '@/core/units/units';
import { LAYER_NAMES, USSA, cloudBase, co2ForcingAR6, co2ForcingSimple, dewPoint, duToMm, duToMolecules, effectiveTemp, layerBases, satVapour, standardAtmosphere } from '@/core/meteorology/atmosphere';
import { coriolisParam, rayleighThreshold, turntablePath, fallTime } from '@/core/meteorology/motion';
import { koppen, fToC, inToMm } from '@/core/meteorology/koppen';
import { interp } from '@/core/meteorology/paleo';
import { pressureAt, scaleHeightKm } from '@/core/meteorology/planets';
import { acidityIncrease, ensoEpisodes, flatten } from '@/core/meteorology/ocean';
import { budgetImbalance, heatFlux, mixIntensity, shares } from '@/core/meteorology/human';
import { hydrogenRatio, m2ft, usWarmingF } from '@/core/meteorology/future';
import { derive, layeredSurfaceTemp, type Planet } from '@/core/meteorology/sandbox';
import { rainShadow } from '@/core/meteorology/region';
import { planckLambda } from '@/core/physics/em/em';
import { presetById } from '../sandbox/presets';
import atmosphere from '@datasets/meteorology/atmosphere.json';
import motion from '@datasets/meteorology/motion.json';
import climates from '@datasets/meteorology/climates.json';
import records from '@datasets/meteorology/records.json';
import planets from '@datasets/meteorology/planets.json';
import phys from '@datasets/astronomical/planet-physical.json';
import rad from '@datasets/astronomical/planet-radiation.json';
import iceages from '@datasets/meteorology/iceages.json';
import deeptime from '@datasets/meteorology/deeptime.json';
import oceans from '@datasets/meteorology/oceans.json';
import human from '@datasets/meteorology/human.json';
import future from '@datasets/meteorology/future.json';

/* eslint-disable @typescript-eslint/no-explicit-any */
const AD = atmosphere as any, MD = motion as any, CD = climates as any, RD = records as any, PD = planets as any, PH = phys as any;
const RB = (rad as any).bodies as any[], ID = iceages as any, DD = deeptime as any, OD = oceans as any, HD = human as any, FD = future as any;

export type V3 = [number, number, number];
export type Prim =
  | { k: 'box'; p: V3; s: V3; c: string; o?: number }
  | { k: 'ball'; p: V3; r: number; c: string; o?: number }
  | { k: 'line'; pts: V3[]; c: string; dash?: boolean; w?: number }
  | { k: 'text'; p: V3; t: string; c?: string; h?: number };
export type Control =
  | { kind: 'range'; key: string; label: string; min: number; max: number; step: number; value: number; unit: string }
  | { kind: 'choice'; key: string; label: string; options: [string, string][]; value: string; clear?: string };
export interface S9Scene {
  /** route slug, or route-tab */
  id: string;
  title: string;
  /** kind of content, shown as a badge: model calculation / observations drawn in 3D / schematic / projection */
  kind: string;
  /** what one drawing unit stands for, and what is not to scale */
  scale: string;
  prims: Prim[];
  readout: [string, string][];
  control: Control;
  description: string;
  camera?: V3;
}
export type Builder = (q: URLSearchParams) => S9Scene;

/**
 * The box around everything a scene draws (labels as flat cards about 0.55 h wide per character), its centre and the
 * radius of the sphere through its corners. The 3D view centres this and moves the camera back until it fits.
 */
/**
 * Phase 33: the camera distance (along unit direction `dir`, looking at the origin) at which every corner of the
 * centred bounds box is inside the view, for vertical field of view `vFov` (radians) and width/height `aspect`.
 * Exact for the box; label cards always face the camera, so their box is a fair stand-in.
 */
export function fitDistance(min: V3, max: V3, dir: V3, vFov: number, aspect: number, margin = 1.06): number {
  const n = Math.hypot(...dir) || 1, f: V3 = [dir[0] / n, dir[1] / n, dir[2] / n];
  let up: V3 = [0, 1, 0];
  const rx = up[1] * f[2] - up[2] * f[1], ry = up[2] * f[0] - up[0] * f[2], rz = up[0] * f[1] - up[1] * f[0];
  const rn = Math.hypot(rx, ry, rz) || 1, right: V3 = [rx / rn, ry / rn, rz / rn];
  up = [f[1] * right[2] - f[2] * right[1], f[2] * right[0] - f[0] * right[2], f[0] * right[1] - f[1] * right[0]];
  const tv = Math.tan(vFov / 2), th = tv * aspect;
  const c: V3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  let d = 0;
  for (const X of [min[0], max[0]]) for (const Y of [min[1], max[1]]) for (const Z of [min[2], max[2]]) {
    const p: V3 = [X - c[0], Y - c[1], Z - c[2]];
    const x = p[0] * right[0] + p[1] * right[1] + p[2] * right[2], y = p[0] * up[0] + p[1] * up[1] + p[2] * up[2], z = p[0] * f[0] + p[1] * f[1] + p[2] * f[2];
    d = Math.max(d, z + (Math.abs(x) * margin) / th, z + (Math.abs(y) * margin) / tv);
  }
  return d;
}

export function sceneBounds(prims: Prim[]): { min: V3; max: V3; center: V3; radius: number } {
  const lo: V3 = [Infinity, Infinity, Infinity], hi: V3 = [-Infinity, -Infinity, -Infinity];
  const add = (p: V3, e: V3 = [0, 0, 0]) => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i] - e[i]); hi[i] = Math.max(hi[i], p[i] + e[i]); } };
  for (const p of prims) {
    if (p.k === 'box') add(p.p, [p.s[0] / 2, p.s[1] / 2, p.s[2] / 2]);
    else if (p.k === 'ball') add(p.p, [p.r, p.r, p.r]);
    else if (p.k === 'line') p.pts.forEach((q) => add(q));
    else { const h = p.h ?? 0.45; add(p.p, [(h * 0.55 * p.t.length) / 2, h / 2, 0]); }
  }
  if (!Number.isFinite(lo[0])) return { min: [0, 0, 0], max: [0, 0, 0], center: [0, 0, 0], radius: 1 };
  const center: V3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const radius = Math.max(0.5, Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2);
  return { min: lo, max: hi, center, radius };
}

// ----------------------------------------------------------------------------------------------- helpers
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const num = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const raw = q.get(k); const v = Number(raw); return raw !== null && raw !== '' && Number.isFinite(v) ? clamp(v, a, b) : d; };
const f = (x: number, s = 3) => formatSig(x, s);
const BLUE = '#82b1ff', RED = '#ff7a90', GOLD = '#f5c76b', GREEN = '#5cf2a6', GREY = '#9aa6c8', VIOLET = '#b18cff', WHITE = '#e8eef8';
/** a bar standing on y = 0 (or hanging below it when h < 0) */
export const bar = (x: number, z: number, h: number, c: string, w = 0.8, d = 0.8, o?: number): Prim => ({ k: 'box', p: [x, h / 2, z], s: [w, Math.max(0.02, Math.abs(h)), d], c, o });
const text = (t: string, p: V3, c = GREY, h = 0.45): Prim => ({ k: 'text', p, t, c, h });
/** blue (cold) → red (warm) for a value between lo and hi */
export function ramp(v: number, lo: number, hi: number): string {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  const a = [0x5b, 0x8c, 0xff], b = [0xff, 0x6a, 0x6a];
  return `#${a.map((x, i) => Math.round(x + (b[i] - x) * t).toString(16).padStart(2, '0')).join('')}`;
}
/** deterministic points in a unit cube (for "count" balls) */
export function cubePoints(n: number, seed = 11): V3[] {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => [r(), r(), r()] as V3);
}
/** a horizontal ring in the x–z plane */
const ring = (cx: number, y: number, cz: number, r: number, n = 40): V3[] => Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), y, cz + r * Math.sin((2 * Math.PI * i) / n)] as V3);
/** a loop in the x–y plane at depth z */
const loopXY = (cx: number, cy: number, z: number, rx: number, ry: number, n = 40): V3[] => Array.from({ length: n + 1 }, (_, i) => [cx + rx * Math.cos((2 * Math.PI * i) / n), cy + ry * Math.sin((2 * Math.PI * i) / n), z] as V3);

// ----------------------------------------------------------------------------------------------- structure
/** USSA 1976 column: one unit = 10 km of height. */
export const structure: Builder = (q) => {
  const z = num(q, 'z', 0, 0, 86000), s = standardAtmosphere(z), s0 = standardAtmosphere(0);
  const bases = layerBases(), prims: Prim[] = [];
  bases.forEach((b, i) => {
    const top = (bases[i + 1]?.H ?? USSA.topH) / 10000, bot = b.H / 10000, mid = standardAtmosphere(((b.H + (bases[i + 1]?.H ?? USSA.topH)) / 2)).T;
    prims.push({ k: 'box', p: [0, (top + bot) / 2, 0], s: [4, top - bot, 4], c: ramp(mid, 185, 290), o: i === s.layer ? 0.55 : 0.18 });
    prims.push(text(LAYER_NAMES[i], [-3.6, (top + bot) / 2, 2], i === s.layer ? WHITE : GREY, 0.35));
  });
  // temperature profile drawn on the back face: x = (T − 180 K) / 30
  prims.push({ k: 'line', pts: Array.from({ length: 87 }, (_, i) => [-2 + (standardAtmosphere(i * 1000).T - 180) / 30, i / 10, -2.05] as V3), c: GOLD, w: 3 });
  prims.push({ k: 'box', p: [0, z / 10000, 0], s: [4.4, 0.04, 4.4], c: GOLD, o: 0.9 });
  const n = Math.round(80 * Math.min(1, s.rho / s0.rho));
  cubePoints(80).slice(0, n).forEach(([a, b, c]) => prims.push({ k: 'ball', p: [3.6 + a * 1.6, z / 10000 - 0.8 + b * 1.6, -0.8 + c * 1.6], r: 0.07, c: BLUE }));
  prims.push(text(`${n} of 80 = density ÷ sea level`, [4.4, z / 10000 + 1.2, 0], BLUE, 0.35));
  return {
    id: 'structure', title: 'The standard atmosphere as a column', kind: 'Model calculation (USSA 1976)', scale: 'Height: 1 unit = 10 km. Width is not to scale.',
    prims, camera: [9, 6, 12],
    readout: [['Height', `${f(z / 1000)} km`], ['Layer', LAYER_NAMES[s.layer]], ['Temperature', `${f(s.T, 4)} K`], ['Pressure', `${f(s.P / 100, 4)} hPa`], ['Density ÷ sea level', f(s.rho / s0.rho)]],
    control: { kind: 'range', key: 'z', label: 'Height of the gold plane', min: 0, max: 86000, step: 500, value: z, unit: 'm' },
    description: `A column of the 1976 standard atmosphere with its seven layers coloured by temperature; the gold plane is at ${f(z / 1000)} km in the ${LAYER_NAMES[s.layer]}, where the temperature is ${f(s.T, 4)} K.`,
  };
};

// ----------------------------------------------------------------------------------------------- air
/** Humidity: one unit = 10 hPa of vapour pressure; the lifted column: one unit = 500 m. */
export const airHumidity: Builder = (q) => {
  const T = num(q, 't', 25, -30, 45), rh = num(q, 'rh', 60, 1, 100) / 100;
  const es = satVapour(T), e = rh * es, td = dewPoint(T, rh), base = cloudBase(T, td);
  const prims: Prim[] = [
    { k: 'box', p: [-2, es / 20, 0], s: [2.4, es / 10, 2.4], c: BLUE, o: 0.15 },
    { k: 'box', p: [-2, e / 20, 0], s: [2.3, Math.max(0.02, e / 10), 2.3], c: GREEN, o: 0.6 },
    text(`saturation e_s ${f(es)} hPa`, [-2, es / 10 + 0.5, 0], BLUE), text(`vapour e ${f(e)} hPa`, [-2, Math.max(0.3, e / 20), 1.6], GREEN),
    bar(3, 0, Math.min(8, base / 500), GOLD, 0.4, 0.4, 0.6),
    { k: 'ball', p: [3, Math.min(8, base / 500) + 0.5, 0], r: 0.7, c: WHITE, o: 0.8 },
    text(`cloud base ≈ ${f(base)} m`, [3, Math.min(8, base / 500) + 1.5, 0], WHITE),
  ];
  return {
    id: 'air-humidity', title: 'Vapour in a parcel, and where it would cloud', kind: 'Model calculation (NWS formulas, FAA rule)', scale: 'Left: 1 unit = 10 hPa of vapour pressure. Right: 1 unit = 500 m of height (capped at 4 km).',
    prims, camera: [7, 5, 10],
    readout: [['Saturation vapour pressure', `${f(es, 4)} hPa`], ['Vapour pressure', `${f(e, 4)} hPa`], ['Dew point', `${f(td)} °C`], ['Cloud base if lifted', `${f(base)} m`]],
    control: { kind: 'range', key: 'rh', label: 'Relative humidity', min: 1, max: 100, step: 1, value: Math.round(rh * 100), unit: '%' },
    description: `At ${f(T)} °C and ${Math.round(rh * 100)} % the green vapour box fills ${Math.round(rh * 100)} % of the blue saturation box; lifted, the parcel would reach its dew point ${f(td)} °C at about ${f(base)} m.`,
  };
};

const DALR = 9.8;
export function stabilityClass(env: number, malr: number) {
  return env > DALR ? 'Absolutely unstable' : env < malr ? 'Absolutely stable' : env === DALR || env === malr ? 'Neutral' : 'Conditionally unstable';
}
/** Stability: height 0–12 km at 0.6 units per km; temperature across, 1 unit = 8 °C. */
export const airStability: Builder = (q) => {
  const T0 = num(q, 't', 25, -10, 40), Td0 = Math.min(T0, num(q, 'td', 15, -20, 35)), env = num(q, 'env', 6.5, 0, 12), malr = num(q, 'malr', 6.0, 3.6, 9.2);
  const lcl = cloudBase(T0, Td0) / 1000;
  const parcel = (zk: number) => (zk <= lcl ? T0 - DALR * zk : T0 - DALR * lcl - malr * (zk - lcl));
  const X = (t: number) => (t - T0) / 8 + 5, Y = (zk: number) => zk * 0.6;
  const pts = Array.from({ length: 61 }, (_, i) => i * 0.2);
  const free = pts.find((z) => z > lcl && parcel(z) > T0 - env * z);
  const prims: Prim[] = [
    { k: 'line', pts: pts.map((z) => [X(T0 - env * z), Y(z), 0] as V3), c: GREY, w: 3 },
    { k: 'line', pts: pts.map((z) => [X(parcel(z)), Y(z), 0] as V3), c: BLUE, w: 3 },
    { k: 'box', p: [0, Y(lcl), 0], s: [12, 0.03, 4], c: GOLD, o: 0.35 }, text(`cloud base ${f(lcl)} km`, [-5, Y(lcl) + 0.3, 0], GOLD),
  ];
  for (let z = 0.6; z <= 12; z += 0.6) { const warm = parcel(z) > T0 - env * z; prims.push({ k: 'ball', p: [X(parcel(z)), Y(z), 0], r: 0.14, c: warm ? RED : BLUE }); }
  if (free !== undefined) prims.push({ k: 'box', p: [X(parcel(free)) - 0.2, (Y(free) + Y(12)) / 2, 0], s: [1.6, Y(12) - Y(free), 1.6], c: WHITE, o: 0.18 });
  prims.push(text('grey: surroundings · blue: lifted parcel · red dots: parcel warmer', [0, Y(12) + 0.6, 0]));
  return {
    id: 'air-stability', title: 'A lifted parcel against its surroundings', kind: 'Model calculation (straight-line lapse rates)', scale: 'Height: 0.6 unit per km. Across: 1 unit = 8 °C.',
    prims, camera: [0, 4, 14],
    readout: [['Class (NWS definitions)', stabilityClass(env, malr)], ['Cloud base', `${f(lcl)} km`], ['Parcel warmer than its surroundings above', free !== undefined ? `${f(free, 2)} km` : 'never, below 12 km']],
    control: { kind: 'range', key: 'env', label: 'Environment lapse rate', min: 0, max: 12, step: 0.1, value: env, unit: '°C/km' },
    description: `Environment lapse rate ${env} °C/km against a parcel cooling at 9.8 °C/km to its cloud base at ${f(lcl)} km and ${malr} °C/km above: ${stabilityClass(env, malr).toLowerCase()}.`,
  };
};

// ----------------------------------------------------------------------------------------------- radiation
/** Budget: a planet in sunlight; beam thickness ∝ flux, 1 unit = 100 W/m². */
export const radBudget: Builder = (q) => {
  const S = AD.fact.tsi as number, a = num(q, 'albedo', AD.fact.albedo, 0.05, 0.9);
  const inc = S / 4, refl = inc * a, abs = inc - refl, Te = effectiveTemp(S, a);
  const prims: Prim[] = [
    { k: 'ball', p: [0, 3, 0], r: 2, c: ramp(Te, 180, 320) },
    { k: 'box', p: [-5, 3.6, 0], s: [5, inc / 100, 0.6], c: GOLD, o: 0.75 }, text(`sunlight, averaged ${f(inc, 4)} W/m²`, [-5, 3.6 + inc / 200 + 0.4, 0], GOLD),
    { k: 'box', p: [-5, 1.2, 0.8], s: [5, Math.max(0.02, refl / 100), 0.6], c: WHITE, o: 0.6 }, text(`reflected ${f(refl)} W/m²`, [-5, 0.6, 0.8], WHITE),
  ];
  const nArrows = Math.max(1, Math.round(abs / 20));
  for (let i = 0; i < nArrows; i++) { const th = (2 * Math.PI * i) / nArrows; prims.push({ k: 'line', pts: [[2.1 * Math.cos(th), 3 + 2.1 * Math.sin(th), 0], [3.6 * Math.cos(th), 3 + 3.6 * Math.sin(th), 0]], c: RED, w: 2 }); }
  prims.push(text(`infrared out = absorbed ${f(abs)} W/m² (one red ray per 20 W/m²)`, [3, 7, 0], RED));
  return {
    id: 'radiation-budget', title: 'Sunlight in, reflected and re-radiated', kind: 'Model calculation (Stefan–Boltzmann balance)', scale: 'Beam thickness: 1 unit = 100 W/m². Planet colour: blue cold to red warm (180–320 K).',
    prims, camera: [0, 4, 14],
    readout: [['Sunlight averaged S/4', `${f(inc, 4)} W/m²`], ['Reflected S·α/4', `${f(refl, 4)} W/m²`], ['Absorbed = emitted', `${f(abs, 4)} W/m²`], ['Effective temperature', `${f(Te, 4)} K`]],
    control: { kind: 'range', key: 'albedo', label: 'Albedo', min: 0.05, max: 0.9, step: 0.005, value: a, unit: '' },
    description: `With albedo ${f(a)} the planet reflects ${f(refl)} of ${f(inc, 4)} W/m² and must radiate ${f(abs)} W/m², which a black body does at ${f(Te, 4)} K.`,
  };
};

const BAND_GASES: [string, string][] = [['all', 'All'], ['h2o', 'H₂O'], ['o3', 'O₃'], ['co2', 'CO₂']];
/** share of a 288 K black body's emission between 3 and 60 µm that falls inside the given intervals (our numerical sum) */
export function bandShare(intervals: [number, number][], T = 288): number {
  let all = 0, inside = 0;
  for (let um = 3; um < 60; um += 0.01) {
    const v = planckLambda((um + 0.005) * 1e-6, T); all += v;
    if (intervals.some(([a, b]) => um + 0.005 >= a && um + 0.005 <= b)) inside += v;
  }
  return inside / all;
}
/** Bands: wavelength across (log, 3–60 µm), one lane per gas. */
export const radBands: Builder = (q) => {
  const gasKey = BAND_GASES.find(([k]) => k === q.get('gas'))?.[0] ?? 'all', gas = BAND_GASES.find(([k]) => k === gasKey)![1];
  const all = gasKey === 'all';
  const rows = AD.bands.rows as [number, number, string, string][];
  const X = (um: number) => -7 + ((Math.log(um) - Math.log(3)) / (Math.log(60) - Math.log(3))) * 14;
  const lane: Record<string, number> = { 'H₂O': -2, 'O₃': 0, 'CO₂': 2, 'H₂O continuum': 4 };
  const col: Record<string, string> = { 'H₂O': '#7df9ff', 'O₃': VIOLET, 'CO₂': RED, 'H₂O continuum': '#55607a' };
  const on = (g: string) => all ? g !== 'H₂O continuum' : g === gas;
  const prims: Prim[] = rows.map((r) => ({ k: 'box', p: [(X(r[0]) + X(Math.min(60, r[1]))) / 2, 1, lane[r[2]]], s: [Math.max(0.08, X(Math.min(60, r[1])) - X(r[0])), 2, 1.4], c: col[r[2]], o: on(r[2]) ? 0.7 : 0.12 } as Prim));
  Object.entries(lane).forEach(([g, z]) => prims.push(text(g === 'H₂O continuum' ? 'window (continuum)' : g, [-8.4, 0.4, z], col[g], 0.4)));
  const curve = Array.from({ length: 120 }, (_, i) => { const um = 3 * Math.exp((i / 119) * Math.log(20)); return [X(um), planckLambda(um * 1e-6, 288)] as [number, number]; });
  const max = Math.max(...curve.map((c) => c[1]));
  prims.push({ k: 'line', pts: curve.map(([x, v]) => [x, (v / max) * 5, -3.5] as V3), c: GOLD, w: 3 }, text('288 K glow (Planck)', [4, 5, -3.5], GOLD));
  [3, 5, 10, 20, 60].forEach((um) => prims.push(text(`${um} µm`, [X(um), -0.4, 5], GREY, 0.35)));
  const iv = rows.filter((r) => on(r[2])).map((r) => [r[0], Math.min(60, r[1])] as [number, number]);
  const share = bandShare(iv);
  return {
    id: 'radiation-bands', title: 'Which bands each gas absorbs', kind: 'Band intervals (NASA TN D-1850) + Planck curve computed', scale: 'Across: wavelength on a log scale, 3–60 µm. Lanes: one per gas. Heights are not absorption strength.',
    prims, camera: [3, 7, 13],
    readout: [['Gas shown', all ? 'all major bands' : gas], ['Bands', iv.map(([a, b]) => `${a}–${b} µm`).join(', ') || '—'], ['Share of the 288 K glow (3–60 µm) in these bands', `${f(share * 100, 2)} % (our sum)`]],
    control: { kind: 'choice', key: 'gas', label: 'Gas', options: BAND_GASES, value: gasKey, clear: 'all' },
    description: `Absorption bands drawn in lanes by gas along a log wavelength axis, under a 288 K Planck curve; ${all ? 'all major bands' : gas} highlighted, covering ${f(share * 100, 2)} % of that glow between 3 and 60 µm.`,
  };
};

/** Forcing: one unit = 1 W/m². */
export const radForcing: Builder = (q) => {
  const C = num(q, 'co2', 425.62, 180, 1000), A = AD.forcing.aggi;
  const ar6 = co2ForcingAR6(C, A.n2oppb, A.c0), simple = co2ForcingSimple(C, 280);
  const gases: [string, number][] = [['CO₂', A.co2], ['CH₄', A.ch4], ['N₂O', A.n2o], ['CFCs', A.cfc], ['HCFCs', A.hcfc], ['HFCs', A.hfc]];
  const prims: Prim[] = gases.map(([, v], i) => bar(-5 + i * 1.3, -2, v, BLUE, 0.9, 0.9, 0.7));
  gases.forEach(([g, v], i) => prims.push(text(`${g} ${v}`, [-5 + i * 1.3, v + 0.4, -2], GREY, 0.32)));
  prims.push(text('NOAA AGGI 2025, by gas (W/m²)', [-2, -0.6, -2]));
  prims.push(bar(4, 2, ar6, ar6 >= 0 ? RED : BLUE, 1.4, 1.4, 0.75), text(`CO₂ at ${f(C, 4)} ppm: ${f(ar6)} W/m²`, [4, Math.max(0, ar6) + 0.6, 2], RED));
  return {
    id: 'radiation-forcing', title: 'CO₂ forcing next to 2025’s gases', kind: 'Model calculation (AR6 expression) beside observed 2025 values', scale: 'Height: 1 unit = 1 W/m².',
    prims, camera: [3, 5, 12],
    readout: [['CO₂', `${f(C, 5)} ppm`], ['AR6 expression vs 278.3 ppm', `${f(ar6)} W/m²`], ['5.35 ln(C/280)', `${f(simple)} W/m²`], ['Doublings of 278.3 ppm', f(Math.log2(C / A.c0))]],
    control: { kind: 'range', key: 'co2', label: 'CO₂ concentration', min: 180, max: 1000, step: 0.5, value: C, unit: 'ppm' },
    description: `NOAA's 2025 forcing by gas as bars; beside them a CO₂ column for ${f(C, 4)} ppm, ${f(ar6)} W/m² by the AR6 expression.`,
  };
};

/** Ozone: a 50 km column (1 unit = 5 km) and the same ozone squeezed to the surface (1 unit = 1 mm). */
export const radOzone: Builder = (q) => {
  const du = num(q, 'du', 300, 100, 500), mm = duToMm(du), hole = du < 220;
  const prims: Prim[] = [
    { k: 'box', p: [-2, 5, 0], s: [3, 10, 3], c: BLUE, o: 0.06 },
    { k: 'box', p: [-2, 5, 0], s: [3, 1.2, 3], c: hole ? RED : VIOLET, o: 0.2 + 0.5 * (du / 500) },
    text('ozone layer (25 km, the app’s marker)', [-2, 6.1, 0], VIOLET, 0.35),
    bar(3, 0, mm, hole ? RED : VIOLET, 3, 3, 0.8), text(`squeezed to the surface: ${f(mm)} mm`, [3, mm + 0.5, 0], hole ? RED : VIOLET),
  ];
  return {
    id: 'radiation-ozone', title: 'A column of ozone, spread out and squeezed', kind: 'Unit conversion (WMO/NOAA definitions)', scale: 'Left: 1 unit = 5 km of height. Right: 1 unit = 1 mm of pure ozone at the surface.',
    prims, camera: [6, 6, 12],
    readout: [['Total column', `${du} DU`], ['Pure ozone at the surface', `${f(mm)} mm`], ['Molecules over each cm²', f(duToMolecules(du), 4)], ['Below the 220 DU ozone-hole contour', hole ? 'yes' : 'no']],
    control: { kind: 'range', key: 'du', label: 'Total ozone column', min: 100, max: 500, step: 1, value: du, unit: 'DU' },
    description: `${du} Dobson units: spread through the stratosphere as a faint layer, or ${f(mm)} mm thick if brought to the surface.${hole ? ' Below 220 DU, inside the ozone-hole contour.' : ''}`,
  };
};

// ----------------------------------------------------------------------------------------------- motion
/** Coriolis turntable: 1 unit = 1/3 of the table's radius scale (the 2D drawing's unit). */
export const motCoriolis: Builder = (q) => {
  const spin = num(q, 'spin', 0.6, -1.5, 1.5), lat = num(q, 'lat', 45, -90, 90);
  const path = turntablePath(1, spin, 1.6, 120), K = 3;
  const end = path[path.length - 1], turn = (Math.atan2(end[1], end[0]) * 180) / Math.PI;
  const prims: Prim[] = [
    { k: 'box', p: [0, -0.1, 0], s: [10, 0.2, 10], c: '#1b2540', o: 0.9 },
    { k: 'line', pts: ring(0, 0.02, 0, 1.65 * K, 60), c: GREY },
    { k: 'line', pts: [[0, 0.05, 0], [1.6 * K, 0.05, 0]], c: GREY, dash: true, w: 2 },
    { k: 'line', pts: path.map(([x, y]) => [x * K, 0.08, -y * K] as V3), c: BLUE, w: 3 },
    { k: 'ball', p: [end[0] * K, 0.3, -end[1] * K], r: 0.3, c: GOLD },
    text(spin > 0 ? 'table turns anticlockwise ↺' : spin < 0 ? 'table turns clockwise ↻' : 'table still', [0, 1.2, -5.5], WHITE),
    text('dashed: seen from the room · blue: seen riding the table', [0, 1.2, 5.8]),
  ];
  return {
    id: 'motion-coriolis', title: 'A puck on a turning table', kind: 'Exact kinematics (rotating frame)', scale: 'The table seen in perspective; the puck slides 1.6 radius units in 1.6 s.',
    prims, camera: [0, 9, 9],
    readout: [['Table spin', `${spin} rad/s`], ['Track bent by (seen on the table)', `${f(Math.abs(turn), 3)}° ${turn < 0 ? 'clockwise' : turn > 0 ? 'anticlockwise' : ''}`], ['2ω sin φ at the page’s latitude', `${f(coriolisParam(lat), 3)} s⁻¹`]],
    control: { kind: 'range', key: 'spin', label: 'Turntable spin', min: -1.5, max: 1.5, step: 0.05, value: spin, unit: 'rad/s' },
    description: `A puck slides straight out from the centre; riding a table turning at ${spin} rad/s, its track bends by ${f(Math.abs(turn), 3)}°.`,
  };
};

/** Convection: a layer between two plates; schematic rolls when Rayleigh's threshold is passed. */
export const motConvection: Builder = (q) => {
  const zeta = num(q, 'zeta', 1, 0.2, 5), dT = num(q, 'dT', 12, 0, 40), T = 283;
  const need = rayleighThreshold(zeta), have = dT / T, unstable = have > need;
  const prims: Prim[] = [{ k: 'box', p: [0, -0.15, 0], s: [12, 0.3, 4], c: RED, o: 0.6 }, { k: 'box', p: [0, 3.15, 0], s: [12, 0.3, 4], c: BLUE, o: 0.6 }, text('hot plate', [-5, -0.6, 2.2], RED), text('cold plate', [-5, 3.7, 2.2], BLUE)];
  if (unstable) for (let i = 0; i < 6; i++) for (const z of [-1.4, 0, 1.4]) prims.push({ k: 'line', pts: loopXY(-5 + i * 2, 1.5, z, 0.9, 1.3), c: i % 2 ? GOLD : BLUE, w: 2, dash: i % 2 === 1 });
  else for (const y of [0.75, 1.5, 2.25]) prims.push({ k: 'line', pts: [[-6, y, 0], [6, y, 0]], c: GREY, dash: true });
  prims.push(text(unstable ? 'schematic rolls (alternate rolls turn opposite ways)' : 'no rolls: heat only conducts', [0, 4.2, 0], unstable ? GOLD : GREY));
  return {
    id: 'motion-convection', title: 'A heated layer, with or without rolls', kind: 'Rayleigh (1916) criterion; rolls schematic', scale: 'Not to scale: the layer is centimetres deep.',
    prims, camera: [3, 4, 11],
    readout: [['Rayleigh threshold Δρ/ρ', f(need)], ['This layer ΔT/T', f(have)], ['Convection', unstable ? 'yes: overturning rolls' : 'no: heat only conducts']],
    control: { kind: 'range', key: 'dT', label: 'Hotter below by', min: 0, max: 40, step: 0.5, value: dT, unit: '°C' },
    description: `A ${zeta} cm layer ${dT} °C hotter below: ΔT/T ${f(have)} against the threshold ${f(need)}, so ${unstable ? 'it overturns in rolls' : 'heat only conducts'}.`,
  };
};

const GENERA = MD.clouds.genera as { g: string; lvl: string; base: [number, number] }[];
const LVL_COL: Record<string, string> = { high: '#d6e4ff', middle: BLUE, low: GREY, vertical: GOLD };
/** Clouds: base-height ranges; 1 unit = 4,500 ft. */
export const motClouds: Builder = (q) => {
  const sel = GENERA.find((x) => x.g === q.get('cloud')) ?? GENERA[8];
  const Y = (ft: number) => ft / 4500;
  const prims: Prim[] = GENERA.map((x, i) => ({ k: 'box', p: [-6.75 + i * 1.5, (Y(x.base[0]) + Y(x.base[1])) / 2, x === sel ? 0 : -0.5], s: [1.1, Math.max(0.1, Y(x.base[1]) - Y(x.base[0])), x === sel ? 1.6 : 0.8], c: LVL_COL[x.lvl], o: x === sel ? 0.85 : 0.3 } as Prim));
  prims.push(text(sel.g, [-6.75 + GENERA.indexOf(sel) * 1.5, Y(sel.base[1]) + 0.5, 0], WHITE, 0.5));
  [0, 10000, 20000, 30000].forEach((ft) => prims.push(text(`${ft.toLocaleString('en-US')} ft`, [-8.6, Y(ft), 0], GREY, 0.32)));
  return {
    id: 'motion-clouds', title: 'Ten cloud genera at their base heights', kind: 'NWS typical base heights (approximate)', scale: 'Height: 1 unit = 4,500 ft. Boxes show base ranges, not cloud thickness.',
    prims, camera: [0, 5, 13],
    readout: [['Genus', sel.g], ['Level', sel.lvl], ['Base', `${sel.base[0].toLocaleString('en-US')}–${sel.base[1].toLocaleString('en-US')} ft (${f(sel.base[0] * 0.3048)}–${f(sel.base[1] * 0.3048)} m)`]],
    control: { kind: 'choice', key: 'cloud', label: 'Cloud genus', options: GENERA.map((x) => [x.g, x.g]), value: sel.g },
    description: `Ten cloud genera as boxes spanning their typical base heights; ${sel.g} is picked, base ${sel.base[0].toLocaleString('en-US')} to ${sel.base[1].toLocaleString('en-US')} ft.`,
  };
};

/** Rain: drops released together at cloud base, shown 60 s later; 1 unit = 750 m. */
export const motRain: Builder = (q) => {
  const h = num(q, 'h', 1500, 100, 6000), rows = (MD.rain.usgs.rows as [string, number, number, number, number][]).slice(2);
  const Y = (m: number) => m / 750;
  const prims: Prim[] = [{ k: 'box', p: [0, Y(h), 0], s: [12, 0.06, 3], c: WHITE, o: 0.5 }, text(`cloud base ${h} m`, [-6.5, Y(h) + 0.4, 0], WHITE), { k: 'box', p: [0, -0.05, 0], s: [12, 0.1, 3], c: '#35502f', o: 0.9 }];
  rows.forEach((r, i) => {
    const x = -5 + i * 1.7, y = Math.max(0, h - r[3] * 60);
    prims.push({ k: 'line', pts: [[x, Y(h), 0], [x, Y(y), 0]], c: BLUE, dash: true }, { k: 'ball', p: [x, Y(y) + 0.15, 0], r: 0.06 + r[2] * 0.08, c: BLUE }, text(r[0], [x, -0.5, 1.2], GREY, 0.3));
  });
  return {
    id: 'motion-rain', title: 'Drops of each size, one minute after leaving the cloud', kind: 'Our arithmetic on Lull (1959) fall speeds via USGS', scale: 'Height: 1 unit = 750 m. Drop size exaggerated. Still air, no evaporation.',
    prims, camera: [0, 4, 13],
    readout: [['Cloud base', `${h} m`], ...rows.map((r) => [`${r[0]} (${r[3]} m/s)`, `${f(fallTime(h, r[3]) / 60)} min to the ground`] as [string, string])],
    control: { kind: 'range', key: 'h', label: 'Cloud base height', min: 100, max: 6000, step: 50, value: h, unit: 'm' },
    description: `Six drop sizes released at ${h} m, drawn where they are after 60 s of falling at their terminal speeds.`,
  };
};

const RES = MD.water.usgs.rows as [string, number, number][];
/** Water: each reservoir as a cube of its own volume (side = cube root); 1 unit = 200 km. */
export const motWater: Builder = (q) => {
  const i = Math.round(num(q, 'res', 6, 0, RES.length - 1)), sel = RES[i];
  const side = (v: number) => Math.cbrt(v) / 200;
  let x = -6; const prims: Prim[] = [];
  RES.forEach((r, k) => { const s = Math.max(0.03, side(r[1])); prims.push({ k: 'box', p: [x + s / 2, s / 2, 0], s: [s, s, s], c: k === i ? GOLD : BLUE, o: k === i ? 0.9 : 0.45 }); x += s + 0.35; });
  prims.push(text(`${sel[0]}: a cube ${f(Math.cbrt(sel[1]))} km on a side`, [0, 6.5, 0], GOLD));
  const total = RES.reduce((a, r) => a + r[1], 0), atm = RES.find((r) => /Atmosphere/.test(r[0]))![1];
  return {
    id: 'motion-water', title: 'Earth’s water as cubes', kind: 'USGS estimate (after Shiklomanov 1993), drawn as volumes', scale: 'Each cube holds its reservoir’s volume: 1 unit = 200 km of cube side.',
    prims, camera: [2, 5, 12],
    readout: [['Reservoir', sel[0]], ['Volume', `${sel[1].toLocaleString('en-US')} km³`], ['Share of all water (USGS)', `${sel[2]} %`], ['Cube side (our cube root)', `${f(Math.cbrt(sel[1]))} km`], ['Times the water in the air', f(sel[1] / atm)], ['Sum of the listed volumes', `${total.toLocaleString('en-US')} km³`]],
    control: { kind: 'choice', key: 'res', label: 'Reservoir', options: RES.map((r, k) => [String(k), r[0]]), value: String(i), clear: '6' },
    description: `Ten water reservoirs as cubes of their own volume; ${sel[0]} picked, ${sel[1].toLocaleString('en-US')} km³, a cube ${f(Math.cbrt(sel[1]))} km on a side.`,
  };
};

/** Circulation: the three-cell picture for one hemisphere; latitude across (1 unit = 10°), heights not to scale. */
export const motCirculation: Builder = (q) => {
  const south = q.get('hemi') === 'south', sgn = south ? -1 : 1;
  const X = (lat: number) => sgn * lat / 10 - sgn * 4.5;
  const cells: [string, number, number, boolean][] = [['Hadley', 0, 30, true], ['Ferrel', 30, 60, false], ['Polar', 60, 90, true]];
  const prims: Prim[] = [{ k: 'box', p: [0, -0.1, 0], s: [9.4, 0.2, 5], c: '#35502f', o: 0.8 }];
  cells.forEach(([n, a, b, direct]) => {
    const cx = X((a + b) / 2);
    prims.push({ k: 'line', pts: loopXY(cx, 1.6, 0, 1.35, 1.4), c: direct ? RED : BLUE, w: 3 }, text(n, [cx, 3.4, 0], direct ? RED : BLUE));
  });
  [['trade winds', 15], ['westerlies', 45], ['polar easterlies', 75]].forEach(([l, lat]) => prims.push({ k: 'line', pts: [[X(lat as number), 0.1, -2], [X(lat as number), 0.1, 2]], c: GREY, w: 2 }, text(l as string, [X(lat as number), 0.5, 2.4], GREY, 0.35)));
  // a low and a high, with their turning sense as ring arrows
  for (const [t, z, cw] of [['L', -1.4, south], ['H', 1.4, !south]] as [string, number, boolean][]) {
    const pts = ring(X(45), 0.3, z, 0.6, 24); prims.push({ k: 'line', pts, c: t === 'L' ? RED : BLUE, w: 2 }, text(`${t} ${cw ? '↻' : '↺'}`, [X(45), 0.9, z], t === 'L' ? RED : BLUE, 0.4));
  }
  [0, 30, 60, 90].forEach((l) => prims.push(text(`${south ? '-' : ''}${l}°`, [X(l), -0.5, -2.6], GREY, 0.32)));
  return {
    id: 'motion-circulation', title: 'Three cells in one hemisphere', kind: 'Schematic (NWS three-cell picture)', scale: 'Latitude across, 1 unit = 10°. Heights and widths not to scale.',
    prims, camera: [0, 5, 11],
    readout: [['Hemisphere', south ? 'Southern' : 'Northern'], ['Lows turn', south ? 'clockwise' : 'anticlockwise'], ['Highs turn', south ? 'anticlockwise' : 'clockwise'], ['Cells', 'Hadley 0–30°, Ferrel 30–60°, Polar 60–90°']],
    control: { kind: 'choice', key: 'hemi', label: 'Hemisphere', options: [['north', 'Northern'], ['south', 'Southern']], value: south ? 'south' : 'north', clear: 'north' },
    description: `The three circulation cells of the ${south ? 'Southern' : 'Northern'} Hemisphere as loops over the surface, with a low turning ${south ? 'clockwise' : 'anticlockwise'} and a high the other way.`,
  };
};

// ----------------------------------------------------------------------------------------------- climates
const ST = CD.stations as any[];
/** Climates: 16 stations placed by longitude and latitude; bar height = annual mean temperature (1 unit = 5 °C). */
export const climatesScene: Builder = (q) => {
  const dT = num(q, 'dT', 0, -10, 10), pp = num(q, 'pp', 100, 10, 300);
  const aId = q.get('a') ?? 'USW00094240', bId = q.get('b') ?? 'USW00024243';
  const cls = (s: any, shift: boolean) => koppen(s.tavgF.map((t: number) => fToC(t) + (shift ? dT : 0)), s.prcpIn.map((p: number) => inToMm(p) * (shift ? pp / 100 : 1))).code;
  const CC: Record<string, string> = { A: GREEN, B: GOLD, C: BLUE, D: VIOLET, E: '#d6e4ff' };
  const prims: Prim[] = [{ k: 'box', p: [0, -0.05, 0], s: [16, 0.1, 9], c: '#1b2540', o: 0.9 }];
  ST.forEach((s) => {
    const x = (s.lon + 120) / 6, z = -(s.lat - 40) / 4, t = s.tavgF.map(fToC).reduce((a: number, b: number) => a + b, 0) / 12 + dT;
    const on = s.id === aId || s.id === bId, c = cls(s, true);
    prims.push(bar(x, z, t / 5, CC[c[0]] ?? GREY, on ? 0.6 : 0.35, on ? 0.6 : 0.35, on ? 0.9 : 0.5));
    if (on) prims.push(text(`${s.name.split(',')[0]} · ${c}`, [x, Math.max(0, t / 5) + 0.6, z], WHITE, 0.35));
  });
  const A = ST.find((s) => s.id === aId) ?? ST[0], B = ST.find((s) => s.id === bId) ?? ST[1];
  return {
    id: 'climates', title: 'Sixteen stations, their temperature and class', kind: 'NOAA 1991–2020 normals; Köppen–Geiger classes computed', scale: 'Placed by longitude and latitude (not a map projection). Height: 1 unit = 5 °C of annual mean; colour: Köppen main group.',
    prims, camera: [0, 9, 13],
    readout: [['Shift', `${dT >= 0 ? '+' : ''}${dT} °C, rain × ${pp} %`], [`A: ${A.name}`, `${cls(A, false)} → ${cls(A, true)}`], [`B: ${B.name}`, `${cls(B, false)} → ${cls(B, true)}`]],
    control: { kind: 'range', key: 'dT', label: 'Warmer by', min: -10, max: 10, step: 0.5, value: dT, unit: '°C' },
    description: `Sixteen U.S. stations as columns of annual mean temperature shifted by ${dT} °C, coloured by their Köppen group; station A is ${cls(A, true)} and B ${cls(B, true)} after the shift.`,
  };
};

// ----------------------------------------------------------------------------------------------- records
const YRS = RD.years as number[], AN0 = RD.anomaly as number[];
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
/** Records: one bar per year, decades in rows (z), years of the decade across (x); 1 unit = 0.5 °C. */
export const recordsScene: Builder = (q) => {
  const base = q.get('base') === '1991' ? 1991 : 1901, off = base === 1991 ? mean(AN0.filter((_, i) => YRS[i] >= 1991 && YRS[i] <= 2020)) : 0;
  const A = AN0.map((x) => x - off), year = Math.round(num(q, 'year', 2024, 1850, 2025)), yi = YRS.indexOf(year);
  const prims: Prim[] = YRS.map((y, i) => bar(-4.5 + (y % 10), -8.5 + (Math.floor(y / 10) - 185), A[i] * 2, A[i] >= 0 ? RED : BLUE, 0.8, 0.8, y === year ? 1 : 0.55));
  prims.push({ k: 'ball', p: [-4.5 + (year % 10), Math.max(0, A[yi] * 2) + 0.4, -8.5 + (Math.floor(year / 10) - 185)], r: 0.3, c: GOLD });
  [1850, 1900, 1950, 2000, 2020].forEach((d) => prims.push(text(`${d}s`, [-6.2, 0.2, -8.5 + (d / 10 - 185)], GREY, 0.35)));
  const rank = [...A].sort((a, b) => b - a).indexOf(A[yi]) + 1;
  return {
    id: 'records', title: '176 years as a wall of bars', kind: 'Observation-based analysis (NOAAGlobalTemp)', scale: 'One bar per year; each row is a decade. Height: 1 unit = 0.5 °C from the reference mean.',
    prims, camera: [10, 8, 10],
    readout: [['Year', String(year)], [`Departure from ${base === 1991 ? '1991–2020' : '1901–2000'}`, `${A[yi] >= 0 ? '+' : ''}${f(A[yi])} °C`], ['Rank, warmest first', `${rank} of ${YRS.length}`]],
    control: { kind: 'range', key: 'year', label: 'Year', min: 1850, max: 2025, step: 1, value: year, unit: '' },
    description: `Annual global temperature departures as bars, a decade per row; ${year} is marked at ${A[yi] >= 0 ? '+' : ''}${f(A[yi])} °C, rank ${rank} of ${YRS.length}.`,
  };
};

// ----------------------------------------------------------------------------------------------- planets
const WORLDS = PD.worlds as any[];
const WITH_H = WORLDS.filter((w) => w.H);
/** an isothermal column: slabs every 5 km up to 60 km, opacity ∝ pressure ÷ reference pressure; 1 unit = 10 km */
function column(w: any, x: number, z: number, sel: boolean): Prim[] {
  const out: Prim[] = [];
  for (let km = 0; km < 60; km += 5) out.push({ k: 'box', p: [x, (km + 2.5) / 10, z], s: [1.4, 0.48, 1.4], c: sel ? GOLD : BLUE, o: 0.08 + 0.8 * (pressureAt(1, km + 2.5, w.H)) });
  out.push(text(w.name, [x, 6.4, z], sel ? GOLD : GREY, 0.4));
  return out;
}
export const planetsLibrary: Builder = (q) => {
  const w = WORLDS.find((x) => x.id === q.get('world')) ?? WORLDS[1], g = PH[w.id]?.gravityMs2;
  const shown = w.H ? w : WITH_H.find((x) => x.id === 'earth');
  const earth = WORLDS.find((x) => x.id === 'earth');
  const Hc = w.mmw && g ? scaleHeightKm(w.tK, w.mmw, g) : null;
  const prims: Prim[] = [...column(shown, -1.5, 0, true), ...(shown.id === 'earth' ? [] : column(earth, 1.5, 0, false))];
  return {
    id: 'planets-library', title: 'How fast the air thins on this world', kind: 'Fact-sheet scale height; isothermal fall-off computed', scale: 'Height: 1 unit = 10 km above the reference level. Opacity ∝ pressure ÷ reference pressure (e^(−z/H), our step).',
    prims, camera: [0, 4, 10],
    readout: [['World', w.name], ['Scale height (printed)', w.H ? `${w.H} km` : 'not printed'], ['Scale height R*T/(M g) (our check)', Hc ? `${f(Hc)} km` : '—'], ['Pressure 20 km up ÷ reference', w.H ? f(pressureAt(1, 20, w.H)) : '—']],
    control: { kind: 'choice', key: 'world', label: 'World', options: WORLDS.map((x) => [x.id, x.name]), value: w.id },
    description: `${w.name}${w.H ? `: pressure falls by e every ${w.H} km` : ' has no printed scale height, so Earth is drawn alone'}; slabs every 5 km fade as the pressure falls${shown.id === 'earth' ? '' : ', Earth beside it'}.`,
  };
};
const CMP_SETS: [string, string][] = [['venus,earth,mars', 'Venus · Earth · Mars'], ['earth,mars,titan', 'Earth · Mars · Titan'], ['earth,jupiter,saturn', 'Earth · Jupiter · Saturn'], ['uranus,neptune,pluto', 'Uranus · Neptune · Pluto']];
export const planetsCompare: Builder = (q) => {
  const raw = q.get('cmp') ?? 'venus,earth,mars';
  const sel = raw.split(',').filter((id) => WORLDS.some((w) => w.id === id)).slice(0, 3), ws = sel.map((id) => WORLDS.find((w) => w.id === id)!);
  const prims: Prim[] = ws.flatMap((w, i) => (w.H ? column(w, -3 + i * 3, 0, false) : [text(`${w.name}: no scale height printed`, [-3 + i * 3, 1, 0], GREY, 0.35)]));
  return {
    id: 'planets-compare', title: 'Columns of air side by side', kind: 'Fact-sheet scale heights; isothermal fall-off computed', scale: 'Height: 1 unit = 10 km above each world’s reference level (surface, or 1 bar for giants).',
    prims, camera: [0, 4, 11],
    readout: ws.map((w) => [w.name, w.H ? `H ${w.H} km · 20 km up: ${f(pressureAt(1, 20, w.H))} of the reference pressure (${w.ref})` : 'no scale height printed'] as [string, string]),
    control: { kind: 'choice', key: 'cmp', label: 'Worlds', options: CMP_SETS.some(([k]) => k === raw) ? CMP_SETS : [[raw, 'Your choice'], ...CMP_SETS], value: raw, clear: 'venus,earth,mars' },
    description: `Air columns of ${ws.map((w) => w.name).join(', ')}, each slab 5 km thick and fading with pressure.`,
  };
};
const RADS = WORLDS.filter((w) => RB.some((b) => b.id === w.id));
export const planetsEnergy: Builder = (q) => {
  const w = RADS.find((x) => x.id === q.get('pw')) ?? RADS.find((x) => x.id === 'venus')!;
  const prims: Prim[] = [];
  RADS.forEach((x, i) => { const tb = RB.find((b) => b.id === x.id).blackBodyTemperatureK, on = x.id === w.id, xx = -7 + i * 1.6;
    prims.push(bar(xx - 0.3, 0, tb / 100, GREY, 0.5, 0.5, on ? 0.9 : 0.45), bar(xx + 0.3, 0, x.tK / 100, x.kind === 'giant' ? BLUE : GOLD, 0.5, 0.5, on ? 0.95 : 0.45), text(x.name, [xx, -0.4, 0.8], on ? WHITE : GREY, 0.32)); });
  const tb = RB.find((b) => b.id === w.id).blackBodyTemperatureK;
  return {
    id: 'planets-energy', title: 'Black-body and observed temperatures', kind: 'Fact-sheet temperatures; difference our subtraction', scale: 'Height: 1 unit = 100 K. Grey: black-body; colour: observed (surface, or 1 bar for giants).',
    prims, camera: [0, 5, 13],
    readout: [['World', w.name], ['Black-body temperature', `${tb} K`], [w.ref === '1 bar' ? 'Temperature at 1 bar' : 'Mean surface temperature', `${w.tK} K`], ['Difference', `${w.tK - tb >= 0 ? '+' : ''}${f(w.tK - tb)} K${w.ref === '1 bar' ? ' (not a surface greenhouse warming)' : ''}`]],
    control: { kind: 'choice', key: 'pw', label: 'World', options: RADS.map((x) => [x.id, x.name]), value: w.id, clear: 'venus' },
    description: `Pairs of bars for ${RADS.length} worlds: black-body against observed temperature; ${w.name} picked, ${tb} K against ${w.tK} K.`,
  };
};

// ----------------------------------------------------------------------------------------------- ice ages
const CO2 = ID.co2.rows as [number, number][], TEMP = ID.temp.rows as [number, number][], ORB = ID.orbit.rows as number[][];
/** Ice ages: three records as ribbons over 800,000 years (x: 1 unit = 50,000 years), one lane each. */
export const iceagesScene: Builder = (q) => {
  const t = num(q, 't', 20000, 0, 800000), k = Math.min(800, Math.round(t / 1000));
  const X = (age: number) => 8 - age / 50000;
  const sample = (fn: (age: number) => number, lo: number, hi: number, z: number, c: string): Prim => ({ k: 'line', pts: Array.from({ length: 401 }, (_, i) => { const age = i * 2000; return [X(age), 0.3 + ((fn(age) - lo) / (hi - lo)) * 3, z] as V3; }), c, w: 2 });
  const ins = (age: number) => ORB[Math.min(800, Math.round(age / 1000))][4];
  const prims: Prim[] = [
    sample(ins, 420, 560, -2.5, GOLD), sample((a) => interp(CO2, a), 170, 300, 0, GREEN), sample((a) => interp(TEMP, a), -11, 5, 2.5, RED),
    text('65°N July sunshine', [-8.5, 3.6, -2.5], GOLD, 0.35), text('CO₂ (ice-core air)', [-8.5, 3.6, 0], GREEN, 0.35), text('Antarctic temperature', [-8.5, 3.6, 2.5], RED, 0.35),
    { k: 'box', p: [X(t), 1.8, 0], s: [0.05, 3.8, 6.5], c: WHITE, o: 0.35 },
    { k: 'ball', p: [X(t), 0.3 + ((ins(t) - 420) / 140) * 3, -2.5], r: 0.16, c: GOLD }, { k: 'ball', p: [X(t), 0.3 + ((interp(CO2, t) - 170) / 130) * 3, 0], r: 0.16, c: GREEN }, { k: 'ball', p: [X(t), 0.3 + ((interp(TEMP, t) + 11) / 16) * 3, 2.5], r: 0.16, c: RED },
    text('800,000 years ago', [-8, -0.4, 3.6], GREY, 0.32), text('1950', [8, -0.4, 3.6], GREY, 0.32),
  ];
  return {
    id: 'iceages', title: 'Orbit, CO₂ and temperature on one time axis', kind: 'Astronomical solution + ice-core records', scale: 'Across: 1 unit = 50,000 years. Each lane scaled to its own range.',
    prims, camera: [-3, 6, 12],
    readout: [['Years ago', `${f(t / 1000)} thousand`], ['65°N July sunshine', `${f(ORB[k][4], 4)} W/m²`], ['CO₂', `${f(interp(CO2, t))} ppm`], ['Antarctic temperature vs last 1,000 years', `${interp(TEMP, t) >= 0 ? '+' : ''}${f(interp(TEMP, t), 2)} °C`]],
    control: { kind: 'range', key: 't', label: 'Years ago', min: 0, max: 800000, step: 1000, value: t, unit: 'years' },
    description: `Three records stacked in lanes over 800,000 years; the white plane is at ${f(t / 1000)} thousand years ago, CO₂ ${f(interp(CO2, t))} ppm.`,
  };
};

// ----------------------------------------------------------------------------------------------- deep time
const EV = DD.events as any[];
/** Deep time: events as pillars on a log time axis (4.6 Ga → 100 years ago), eons as floor slabs. */
export const deeptimeScene: Builder = (q) => {
  const ev = EV.find((e) => e.id === q.get('event')) ?? EV.find((e) => e.id === 'petm');
  const X = (ma: number) => { const lo = Math.log10(0.0001), hi = Math.log10(4600), v = Math.log10(Math.max(ma, 0.0001)); return 8 - ((v - lo) / (hi - lo)) * 16; };
  const prims: Prim[] = (DD.scale.usgs.eons as [string, number, number][]).map(([, a, b], i) => ({ k: 'box', p: [(X(a) + X(Math.max(b, 0.0001))) / 2, -0.1, 0], s: [Math.abs(X(Math.max(b, 0.0001)) - X(a)), 0.2, 4], c: ['#5a3a3a', '#6b4a5a', '#4a5a7a', '#3b5a4a'][i], o: 0.9 } as Prim));
  EV.forEach((e) => { const on = e.id === ev.id; prims.push(bar(X(e.ma), on ? 0 : 1, on ? 4 : 1.2, on ? GOLD : BLUE, on ? 0.3 : 0.15, on ? 0.3 : 0.15, on ? 1 : 0.6)); });
  prims.push(text(ev.name, [X(ev.ma), 4.5, 0], GOLD, 0.45));
  ['4.6 Ga', '1 Ga', '1 Ma', '1 ka', '100 years'].forEach((l, i) => prims.push(text(l, [X([4600, 1000, 1, 0.001, 0.0001][i]), -0.5, 2.4], GREY, 0.32)));
  return {
    id: 'deeptime', title: 'Twenty events on a log time axis', kind: 'Ages from USGS/ICS sources; evidence kind as recorded', scale: 'Across: log of age, 4.6 billion to 100 years ago. Floor: the four eons.',
    prims, camera: [0, 6, 12],
    readout: [['Event', ev.name], ['When', ev.dateText], ['Evidence', String(ev.kind).toLowerCase()]],
    control: { kind: 'choice', key: 'event', label: 'Event', options: EV.map((e) => [e.id, e.name]), value: ev.id, clear: 'petm' },
    description: `Twenty climate events as pillars along a logarithmic time axis over the four eons; ${ev.name} (${ev.dateText}) is raised.`,
  };
};

// ----------------------------------------------------------------------------------------------- oceans
/** the 2D schematic's five points (viewBox 600 × 280) laid on a plane: 1 unit = 50 px */
const CONV: [number, number][] = [[470, 60], [430, 170], [300, 235], [150, 200], [360, 110]];
export const oceansCirculation: Builder = (q) => {
  const route = OD.circulation.conveyor.route as string[], step = Math.round(num(q, 'step', 0, 0, route.length - 1));
  const P = ([x, y]: [number, number]): V3 => [(x - 300) / 50, 0.1, (y - 140) / 50];
  const loop = [...CONV, CONV[0]].map(P);
  const prims: Prim[] = [{ k: 'box', p: [0, -0.1, 0], s: [12, 0.2, 5.6], c: '#0b1a33', o: 0.95 }, { k: 'line', pts: loop, c: BLUE, dash: true, w: 3 }];
  CONV.forEach((pt, i) => prims.push({ k: 'ball', p: P(pt), r: i === step ? 0.35 : 0.18, c: i === step ? GOLD : BLUE }, text(String(i + 1), [P(pt)[0], 0.8, P(pt)[2]], i === step ? GOLD : GREY, 0.4)));
  prims.push(text('schematic, not a map; depth not drawn', [0, 1.6, 3.2]));
  return {
    id: 'oceans-circulation', title: 'The conveyor belt, step by step', kind: 'Schematic after NOAA’s description', scale: 'The page’s schematic loop laid flat; not geography and not to scale.',
    prims, camera: [0, 8, 8],
    readout: [['Step', `${step + 1} of ${route.length}`], ['NOAA', route[step]]],
    control: { kind: 'range', key: 'step', label: 'Conveyor step', min: 0, max: route.length - 1, step: 1, value: step, unit: '' },
    description: `The schematic conveyor loop with its five numbered steps; step ${step + 1} is marked.`,
  };
};
export const oceansEnso: Builder = (q) => {
  const which = q.get('index') === 'oni' ? 'oni' : 'roni';
  const prims: Prim[] = [];
  const counts: Record<string, [number, number]> = {};
  (['roni', 'oni'] as const).forEach((id, li) => {
    const seq = flatten(OD.enso[id]), eps = ensoEpisodes(seq), on = id === which;
    counts[id] = [eps.filter((e) => e.kind === 'El Niño').length, eps.filter((e) => e.kind === 'La Niña').length];
    seq.forEach((s, i) => { if (i % 3) return; const x = -8 + ((s.year + s.s / 12 - 1950) / 77) * 16; prims.push(bar(x, li ? 1.2 : -1.2, s.v * 1.5, s.v >= 0.5 ? RED : s.v <= -0.5 ? BLUE : GREY, 0.18, 0.9, on ? 0.85 : 0.15)); });
    prims.push(text(id.toUpperCase(), [-8.8, 0.3, li ? 1.2 : -1.2], on ? WHITE : GREY, 0.4));
  });
  prims.push(text('1950', [-8, -0.6, 2.4], GREY, 0.32), text('2026', [8, -0.6, 2.4], GREY, 0.32));
  return {
    id: 'oceans-enso', title: 'Two ENSO indices as walls of bars', kind: 'Observed index (NOAA CPC, ERSSTv6); episodes by NOAA’s rule', scale: 'Across: 1950–2026, every third season. Height: 1 unit ≈ 0.67 °C. Red ≥ +0.5, blue ≤ −0.5.',
    prims, camera: [0, 5, 12],
    readout: [['Index shown', which.toUpperCase()], ['El Niño episodes', String(counts[which][0])], ['La Niña episodes', String(counts[which][1])]],
    control: { kind: 'choice', key: 'index', label: 'ENSO index', options: [['roni', 'RONI'], ['oni', 'ONI']], value: which, clear: 'roni' },
    description: `ONI and RONI as two rows of seasonal bars from 1950; ${which.toUpperCase()} highlighted with ${counts[which][0]} El Niño and ${counts[which][1]} La Niña episodes.`,
  };
};
/** beaker of N hydrogen-ion tokens */
function beaker(x: number, n: number, label: string, c: string): Prim[] {
  const out: Prim[] = [{ k: 'box', p: [x, 1.5, 0], s: [2.4, 3, 2.4], c: BLUE, o: 0.1 }, text(label, [x, 3.6, 0], c, 0.38)];
  cubePoints(Math.min(400, n), 5).forEach(([a, b, d]) => out.push({ k: 'ball', p: [x - 1.1 + a * 2.2, 0.1 + b * 2.8, -1.1 + d * 2.2], r: 0.07, c }));
  return out;
}
export const oceansChange: Builder = (q) => {
  const dph = num(q, 'dph', 0.11, 0, 0.5), n0 = 40, n1 = Math.round(n0 * 10 ** dph);
  return {
    id: 'oceans-change', title: 'Hydrogen ions before and after a pH drop', kind: 'Arithmetic of the pH definition', scale: 'Each dot stands for the same amount of H⁺; 40 dots before.',
    prims: [...beaker(-2, n0, 'before: 40 dots', BLUE), ...beaker(2, n1, `after a drop of ${dph}: ${n1} dots`, RED)], camera: [0, 4, 9],
    readout: [['pH drop', String(dph)], ['More hydrogen ions', `${f(acidityIncrease(dph) * 100)} %`], ['Dots after (rounded)', String(n1)]],
    control: { kind: 'range', key: 'dph', label: 'pH drop', min: 0, max: 0.5, step: 0.01, value: dph, unit: '' },
    description: `Two beakers of hydrogen-ion dots: a pH drop of ${dph} turns 40 dots into ${n1}, ${f(acidityIncrease(dph) * 100)} % more.`,
  };
};
export const oceansIce: Builder = (q) => {
  const frac = num(q, 'ice', 50, 0, 100) / 100, n = Math.round(frac * 100), absorbed = (1 - frac) * (1 - 0.06) + frac * (1 - 0.6);
  const prims: Prim[] = [];
  for (let i = 0; i < 100; i++) { const on = i < n; prims.push({ k: 'box', p: [-4.5 + (i % 10), on ? 0.1 : 0, -4.5 + Math.floor(i / 10)], s: [0.95, on ? 0.2 : 0.05, 0.95], c: on ? WHITE : '#1d3b6b', o: 0.95 }); }
  prims.push(bar(7, -2, absorbed * 5, RED, 1, 1, 0.8), text(`absorbed ${f(absorbed * 100)} %`, [7, absorbed * 5 + 0.5, -2], RED), bar(7, 2, (1 - absorbed) * 5, WHITE, 1, 1, 0.7), text(`reflected ${f((1 - absorbed) * 100)} %`, [7, (1 - absorbed) * 5 + 0.5, 2], WHITE));
  return {
    id: 'oceans-ice', title: 'Ice cover and the sunlight absorbed', kind: 'Our mix of NSIDC albedos (water 0.06, bare ice 0.6)', scale: '100 tiles = the area; bars: 1 unit = 20 % of the sunlight.',
    prims, camera: [3, 9, 11],
    readout: [['Ice cover', `${n} %`], ['Sunlight absorbed', `${f(absorbed * 100)} %`]],
    control: { kind: 'range', key: 'ice', label: 'Ice cover', min: 0, max: 100, step: 1, value: n, unit: '%' },
    description: `${n} of 100 tiles are ice; the mix absorbs ${f(absorbed * 100)} % of the sunlight.`,
  };
};
/** a climograph wrapped round a circle: month bars of precipitation (1 unit = 50 mm) and a temperature ring (1 unit = 8 °C, lifted 4) */
function polarClimograph(T: number[], P: number[]): Prim[] {
  const out: Prim[] = [], R = 4, ang = (i: number) => (2 * Math.PI * i) / 12 - Math.PI / 2;
  P.forEach((p, i) => out.push(bar(R * Math.cos(ang(i)), R * Math.sin(ang(i)), p / 50, BLUE, 0.7, 0.7, 0.7), text('JFMAMJJASOND'[i], [(R + 1.1) * Math.cos(ang(i)), 0.2, (R + 1.1) * Math.sin(ang(i))], GREY, 0.35)));
  out.push({ k: 'line', pts: [...T, T[0]].map((t, i) => [(R - 0.9) * Math.cos(ang(i)), 4 + t / 8, (R - 0.9) * Math.sin(ang(i))] as V3), c: RED, w: 3 });
  out.push({ k: 'line', pts: ring(0, 4, 0, R - 0.9, 48), c: GREY, dash: true }, text('dashed ring = 0 °C', [0, 4.3, 0], GREY, 0.35));
  return out;
}
const BIOMES = OD.biomes.list as any[];
export const oceansBiomes: Builder = (q) => {
  const b = BIOMES.find((x) => x.id === q.get('biome')) ?? BIOMES[0], dT = num(q, 'dT', 0, -10, 10), pp = num(q, 'pp', 100, 10, 300);
  const T = b.t.map((t: number) => t + dT), P = b.p.map((p: number) => (p * pp) / 100), k0 = koppen(b.t, b.p).code, k1 = koppen(T, P).code;
  return {
    id: 'oceans-biomes', title: 'A biome’s year, wrapped round a circle', kind: 'Example climate (WorldClim, as printed by NASA); Köppen class computed', scale: 'Bars: 1 unit = 50 mm of monthly rain. Red ring: temperature, 1 unit = 8 °C above or below the dashed 0 °C ring.',
    prims: polarClimograph(T, P), camera: [0, 9, 10],
    readout: [['Biome', b.name], ['Shift', `${dT >= 0 ? '+' : ''}${dT} °C, rain × ${pp} %`], ['Köppen class', `${k0} → ${k1}`]],
    control: { kind: 'range', key: 'dT', label: 'Warmer by', min: -10, max: 10, step: 0.5, value: dT, unit: '°C' },
    description: `${b.name}: twelve months of rain as bars round a circle and temperature as a red ring; with ${dT} °C the class goes ${k0} → ${k1}.`,
  };
};

// ----------------------------------------------------------------------------------------------- human
export const humanCarbon: Builder = (q) => {
  const yr = q.get('year') === '2024' ? '2024' : 'decade', B = HD.budget, d = B.decade;
  const b = yr === 'decade' ? { fossil: d.fossil.v, luc: d.luc.v, atm: d.atm.v, ocean: d.ocean.v, land: d.land.v } : B.y2024;
  const imb = budgetImbalance(b), sh = shares([b.atm, b.ocean, b.land]);
  const stack = (x: number, parts: [string, number, string][]): Prim[] => { let y = 0; const out: Prim[] = []; parts.forEach(([l, v, c]) => { out.push({ k: 'box', p: [x, y + v / 2, 0], s: [1.6, v, 1.6], c, o: 0.75 }, text(`${l} ${v}`, [x + 2.2, y + v / 2, 0], c, 0.35)); y += v; }); return out; };
  return {
    id: 'human-carbon', title: 'Sources and sinks stacked', kind: 'Global Carbon Budget 2025 (synthesis); imbalance our sum', scale: 'Height: 1 unit = 1 GtC per year.',
    prims: [...stack(-3, [['fossil', b.fossil, RED], ['land use', b.luc, GOLD]]), ...stack(2, [['air', b.atm, VIOLET], ['ocean', b.ocean, BLUE], ['land', b.land, GREEN]]), text('sources', [-3, -0.5, 0]), text('sinks', [2, -0.5, 0])],
    camera: [0, 6, 13],
    readout: [['Period', yr === 'decade' ? '2015–2024 average' : 'Year 2024'], ['Emitted', `${f(b.fossil + b.luc)} GtC/yr`], ['Stays in the air', `${Math.round(sh[0] * 100)} % of sinks`], ['Imbalance (our sum)', `${f(imb, 2)} GtC/yr`]],
    control: { kind: 'choice', key: 'year', label: 'Budget period', options: [['decade', '2015–2024'], ['2024', '2024']], value: yr, clear: 'decade' },
    description: `Two stacks: sources ${f(b.fossil + b.luc)} GtC/yr against air, ocean and land sinks; imbalance ${f(imb, 2)}.`,
  };
};
export const humanSectors: Builder = (q) => {
  const R = HD.sectors.rows as any[], sel = R.find((r) => r.id === q.get('sector')) ?? R[0], sh = shares(R.map((r) => r.mt));
  const prims: Prim[] = R.flatMap((r, i) => { const th = (2 * Math.PI * i) / R.length, on = r.id === sel.id; return [bar(4 * Math.cos(th), 4 * Math.sin(th), r.mt / 2500, on ? GOLD : BLUE, 1, 1, on ? 0.95 : 0.55), text(r.name.replace(/ \(.*\)/, ''), [5.4 * Math.cos(th), 0.2, 5.4 * Math.sin(th)], on ? GOLD : GREY, 0.32)]; });
  return {
    id: 'human-sectors', title: 'Emissions by sector in a ring', kind: 'EDGAR 2026 inventory; shares derived', scale: 'Height: 1 unit = 2,500 Mt CO₂-equivalent (GWP-100).',
    prims, camera: [0, 8, 10],
    readout: [['Sector', sel.name], [`Emissions ${HD.sectors.year}`, `${sel.mt} Mt CO₂eq`], ['Share (derived)', `${f(sh[R.indexOf(sel)] * 100)} %`]],
    control: { kind: 'choice', key: 'sector', label: 'Sector', options: R.map((r) => [r.id, r.name.replace(/ \(.*\)/, '')]), value: sel.id, clear: R[0].id },
    description: `Eight sectors as columns in a ring; ${sel.name} picked at ${sel.mt} Mt, ${f(sh[R.indexOf(sel)] * 100)} %.`,
  };
};
const MIX = ['coal', 'gas', 'nuclear', 'hydro', 'wind', 'pv'];
export const humanElectricity: Builder = (q) => {
  const L = HD.lca.rows as any[], g = (id: string) => L.find((r) => r.id === id);
  const w = MIX.map((id) => num(q, `w_${id}`, id === 'gas' || id === 'coal' ? 30 : 10, 0, 100)), tot = w.reduce((a, b) => a + b, 0) || 1;
  const mix = mixIntensity(MIX.map((id, i) => ({ weight: w[i], gPerKWh: g(id).total })));
  const cols = [RED, GOLD, VIOLET, BLUE, GREEN, '#7df9ff'];
  let y = 0; const prims: Prim[] = [];
  MIX.forEach((id, i) => { const hgt = (w[i] / tot) * 5; if (hgt > 0) prims.push({ k: 'box', p: [-3, y + hgt / 2, 0], s: [1.6, hgt, 1.6], c: cols[i], o: 0.8 }, text(`${g(id).name.replace(/ \(.*\)/, '')} ${Math.round((w[i] / tot) * 100)} %`, [-0.8, y + hgt / 2, 0], cols[i], 0.32)); y += hgt; });
  prims.push(bar(3, 0, mix / 200, mix > 300 ? RED : GREEN, 1.4, 1.4, 0.8), text(`${Math.round(mix)} g CO₂e/kWh`, [3, mix / 200 + 0.5, 0], WHITE), text('mix (stack = 100 %)', [-3, -0.5, 0]));
  return {
    id: 'human-electricity', title: 'A grid mix and its life-cycle intensity', kind: 'Weighted mean of NREL medians (illustrative)', scale: 'Left: the mix, full stack = 100 %. Right: 1 unit = 200 g CO₂e per kWh.',
    prims, camera: [0, 4, 11],
    readout: [['Coal share', `${Math.round((w[0] / tot) * 100)} %`], ['Life-cycle intensity of this mix', `${Math.round(mix)} g CO₂e/kWh`]],
    control: { kind: 'range', key: 'w_coal', label: 'Weight of coal', min: 0, max: 100, step: 5, value: w[0], unit: '' },
    description: `A stacked column of the grid mix (coal ${Math.round((w[0] / tot) * 100)} %) beside its intensity, ${Math.round(mix)} g CO₂e/kWh.`,
  };
};
export const humanHeat: Builder = (q) => {
  const H = HD.heat, ej = num(q, 'ej', H.energyEJ, 100, 3000), gl = heatFlux(ej, H.earthArea), land = heatFlux(ej, H.earthArea * H.landFrac);
  const prims: Prim[] = [bar(-3, 0, gl * 2, GOLD, 1.4, 1.4, 0.85), bar(0, 0, land * 2, GOLD, 1.4, 1.4, 0.6), bar(3, 0, H.ghgForcing * 2, RED, 1.4, 1.4, 0.8),
    text(`waste heat, global ${f(gl, 2)}`, [-3, gl * 2 + 0.5, 0], GOLD, 0.35), text(`over land ${f(land, 2)}`, [0, land * 2 + 0.5, 0], GOLD, 0.35), text(`greenhouse forcing ${H.ghgForcing}`, [3, H.ghgForcing * 2 + 0.5, 0], RED, 0.35)];
  return {
    id: 'human-heat', title: 'Waste heat beside greenhouse forcing', kind: 'Energy-balance arithmetic (editorial, Kleidon 2023)', scale: 'Height: 1 unit = 0.5 W/m².',
    prims, camera: [0, 4, 11],
    readout: [['Energy use', `${ej} EJ/yr`], ['Heat released', `${f((ej * 1e18) / (365.25 * 86400) / 1e12)} TW`], ['Spread over the globe', `${f(gl, 2)} W/m²`], ['Greenhouse forcing ÷ waste heat', `${f(H.ghgForcing / gl, 2)} ×`]],
    control: { kind: 'range', key: 'ej', label: 'Human energy use', min: 100, max: 3000, step: 5, value: ej, unit: 'EJ/yr' },
    description: `Three columns: waste heat from ${ej} EJ a year spread over the globe (${f(gl, 2)} W/m²) and over land, beside 2.7 W/m² of greenhouse forcing.`,
  };
};

// ----------------------------------------------------------------------------------------------- future
const LEVELS = [1.5, 2, 2.5, 3, 4];
export const futureLevels: Builder = (q) => {
  const W = FD.warming, g = LEVELS.includes(Number(q.get('gwl'))) ? Number(q.get('gwl')) : 2;
  const prims: Prim[] = [];
  LEVELS.forEach((l, i) => { const r = usWarmingF(l, W.us2), x = -4 + i * 2, on = l === g;
    prims.push(bar(x, 0, l, on ? GOLD : GREY, 0.5, 0.5, on ? 0.9 : 0.4), text(`${l} °C`, [x, -0.4, 1], on ? GOLD : GREY, 0.35));
    if (r) prims.push({ k: 'box', p: [x + 0.6, (r.lo + r.hi) / 4, 0], s: [0.5, (r.hi - r.lo) / 2, 0.5], c: r.derived ? VIOLET : RED, o: on ? 0.9 : 0.4 }); });
  const r = usWarmingF(g, W.us2);
  prims.push(text('grey: global level (°C) · red: US range, NCA5 (°F) · violet: our extrapolation', [0, 6.2, 0]));
  return {
    id: 'future-levels', title: 'Warming levels and the US range at each', kind: 'Projection (CMIP6 by warming level, NCA5)', scale: 'Grey: 1 unit = 1 °C global. Red/violet: 1 unit = 2 °F of US warming.',
    prims, camera: [0, 4, 12],
    readout: [['Global warming level', `${g} °C`], ['US average (projection)', r ? `+${f(r.lo, 2)} to +${f(r.hi, 2)} °F${r.derived ? ', our extrapolation' : ''}` : 'not stated for this level']],
    control: { kind: 'choice', key: 'gwl', label: 'Warming level', options: LEVELS.map((l) => [String(l), `${l} °C`]), value: String(g), clear: '2' },
    description: `Five global warming levels as grey bars, each with its projected US warming range; ${g} °C is picked.`,
  };
};
export const futureSea: Builder = (q) => {
  const S = FD.sea, region = q.get('region') === 'conus' ? 'conus' : 'gmsl', ft = q.get('unit') === 'ft';
  const SC = ['#5cf2a6', '#82b1ff', '#f5c76b', '#ff9f6b', '#ff7a90'], years = [2000, ...S.years as number[]];
  const X = (y: number) => -6 + ((y - 2000) / 150) * 12;
  const prims: Prim[] = (S.scenarios as any[]).flatMap((s, i) => { const v = [0, ...s[region]]; const z = -3 + i * 1.5; return [{ k: 'line', pts: years.map((y, j) => [X(y), v[j] * 1.5, z] as V3), c: SC[i], w: 3 } as Prim, ...years.slice(1).map((y, j) => bar(X(y), z, v[j + 1] * 1.5, SC[i], 0.3, 0.3, 0.6)), text(s.name, [X(2150) + 1.2, v[3] * 1.5, z], SC[i], 0.35)]; });
  years.forEach((y) => prims.push(text(String(y), [X(y), -0.4, 4], GREY, 0.35)));
  const conv = (m: number) => (ft ? `${f(m2ft(m), 2)} ft` : `${m} m`);
  return {
    id: 'future-sea', title: 'Five sea-level scenarios as ribbons', kind: 'Scenarios (Sweet et al. 2022, NOAA), not forecasts', scale: 'Across: 2000–2150. Height: 1 unit ≈ 0.67 m of rise since 2000.',
    prims, camera: [4, 5, 12],
    readout: [['Region', region === 'gmsl' ? 'Global mean' : 'Contiguous US'], ...(S.scenarios as any[]).map((s) => [`${s.name}, 2100`, conv(s[region][1])] as [string, string])],
    control: { kind: 'choice', key: 'region', label: 'Region', options: [['gmsl', 'Global mean'], ['conus', 'Contiguous US']], value: region, clear: 'gmsl' },
    description: `Five sea-level scenarios for the ${region === 'gmsl' ? 'global mean' : 'contiguous US'} as ribbons from 2000 to 2150; in 2100 they range from ${conv(S.scenarios[0][region][1])} to ${conv(S.scenarios[S.scenarios.length - 1][region][1])}.`,
  };
};
const PH_ROWS: [string, string][] = [['past', 'Before industrialization'], ['now', 'Today (2010 page)'], ['two', '2100, 2 °C path'], ['high', '2100, high emissions']];
export const futureEarth: Builder = (q) => {
  const P = FD.earth.ph, id = PH_ROWS.some(([k]) => k === q.get('ph')) ? q.get('ph')! : 'two', ratio = hydrogenRatio(P.past, P[id]);
  return {
    id: 'future-earth', title: 'Ocean pH under two paths, as hydrogen ions', kind: 'Projection (a 2010 model study); ratio our arithmetic', scale: 'Each dot = the same amount of H⁺; 40 dots before industrialization.',
    prims: [...beaker(-2, 40, `pH ${P.past}: 40 dots`, BLUE), ...beaker(2, Math.round(40 * ratio), `pH ${P[id]}: ${Math.round(40 * ratio)} dots`, RED)], camera: [0, 4, 9],
    readout: [['Case', PH_ROWS.find(([k]) => k === id)![1]], ['pH', String(P[id])], ['H⁺ vs pre-industrial', `${f(ratio)} ×`]],
    control: { kind: 'choice', key: 'ph', label: 'Case', options: PH_ROWS, value: id, clear: 'two' },
    description: `Two beakers of hydrogen-ion dots: pre-industrial pH ${P.past} against ${P[id]}, ${f(ratio)} times as many.`,
  };
};
export const futureKnown: Builder = (q) => {
  const E = FD.ecs, bars: [string, [number, number], string][] = [['Likely (NCA5 Ch. 3)', E.likely, GREEN], ['Likely (Ch. 2 traceable account)', E.ch2Likely, BLUE], ['Very likely (Ch. 2 traceable account)', E.ch2VeryLikely, GOLD]];
  const i = Math.round(num(q, 'ecsr', 0, 0, 2)), sel = bars[i];
  const prims: Prim[] = bars.flatMap(([l, r, c], k) => [{ k: 'box', p: [(r[0] + r[1]) / 2 * 2 - 6, 1 + k * 1.2, 0], s: [(r[1] - r[0]) * 2, 0.5, k === i ? 1.2 : 0.6], c, o: k === i ? 0.9 : 0.35 } as Prim, text(l, [-6.5, 1 + k * 1.2, 0.9], k === i ? c : GREY, 0.32)]);
  [1, 2, 3, 4, 5, 6].forEach((v) => prims.push(text(`${v} °C`, [v * 2 - 6, 0.2, 1.2], GREY, 0.32)));
  return {
    id: 'future-known', title: 'Climate sensitivity ranges', kind: 'Assessed ranges (NCA5)', scale: 'Across: 1 unit = 0.5 °C of warming per doubling of CO₂.',
    prims, camera: [0, 4, 10],
    readout: [['Range', sel[0]], ['Warming per CO₂ doubling', `${sel[1][0]}–${sel[1][1]} °C`]],
    control: { kind: 'choice', key: 'ecsr', label: 'Range', options: bars.map(([l], k) => [String(k), l]), value: String(i), clear: '0' },
    description: `Three assessed ranges of equilibrium climate sensitivity as bars; ${sel[0]}: ${sel[1][0]}–${sel[1][1]} °C.`,
  };
};

// ----------------------------------------------------------------------------------------------- sandbox
const EARTH_MASS = presetById('earth').planet.massKg;
/** the same reading of the address as SandboxView's planetFromQuery (kept in step; tested) */
export function sandboxPlanet(q: URLSearchParams): Planet {
  const b = presetById(q.get('preset') ?? 'earth').planet;
  const p: Planet = { ...b, massKg: num(q, 'm', b.massKg / EARTH_MASS, 1e-4, 1000) * EARTH_MASS, radiusKm: num(q, 'r', b.radiusKm, 100, 100000), gOverride: q.has('g') ? num(q, 'g', 9.8, 0.1, 100) : null,
    distanceAu: num(q, 'd', b.distanceAu, 0.05, 60), eccentricity: num(q, 'e', b.eccentricity, 0, 0.9), tiltDeg: num(q, 'tilt', b.tiltDeg, 0, 180), rotationH: num(q, 'rot', b.rotationH, -6000, 6000) || b.rotationH,
    bondAlbedo: num(q, 'A', b.bondAlbedo, 0, 0.99), internalWm2: num(q, 'int', b.internalWm2, 0, 1000), pBar: num(q, 'p', b.pBar, 0, 200), mmw: num(q, 'mmw', b.mmw, 2, 100) };
  if (['m', 'r', 'g', 'd', 'A', 'int', 'p', 'mmw'].some((k) => q.has(k))) p.tObsK = null;
  return p;
}
export const sandboxPlanetScene: Builder = (q) => {
  const p = sandboxPlanet(q), d = derive(p), n = Math.round(num(q, 'n', 1, 0, 6)), Ts = layeredSurfaceTemp(d.Te, n);
  const prims: Prim[] = [{ k: 'ball', p: [0, 0, 0], r: 2, c: ramp(Ts, 150, 400) }, text(`${p.name}: surface ${f(Ts, 4)} K`, [0, -2.8, 0], WHITE)];
  for (let i = 1; i <= n; i++) prims.push({ k: 'ball', p: [0, 0, 0], r: 2 + i * 0.45, c: BLUE, o: 0.08 });
  prims.push({ k: 'box', p: [-6, 0, 0], s: [4, Math.min(3, d.S / 1361), 0.4], c: GOLD, o: 0.7 }, text(`sunlight ${f(d.S, 4)} W/m²`, [-6, 1.8, 0], GOLD));
  return {
    id: 'sandbox-planet', title: 'A planet wrapped in grey layers', kind: 'Teaching model (single global numbers)', scale: 'Not to scale. Each faint shell is one perfectly absorbing layer; colour: 150 K blue to 400 K red.',
    prims, camera: [0, 3, 13],
    readout: [['Effective temperature', `${f(d.Te, 4)} K`], ['Grey layers', String(n)], ['Surface, T_e (N + 1)^¼', `${f(Ts, 4)} K`]],
    control: { kind: 'range', key: 'n', label: 'Greenhouse layers', min: 0, max: 6, step: 1, value: n, unit: '' },
    description: `${p.name} with ${n} perfectly absorbing layers: effective temperature ${f(d.Te, 4)} K, surface ${f(Ts, 4)} K.`,
  };
};
export const sandboxRegion: Builder = (q) => {
  const T = num(q, 'rt', 20, -30, 45), rh = num(q, 'rh', 70, 5, 100), hill = num(q, 'hill', 3, 0, 8), malr = num(q, 'malr', 6, 3.6, 9.2);
  const r = rainShadow({ T0: T, Td0: dewPoint(T, rh / 100), hillKm: hill, malr });
  const X = (i: number) => -8 + (i / 40) * 16;
  const prims: Prim[] = r.path.map((s, i) => ({ k: 'box', p: [X(i), s.z / 2, 0], s: [0.42, Math.max(0.02, s.z), 4], c: '#35502f', o: 0.95 } as Prim));
  prims.push({ k: 'line', pts: r.path.map((s, i) => [X(i), s.z + 0.25, 2.2] as V3), c: BLUE, w: 3 });
  if (r.saturates) for (let i = 0; i <= 20; i++) if (r.path[i].z >= r.lclKm) prims.push({ k: 'ball', p: [X(i), r.path[i].z + 0.8, 0], r: 0.5, c: WHITE, o: 0.6 });
  prims.push({ k: 'box', p: [0, r.lclKm, 0], s: [16, 0.02, 4.4], c: GOLD, o: 0.35 }, text(`cloud base ${f(r.lclKm)} km`, [-6, r.lclKm + 0.3, 2.4], GOLD), text('wind →', [-7, hill + 1, 2.4], GREY));
  return {
    id: 'sandbox-region', title: 'A parcel crossing a mountain', kind: 'Illustrative model (dry and moist rates, FAA cloud base)', scale: 'Height: 1 unit = 1 km. Across: not to scale.',
    prims, camera: [0, 5, 13],
    readout: [['Mountain', `${hill} km`], ['Clouds on the windward side', r.saturates ? 'yes' : 'no'], ['Crest temperature', `${f(r.crestT)} °C`], ['Lee temperature', `${f(r.leeT)} °C (${f(r.leeT - T)} °C vs the coast)`], ['Lee humidity', `${f(r.leeRH * 100)} %`]],
    control: { kind: 'range', key: 'hill', label: 'Mountain height', min: 0, max: 8, step: 0.1, value: hill, unit: 'km' },
    description: `A ${hill} km ridge; the parcel ${r.saturates ? 'clouds over on the windward side and' : ''} arrives in the lee at ${f(r.leeT)} °C and ${f(r.leeRH * 100)} % humidity.`,
  };
};

/** route-or-tab id → builder. Ids without a builder have no 3D scene (see p32coverage.ts for why). */
export const SCENES: Record<string, Builder> = {
  structure, 'air-humidity': airHumidity, 'air-stability': airStability,
  'radiation-budget': radBudget, 'radiation-bands': radBands, 'radiation-forcing': radForcing, 'radiation-ozone': radOzone,
  'motion-coriolis': motCoriolis, 'motion-convection': motConvection, 'motion-clouds': motClouds, 'motion-rain': motRain, 'motion-water': motWater, 'motion-circulation': motCirculation,
  climates: climatesScene, records: recordsScene,
  'planets-library': planetsLibrary, 'planets-compare': planetsCompare, 'planets-energy': planetsEnergy,
  iceages: iceagesScene, deeptime: deeptimeScene,
  'oceans-circulation': oceansCirculation, 'oceans-enso': oceansEnso, 'oceans-change': oceansChange, 'oceans-ice': oceansIce, 'oceans-biomes': oceansBiomes,
  'human-carbon': humanCarbon, 'human-sectors': humanSectors, 'human-electricity': humanElectricity, 'human-heat': humanHeat,
  'future-levels': futureLevels, 'future-sea': futureSea, 'future-earth': futureEarth, 'future-known': futureKnown,
  'sandbox-planet': sandboxPlanetScene, 'sandbox-region': sandboxRegion,
};
