/**
 * Probe experiment model (Phase 32, Stage 8, spectral) — #/spectral/lab?do=probe
 *
 * An emitter, an obstacle (a wall with one or two slits, or a block) and a probe on a plane. The field is computed by
 * the app's existing 2-D finite-difference (leapfrog) solver of the scalar wave equation p_tt = c²∇²p
 * (src/core/physics/waves/roomAcoustics.ts: createFdtd sets the grid and the stable time step; the interior update
 * below is the same stencil as stepFdtd, which the tests check bit for bit). Added here, for this experiment only:
 *  - a driven point source  p += S sin(2πft) · ramp(t)  at the emitter cell (ramp over two periods, to start smoothly);
 *  - obstacle cells that are never updated and act as rigid (zero normal gradient) walls, as stepFdtd's outer walls do;
 *  - open outer edges (Mur's first-order absorbing condition) so the plane behaves like a window onto open space.
 * Speeds come from the existing media models: sound from MEDIA (src/core/physics/waves/media.ts, at 293.15 K); light
 * from c (CODATA) divided by the refractive index n(λ) of the bundled refractiveindex.info formulas.
 * Model limits (shown in the UI): two dimensions, a scalar wave (light treated as one scalar field component, no
 * polarisation), lossless medium, perfectly reflecting obstacles, amplitudes in arbitrary units, and grid dispersion
 * of about a per cent at 8–10 cells per wavelength.
 */
import { createFdtd, type Fdtd2D } from '@/core/physics/waves/roomAcoustics';
import { getMedium, MEDIA } from '@/core/physics/waves/media';
import { CONSTANTS } from '@/core/constants/constants';
import { getMaterial, refractiveIndex } from '@/modes/atomic/materials/materials';
import { TAU } from '@/core/physics/waves/waves';

export type Preset = 'sound' | 'light';
export type ObstacleKind = 'none' | 'slit1' | 'slit2' | 'block';
export type FieldView = 'field' | 'intensity';
export type Item = 'emitter' | 'obstacle' | 'probe';

/** Shareable configuration. Positions are fractions of the plane (x along the long side, y across). */
export interface ProbeConfig {
  preset: Preset;
  /** sound: a MEDIA id other than the string; light: 'vacuum' or a material with a refractive-index formula */
  medium: string;
  /** sound frequency (Hz) */
  f: number;
  /** light: vacuum wavelength (nm) */
  wl: number;
  obstacle: ObstacleKind;
  ex: number; ey: number;
  ox: number; oy: number;
  /** slit width and slit separation (centre to centre), block height: cm for sound, nm for light */
  sw: number; sd: number; bh: number;
  qx: number; qy: number;
  view: FieldView;
}

export const PLANE = {
  sound: { Lx: 4, Ly: 2.5, unit: 'cm', toM: 1e-2, label: 'm', show: 1 },
  light: { Lx: 6e-6, Ly: 3.75e-6, unit: 'nm', toM: 1e-9, label: 'µm', show: 1e6 },
} as const;

export const SOUND_MEDIA = MEDIA.filter((m) => m.id !== 'string').map((m) => ({ id: m.id, name: m.name }));
export const LIGHT_MEDIA = [
  { id: 'vacuum', name: 'Vacuum (n = 1)' },
  { id: 'water', name: 'Water' },
  { id: 'fused-silica', name: 'Fused silica (glass)' },
];
export const SOUND_T = 293.15; // K, the medium temperature this experiment assumes

export const LIMITS = {
  f: [200, 2000] as const,   // Hz
  wl: [380, 750] as const,   // nm (vacuum)
  sw: { sound: [4, 60] as const, light: [60, 900] as const },
  sd: { sound: [10, 120] as const, light: [200, 2400] as const },
  bh: { sound: [10, 150] as const, light: [200, 2500] as const },
};

