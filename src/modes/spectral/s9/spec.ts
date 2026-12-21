/**
 * Phase 32, Stage 9 (spectral): a small scene description shared by every spectral route's 3D view.
 *
 * Builders (builders.ts) turn a route's EXISTING model into layers inside a unit box (x, y, z each 0…1, y up). The 3D
 * renderer (S9Scene3D.tsx) and the 2D SVG fallback (S9Fallback in S9Panel.tsx) both draw the same layers, so the two
 * renderers always show the same state. No physics here: only placement and colour.
 */
export type V3 = [number, number, number];

/** a height field over x (columns) × z (rows); v in 0…1 (or −1…1 when signed), row-major, nz rows of nx */
export interface SurfaceLayer { kind: 'surface'; nx: number; nz: number; v: number[]; signed?: boolean }
export interface CurveLayer { kind: 'curve'; pts: V3[]; color: string; label?: string; width?: number }
export interface BarsLayer { kind: 'bars'; bars: { at: [number, number]; h: number; color: string; size?: number; label?: string }[] }
export interface PointLayer { kind: 'point'; at: V3; color: string; label?: string; r?: number }
/** a closed surface r(θ, φ) around the box centre (r 0…1 of the half-box); nT rows (θ 0…π) of nP (φ 0…2π) */
export interface RadialLayer { kind: 'radial'; nT: number; nP: number; r: number[]; color: string; opacity?: number }
export type Layer = SurfaceLayer | CurveLayer | BarsLayer | PointLayer | RadialLayer;

export interface S9Spec { layers: Layer[]; /** names of the x, y (up) and z axes, with units */ axes: [string, string, string] }
export interface S9Readout { label: string; value: number; text: string }
export interface S9Result { spec: S9Spec; readout: S9Readout; description: string }

export const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 0);
/** position of v on a linear axis lo…hi, clamped to 0…1 */
export const lin = (v: number, lo: number, hi: number) => clamp01((v - lo) / (hi - lo));
/** position of v on a log axis lo…hi (both > 0), clamped to 0…1 */
export const logPos = (v: number, lo: number, hi: number) => (v > 0 ? clamp01(Math.log10(v / lo) / Math.log10(hi / lo)) : 0);
/** n evenly spaced values lo…hi inclusive */
export const span = (lo: number, hi: number, n: number) => Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / Math.max(1, n - 1));
export const logSpan = (lo: number, hi: number, n: number) => span(Math.log10(lo), Math.log10(hi), n).map((e) => 10 ** e);

/** sample f(x, z) on an nx × nz grid of unit coordinates and normalise to 0…1 by the maximum (or −1…1 when signed) */
export function surfaceOf(nx: number, nz: number, f: (u: number, w: number) => number, signed = false, scale?: number): SurfaceLayer {
  const v: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) v.push(f(i / (nx - 1), j / (nz - 1)));
  const finite = v.filter(Number.isFinite);
  const m = scale ?? (signed ? Math.max(1e-300, ...finite.map(Math.abs)) : Math.max(1e-300, ...finite));
  return { kind: 'surface', nx, nz, v: v.map((x) => (Number.isFinite(x) ? (signed ? Math.max(-1, Math.min(1, x / m)) : clamp01(x / m)) : 0)), signed };
}

/** the value of a surface at unit coordinates (nearest sample) */
export const surfaceAt = (s: SurfaceLayer, u: number, w: number) => s.v[Math.round(clamp01(w) * (s.nz - 1)) * s.nx + Math.round(clamp01(u) * (s.nx - 1))];

/** a sampled curve y = f(x) at depth z, mapped to the unit box with y normalised by `yMax` */
export function curveOf(xs: number[], ys: number[], z: number, xPos: (x: number) => number, yMax: number, color: string, label?: string): CurveLayer {
  return { kind: 'curve', pts: xs.map((x, i) => [xPos(x), clamp01(ys[i] / yMax), z] as V3), color, label };
}

/** colour of a 0…1 height (dark blue → cyan → yellow) or a −1…1 signed value (blue → grey → red), as [r, g, b] 0…1 */
export function heightColour(t: number, signed = false): [number, number, number] {
  if (signed) {
    const a = Math.max(-1, Math.min(1, t));
    return a >= 0 ? [0.35 + 0.65 * a, 0.35 + 0.1 * a, 0.4 - 0.25 * a] : [0.35 + 0.05 * a, 0.35 - 0.05 * a, 0.4 - 0.6 * a];
  }
  const x = clamp01(t);
  return x < 0.5 ? [0.08, 0.15 + 1.4 * x * 0.6, 0.35 + x * 0.9] : [0.08 + (x - 0.5) * 1.8, 0.57 + (x - 0.5) * 0.7, 0.8 - (x - 0.5) * 1.2];
}
export const rgbCss = ([r, g, b]: [number, number, number]) => `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;

/** unit box → scene coordinates: x −2…2, y 0…1.5, z −1.5…1.5 */
export const toScene = ([x, y, z]: V3): V3 => [(x - 0.5) * 4, y * 1.5, (z - 0.5) * 3];

/**
 * 2D projection for the fallback drawing. With a surface layer the picture is a top view (x right, z down); otherwise an
 * oblique front view (x right, y up, z drawn as a small shift up and right). Returns SVG coordinates in a W × H box.
 */
export function project(p: V3, topView: boolean, W = 320, H = 200): [number, number] {
  const [x, y, z] = p, pad = 12;
  if (topView) return [pad + x * (W - 2 * pad), pad + z * (H - 2 * pad)];
  const ox = 0.18, oy = 0.18;
  return [pad + ((x + ox * z) / (1 + ox)) * (W - 2 * pad), H - pad - ((y + oy * z) / (1 + oy)) * (H - 2 * pad)];
}
