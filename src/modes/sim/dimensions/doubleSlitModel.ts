/**
 * electron-double-slit (Phase 31, Gate 31C). Pure, seeded.
 *
 * Electron wavelength from the accelerating voltage V (non-relativistic): λ = h/p = h/√(2 m_e e V) (York notes; de Broglie,
 * Nobel 1929). The relativistic correction p = √(2 m_e eV (1 + eV/(2 m_e c²))) is also offered and labelled.
 * Far-field two-slit intensity (ComPADRE Physlet Quantum Physics §5.4):
 *   I(θ) = I₀ · sinc²(π a sinθ / λ) · cos²(π d sinθ / λ),  a = slit width, d = slit separation.
 * Each electron is detected at ONE point; the probability density of where is proportional to I (Born rule). Detections
 * are sampled one by one from that density, so the pattern only appears as they accumulate.
 * Which-path marking: a fraction f of electrons has its path recorded. For those the two paths no longer interfere and
 * their density is the sum of the two single-slit densities (envelope only); the rest interfere. The fringe visibility
 * is therefore 1 − f. This mixture is the model's simplification of "path information removes interference" (SEP,
 * decoherence); it is not a model of any particular detector.
 */
import { CONSTANTS } from '@/core/constants/constants';
import { rng } from '@/modes/sim/time/entropyModel';

const h = CONSTANTS.h.value, me = CONSTANTS.me.value, e = CONSTANTS.e.value, c = CONSTANTS.c.value;

export function electronWavelength(volts: number, relativistic = false): number {
  const K = e * volts;
  const p = Math.sqrt(2 * me * K * (relativistic ? 1 + K / (2 * me * c * c) : 1));
  return h / p;
}

const sinc = (x: number) => (Math.abs(x) < 1e-12 ? 1 : Math.sin(x) / x);

export interface SlitGeometry { lambda: number; a: number; d: number; L: number }

/** relative intensity on a screen at distance L, position y (m), with which-path fraction f ∈ [0,1] */
export function intensity(y: number, g: SlitGeometry, f = 0): number {
  const s = y / Math.sqrt(y * y + g.L * g.L); // sin θ
  const env = sinc((Math.PI * g.a * s) / g.lambda) ** 2;
  const fringes = Math.cos((Math.PI * g.d * s) / g.lambda) ** 2;
  return env * ((1 - f) * fringes + f * 0.5);
}

/** fringe spacing on the screen in the small-angle limit, λL/d */
export const fringeSpacing = (g: SlitGeometry) => (g.lambda * g.L) / g.d;
/** visibility (Imax − Imin)/(Imax + Imin) of the interference term near the centre: 1 − f */
export const visibility = (f: number) => 1 - f;

/** Inverse-CDF sampler over [-Y, Y] on a fine grid. */
export function makeSampler(g: SlitGeometry, f: number, Y: number, seed: number, bins = 4000) {
  const xs = Array.from({ length: bins }, (_, i) => -Y + ((i + 0.5) / bins) * 2 * Y);
  const cdf: number[] = [];
  let acc = 0;
  for (const x of xs) { acc += intensity(x, g, f); cdf.push(acc); }
  const r = rng(seed);
  return () => {
    const u = r() * acc;
    let lo = 0, hi = bins - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid + 1; else hi = mid; }
    return xs[lo] + (r() - 0.5) * ((2 * Y) / bins);
  };
}