export const DEFAULTS: Record<Preset, ProbeConfig> = {
  sound: { preset: 'sound', medium: 'air', f: 1500, wl: 500, obstacle: 'slit2', ex: 0.1, ey: 0.5, ox: 0.3, oy: 0.5, sw: 10, sd: 50, bh: 60, qx: 0.8, qy: 0.5, view: 'field' },
  light: { preset: 'light', medium: 'vacuum', f: 1500, wl: 500, obstacle: 'slit2', ex: 0.1, ey: 0.5, ox: 0.3, oy: 0.5, sw: 150, sd: 1000, bh: 1200, qx: 0.8, qy: 0.5, view: 'field' },
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** grid cells per wavelength aimed for, and the bounds on the grid size */
export const CELLS_PER_LAMBDA = 10, NX_MIN = 60, NX_MAX = 220;
/** the fewest cells per wavelength allowed */
export const MIN_CELLS = 8;

/**
 * Allowed sound frequencies in a medium: LIMITS.f, with the top lowered so that the finest grid still has MIN_CELLS
 * cells per wavelength (slow media such as carbon dioxide).
 */
export function freqRange(c: Pick<ProbeConfig, 'preset' | 'medium'>): [number, number] {
  if (c.preset !== 'sound') return [LIMITS.f[0], LIMITS.f[1]];
  const v = getMedium(c.medium).speed({ temperatureK: SOUND_T, tensionN: 0, linearDensity: 0 });
  if (!v) return [LIMITS.f[0], LIMITS.f[1]];
  const top = Math.floor((v * NX_MAX) / (MIN_CELLS * PLANE.sound.Lx) / 10) * 10;
  return [LIMITS.f[0], Math.min(LIMITS.f[1], top)];
}

/** Keep a configuration inside its limits (positions on the plane, items not on top of each other's cells). */
export function sanitize(c: ProbeConfig): ProbeConfig {
  const p = c.preset;
  const med = p === 'sound' ? (SOUND_MEDIA.some((m) => m.id === c.medium) ? c.medium : 'air') : (LIGHT_MEDIA.some((m) => m.id === c.medium) ? c.medium : 'vacuum');
  return {
    ...c, medium: med,
    f: clamp(c.f, ...freqRange({ preset: p, medium: med })), wl: clamp(c.wl, LIMITS.wl[0], LIMITS.wl[1]),
    sw: clamp(c.sw, LIMITS.sw[p][0], LIMITS.sw[p][1]), sd: clamp(c.sd, LIMITS.sd[p][0], LIMITS.sd[p][1]), bh: clamp(c.bh, LIMITS.bh[p][0], LIMITS.bh[p][1]),
    ex: clamp(c.ex, 0.03, 0.97), ey: clamp(c.ey, 0.04, 0.96), ox: clamp(c.ox, 0.06, 0.94), oy: clamp(c.oy, 0.1, 0.9),
    qx: clamp(c.qx, 0.03, 0.97), qy: clamp(c.qy, 0.04, 0.96),
  };
}

export interface Physics {
  /** propagation speed in the medium (m/s), null when the medium carries no such wave */
  v: number | null;
  /** source frequency (Hz) */
  f: number;
  /** wavelength in the medium λ = v/f (m) */
  lambda: number | null;
  /** refractive index (light only) */
  n: number | null;
  model: string;
  sources: string[];
}

/** Speed, frequency and wavelength from the existing medium models. */
export function physics(c: ProbeConfig): Physics {
  if (c.preset === 'sound') {
    const med = getMedium(c.medium);
    const v = med.speed({ temperatureK: SOUND_T, tensionN: 0, linearDensity: 0 });
    return { v, f: c.f, lambda: v ? v / c.f : null, n: null, model: med.model, sources: med.sources };
  }
  const cc = CONSTANTS.c.value;
  const f = cc / (c.wl * 1e-9);
  if (c.medium === 'vacuum') return { v: cc, f, lambda: c.wl * 1e-9, n: 1, model: 'v = c (exact, SI definition)', sources: [] };
  const m = getMaterial(c.medium);
  const n = m?.refractiveIndex ? refractiveIndex(m.refractiveIndex, c.wl / 1000) : null;
  if (!n) return { v: null, f, lambda: null, n: null, model: 'no refractive index at this wavelength', sources: m?.refractiveIndex?.sources ?? [] };
  return { v: cc / n, f, lambda: (c.wl * 1e-9) / n, n, model: `v = c/n, n(λ) from the ${m!.name.toLowerCase()} formula (refractiveindex.info)`, sources: m!.refractiveIndex!.sources };
}

export interface ProbeSim {
  cfg: ProbeConfig;
  phys: Physics;
  s: Fdtd2D;
  /** 1 = obstacle cell */
  solid: Uint8Array;
  src: number;
  probe: number;
  /** probe samples, one per step */
  trace: number[];
  /** running sum of p² and the number of steps summed (time-averaged intensity) */
  sumSq: Float64Array; sumN: number;
  /** the last complete averaging window (mean p²), null until one has finished */
  done: Float64Array | null;
  steps: number;
  /** slit centres in metres (for the path-difference readout) */
  slits: [number, number][];
}

export const cellIndex = (s: Fdtd2D, x: number, y: number) => clamp(Math.floor(y / s.dy), 0, s.ny - 1) * s.nx + clamp(Math.floor(x / s.dx), 0, s.nx - 1);

/** Obstacle cells and slit centres for a configuration on a given grid. */
export function buildObstacle(c: ProbeConfig, s: Fdtd2D): { solid: Uint8Array; slits: [number, number][] } {
  const solid = new Uint8Array(s.nx * s.ny);
  const P = PLANE[c.preset], Lx = s.nx * s.dx, Ly = s.ny * s.dy;
  const slits: [number, number][] = [];
  if (c.obstacle === 'none') return { solid, slits };
  const xw = c.ox * Lx, yc = c.oy * Ly;
  const thick = Math.max(2 * s.dx, 0.012 * Lx);
  if (c.obstacle === 'block') {
    const h = c.bh * P.toM, w = Math.max(thick, 0.05 * Lx);
    for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) {
      const x = (i + 0.5) * s.dx, y = (j + 0.5) * s.dy;
      if (Math.abs(x - xw) <= w / 2 && Math.abs(y - yc) <= h / 2) solid[j * s.nx + i] = 1;
    }
    return { solid, slits };
  }
  const a = c.sw * P.toM, d = c.sd * P.toM;
  const centres = c.obstacle === 'slit1' ? [yc] : [yc - d / 2, yc + d / 2];
  for (const y of centres) slits.push([xw, y]);
  for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) {
    const x = (i + 0.5) * s.dx, y = (j + 0.5) * s.dy;
    if (Math.abs(x - xw) > thick / 2) continue;
    if (centres.some((yc2) => Math.abs(y - yc2) < a / 2)) continue;
    solid[j * s.nx + i] = 1;
  }
  return { solid, slits };
}

/** Grid size for a configuration: about CELLS_PER_LAMBDA cells per wavelength, within NX_MIN…NX_MAX. */
export function gridNx(c: ProbeConfig, lambda: number) {
  return clamp(Math.ceil((PLANE[c.preset].Lx / lambda) * CELLS_PER_LAMBDA), NX_MIN, NX_MAX);
}

export function createProbeSim(cfg0: ProbeConfig): ProbeSim | null {
  const cfg = sanitize(cfg0);
  const phys = physics(cfg);
  if (!phys.v || !phys.lambda) return null;
  const P = PLANE[cfg.preset];
  const s = createFdtd(P.Lx, P.Ly, gridNx(cfg, phys.lambda), phys.v, 0.5);
  const { solid, slits } = buildObstacle(cfg, s);
  const Lx = s.nx * s.dx, Ly = s.ny * s.dy;
  let src = cellIndex(s, cfg.ex * Lx, cfg.ey * Ly);
  if (solid[src]) src = -1; // an emitter inside the obstacle radiates nothing
  return { cfg, phys, s, solid, src, probe: cellIndex(s, cfg.qx * Lx, cfg.qy * Ly), trace: [], sumSq: new Float64Array(s.nx * s.ny), sumN: 0, done: null, steps: 0, slits };
}

/**
 * One leapfrog step. Interior stencil identical to stepFdtd; neighbours that are obstacle cells are mirrored (zero
 * normal gradient). Edges: 'rigid' mirrors like stepFdtd; 'open' applies Mur's first-order absorbing condition.
 */
export function stepField(s: Fdtd2D, solid: Uint8Array | null, edges: 'rigid' | 'open', drive?: { cell: number; value: number }) {
  const { nx, ny, p, pPrev } = s, cx = (s.c * s.dt / s.dx) ** 2, cy = (s.c * s.dt / s.dy) ** 2;
  const next = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const jm = j > 0 ? j - 1 : 0, jp = j < ny - 1 ? j + 1 : ny - 1;
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      if (solid && solid[k]) continue;
      const im = i > 0 ? i - 1 : 0, ip = i < nx - 1 ? i + 1 : nx - 1;
      let kE = j * nx + ip, kW = j * nx + im, kN = jp * nx + i, kS = jm * nx + i;
      if (solid) { if (solid[kE]) kE = k; if (solid[kW]) kW = k; if (solid[kN]) kN = k; if (solid[kS]) kS = k; }
      next[k] = 2 * p[k] - pPrev[k] + cx * (p[kE] - 2 * p[k] + p[kW]) + cy * (p[kN] - 2 * p[k] + p[kS]);
    }
  }
  if (edges === 'open') {
    const ax = (s.c * s.dt - s.dx) / (s.c * s.dt + s.dx), ay = (s.c * s.dt - s.dy) / (s.c * s.dt + s.dy);
    for (let j = 0; j < ny; j++) {
      const a = j * nx, b = j * nx + nx - 1;
      if (!solid?.[a]) next[a] = p[a + 1] + ax * (next[a + 1] - p[a]);
      if (!solid?.[b]) next[b] = p[b - 1] + ax * (next[b - 1] - p[b]);
    }
    for (let i = 0; i < nx; i++) {
      const a = i, b = (ny - 1) * nx + i;
      if (!solid?.[a]) next[a] = p[a + nx] + ay * (next[a + nx] - p[a]);
      if (!solid?.[b]) next[b] = p[b - nx] + ay * (next[b - nx] - p[b]);
    }
  }
  if (drive && drive.cell >= 0) next[drive.cell] += drive.value;
  s.pPrev = p; s.p = next; s.t += s.dt;
}

export const MAX_TRACE = 4096;

/** Advance the experiment by n steps. Intensity is averaged over the most recent `avgPeriods` periods. */
export function advance(sim: ProbeSim, n: number, avgPeriods = 2) {
  const { s, phys } = sim;
  const T = 1 / phys.f, w = TAU * phys.f;
  const avgSteps = Math.max(1, Math.round((avgPeriods * T) / s.dt));
  for (let k = 0; k < n; k++) {
    const t = s.t;
    const ramp = t < 2 * T ? 0.5 * (1 - Math.cos((Math.PI * t) / (2 * T))) : 1;
    stepField(s, sim.solid, 'open', { cell: sim.src, value: 0.5 * ramp * Math.sin(w * t) });
    sim.steps++;
    sim.trace.push(s.p[sim.probe]);
    if (sim.trace.length > MAX_TRACE) sim.trace.splice(0, sim.trace.length - MAX_TRACE);
    const p = s.p, acc = sim.sumSq;
    for (let i = 0; i < acc.length; i++) acc[i] += p[i] * p[i];
    sim.sumN++;
    // a running window: every avgSteps steps keep the mean as the last complete window and start again
    if (sim.sumN >= avgSteps) { closeWindow(sim); }
  }
}

function closeWindow(sim: ProbeSim) {
  const out = sim.done ?? new Float64Array(sim.sumSq.length), n = Math.max(1, sim.sumN);
  for (let i = 0; i < out.length; i++) out[i] = sim.sumSq[i] / n;
  sim.done = out; sim.sumSq.fill(0); sim.sumN = 0;
}

/** Steps until the pattern has settled: the wave crosses the whole plane, then 8 more periods. */
export function settleSteps(sim: ProbeSim) {
  const { s, phys } = sim;
  const diag = Math.hypot(s.nx * s.dx, s.ny * s.dy);
  return Math.ceil((diag / s.c + 8 / phys.f) / s.dt);
}

/** Make a sim and run it to the settled state. Deterministic: the same configuration gives the same numbers. */
export function settledSim(c: ProbeConfig): ProbeSim | null {
  const sim = createProbeSim(c);
  if (!sim) return null;
  const n = settleSteps(sim), avg = Math.max(1, Math.round(2 / sim.phys.f / sim.s.dt));
  // the last averaging window is exactly the last two periods of the settle
  advance(sim, n - avg, 1e9);
  sim.sumSq.fill(0); sim.sumN = 0;
  advance(sim, avg, 1e9);
  closeWindow(sim);
  return sim;
}

/** time-averaged p² per cell (arbitrary units) */
export const intensity = (sim: ProbeSim): Float64Array => { if (sim.done) return sim.done; const out = new Float64Array(sim.sumSq.length), n = Math.max(1, sim.sumN); for (let i = 0; i < out.length; i++) out[i] = sim.sumSq[i] / n; return out; };

// ---------------------------------------------------------------- probe readouts
export interface Spectrum { freqs: number[]; mags: number[]; peak: number }

/**
 * Discrete Fourier transform magnitude of the last N samples (Hann window), evaluated at `bins` frequencies from 0 to
 * fMax; the peak is refined by fitting a parabola through the largest bin and its neighbours.
 */
export function spectrum(samples: number[], dt: number, fMax: number, bins = 240): Spectrum {
  const N = samples.length;
  const freqs: number[] = [], mags: number[] = [];
  if (N < 4) return { freqs, mags, peak: NaN };
  const mean = samples.reduce((a, b) => a + b, 0) / N;
  const wv = samples.map((v, i) => (v - mean) * 0.5 * (1 - Math.cos((TAU * i) / (N - 1))));
  for (let b = 0; b <= bins; b++) {
    const f = (b / bins) * fMax;
    let re = 0, im = 0;
    for (let i = 0; i < N; i++) { const ph = TAU * f * i * dt; re += wv[i] * Math.cos(ph); im -= wv[i] * Math.sin(ph); }
    freqs.push(f); mags.push((2 * Math.hypot(re, im)) / N);
  }
  let k = 1;
  for (let b = 1; b < mags.length; b++) if (mags[b] > mags[k]) k = b;
  let peak = freqs[k];
  if (k > 0 && k < mags.length - 1) {
    const y0 = mags[k - 1], y1 = mags[k], y2 = mags[k + 1], den = y0 - 2 * y1 + y2;
    if (den !== 0) peak = freqs[k] + (0.5 * (y0 - y2) / den) * (fMax / bins);
  }
  return { freqs, mags, peak };
}

/** The last `periods` source periods of the probe trace (fewer if the run is shorter). */
export function recentTrace(sim: ProbeSim, periods: number): number[] {
  const n = Math.min(sim.trace.length, Math.round(periods / sim.phys.f / sim.s.dt));
  return sim.trace.slice(sim.trace.length - n);
}

export interface ProbeReadout {
  /** largest |p| over the last two periods (arb.) */
  amplitude: number;
  /** time-averaged p² at the probe relative to the free-field value at the same distance is NOT computed: arb. units */
  meanSquare: number;
  /** dominant frequency of the last 8 periods of the trace (Hz) */
  dominant: number;
  spectrum: Spectrum;
  /** path difference to the two slit centres |r₁ − r₂| and the same in wavelengths (two slits only) */
  pathDiff: number | null;
  pathDiffLambda: number | null;
  /** the probe sits in an obstacle cell */
  blocked: boolean;
}

export function probeReadout(sim: ProbeSim): ProbeReadout {
  const last2 = recentTrace(sim, 2), last8 = recentTrace(sim, 8);
  const amplitude = last2.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const meanSquare = last2.reduce((m, v) => m + v * v, 0) / Math.max(1, last2.length);
  const spec = spectrum(last8, sim.s.dt, 3 * sim.phys.f);
  const Lx = sim.s.nx * sim.s.dx, Ly = sim.s.ny * sim.s.dy;
  const qx = sim.cfg.qx * Lx, qy = sim.cfg.qy * Ly;
  let pathDiff: number | null = null;
  if (sim.slits.length === 2) pathDiff = Math.abs(Math.hypot(qx - sim.slits[0][0], qy - sim.slits[0][1]) - Math.hypot(qx - sim.slits[1][0], qy - sim.slits[1][1]));
  return { amplitude, meanSquare, dominant: spec.peak, spectrum: spec, pathDiff, pathDiffLambda: pathDiff !== null && sim.phys.lambda ? pathDiff / sim.phys.lambda : null, blocked: sim.solid[sim.probe] === 1 };
}

/**
 * Wavelength measured in the computed field: mean spacing of successive upward zero crossings of the instantaneous
 * field along the emitter's row, on the side where more crossings fit, from ¾ wavelength out until an obstacle or the
 * last 3 cells before the edge. Null when fewer than two crossings fit.
 */
export function measuredWavelength(sim: ProbeSim): number | null {
  const { s } = sim;
  if (sim.src < 0) return null;
  const j = Math.floor(sim.src / s.nx), i0 = sim.src % s.nx;
  const lamCells = (sim.phys.lambda ?? 0) / s.dx;
  const crossings = (dir: 1 | -1) => {
    const xs: number[] = [];
    let prev = NaN;
    for (let i = i0 + dir * Math.ceil(0.75 * lamCells); i >= 3 && i < s.nx - 3; i += dir) {
      const k = j * s.nx + i;
      if (sim.solid[k]) break;
      const v = s.p[k];
      if (Number.isFinite(prev) && prev < 0 && v >= 0) xs.push((i - dir + dir * (prev / (prev - v))) * s.dx);
      prev = v;
    }
    return xs;
  };
  const a = crossings(1), b = crossings(-1), xs = a.length >= b.length ? a : b;
  if (xs.length < 2) return null;
  return Math.abs(xs[xs.length - 1] - xs[0]) / (xs.length - 1);
}

/** Angles (rad) of the intensity maxima d sin θ = mλ for two slits a distance d apart, |m| ≤ … while |sin θ| ≤ 1. */
export function slitMaximaAngles(d: number, lambda: number): { m: number; theta: number }[] {
  const out: { m: number; theta: number }[] = [];
  for (let m = -Math.floor(d / lambda); m <= Math.floor(d / lambda); m++) out.push({ m, theta: Math.asin((m * lambda) / d) });
  return out;
}

/** Downsample a grid field to at most w × h values (block means; obstacle cells excluded). */
export function downsample(sim: ProbeSim, values: Float64Array, w: number, h: number): { w: number; h: number; v: Float64Array; solid: Uint8Array } {
  const { nx, ny } = sim.s;
  const W = Math.min(w, nx), H = Math.min(h, ny);
  const v = new Float64Array(W * H), solid = new Uint8Array(W * H);
  for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) {
    const i0 = Math.floor((a * nx) / W), i1 = Math.max(i0 + 1, Math.floor(((a + 1) * nx) / W));
    const j0 = Math.floor((b * ny) / H), j1 = Math.max(j0 + 1, Math.floor(((b + 1) * ny) / H));
    let sum = 0, n = 0, sol = 0;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = j * nx + i; if (sim.solid[k]) sol++; else { sum += values[k]; n++; } }
    v[b * W + a] = n ? sum / n : 0;
    solid[b * W + a] = sol * 2 > (i1 - i0) * (j1 - j0) ? 1 : 0;
  }
  return { w: W, h: H, v, solid };
}

/** Obstacle rectangles in plane fractions (x0, y0, x1, y1), drawn with the same sizes buildObstacle uses. */
export function obstacleRects(sim: ProbeSim): [number, number, number, number][] {
  const c = sim.cfg, P = PLANE[c.preset], Lx = sim.s.nx * sim.s.dx, Ly = sim.s.ny * sim.s.dy;
  if (c.obstacle === 'none') return [];
  const thick = Math.max(2 * sim.s.dx, 0.012 * Lx) / Lx;
  if (c.obstacle === 'block') {
    const h = (c.bh * P.toM) / Ly, w = Math.max(thick, 0.05);
    return [[c.ox - w / 2, c.oy - h / 2, c.ox + w / 2, c.oy + h / 2]];
  }
  const a = (c.sw * P.toM) / Ly, d = (c.sd * P.toM) / Ly;
  const centres = c.obstacle === 'slit1' ? [c.oy] : [c.oy - d / 2, c.oy + d / 2];
  const edges = [0, ...centres.flatMap((y) => [y - a / 2, y + a / 2]), 1];
  const out: [number, number, number, number][] = [];
  for (let i = 0; i + 1 < edges.length; i += 2) if (edges[i + 1] > edges[i]) out.push([c.ox - thick / 2, Math.max(0, edges[i]), c.ox + thick / 2, Math.min(1, edges[i + 1])]);
  return out;
}

/** A robust display scale: the 98th percentile of |v| (so the source cell does not set the scale). */
export function displayScale(v: Float64Array): number {
  const a = Array.from(v, Math.abs).sort((x, y) => x - y);
  return a[Math.floor(0.98 * (a.length - 1))] || 1e-30;
}
