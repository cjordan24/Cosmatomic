/**
 * Jet stream from the thermal-wind relation (T-C4). QUALITATIVE, pure model, no React.
 *
 * In pressure coordinates the vertical shear of the geostrophic wind is set by the horizontal temperature gradient:
 *   ∂u_g/∂ln p = (R_d / f) (∂T/∂y)_p          (thermal wind; y northward)
 * Integrated from the surface p₀ with a uniform gradient:
 *   u(p) = u₀ − (R_d / f)(∂T/∂y) ln(p₀/p)
 * Colder air toward the pole (∂T/∂y < 0 in the north, > 0 in the south) gives westerlies that strengthen with
 * height in both hemispheres. The hypsometric equation Δz = (R_d T̄ / g) ln(p₁/p₂) explains why: a warm column is
 * thicker, so pressure surfaces aloft slope down toward the cold side.
 *
 * Simplifications (stated in the view): one uniform meridional gradient through the troposphere; above the
 * tropopause the gradient is reversed by an ADJUSTABLE, ILLUSTRATIVE factor so the wind peaks there; no friction,
 * no curvature, no eddies; the gas constant is the dry-air value of the U.S. Standard Atmosphere 1976.
 */
import { USSA } from '@/core/meteorology/atmosphere';
import { coriolisParam } from '@/core/meteorology/motion';

/** specific gas constant of dry air R* ÷ M (J kg⁻¹ K⁻¹), USSA 1976 */
export const R_DRY = USSA.Rstar / USSA.M0;
export const G0 = USSA.g0;

export interface JetParams {
  /** temperature drop toward the pole across the zone (K); positive = colder poleward */
  deltaT: number;
  /** width of the zone (m) */
  widthM: number;
  /** latitude (degrees, signed: north positive) */
  latDeg: number;
  /** surface pressure (Pa) */
  p0: number;
  /** tropopause pressure (Pa) */
  pTrop: number;
  /** stratospheric gradient as a fraction of the tropospheric one, reversed (0 = none) — illustrative */
  reversal: number;
  /** surface wind (m/s, westerly positive) */
  u0: number;
}

/** Northward temperature gradient ∂T/∂y (K/m) for a poleward drop ΔT across width L in the given hemisphere. */
export const meridionalGradient = (deltaT: number, widthM: number, latDeg: number) => (latDeg >= 0 ? -1 : 1) * (deltaT / widthM);

/** Thermal-wind shear per unit ln p: du/d(ln(p₀/p)) = −(R_d/f) ∂T/∂y  (m/s). */
export function thermalWindShear(dTdy: number, latDeg: number): number {
  const f = coriolisParam(latDeg);
  if (f === 0) return NaN;
  return -(R_DRY / f) * dTdy;
}

/** Zonal geostrophic wind (m/s, + = westerly) at pressure p (Pa). */
export function zonalWind(p: number, q: JetParams): number {
  const shear = thermalWindShear(meridionalGradient(q.deltaT, q.widthM, q.latDeg), q.latDeg);
  const pc = Math.max(p, Number.MIN_VALUE);
  if (pc >= q.pTrop) return q.u0 + shear * Math.log(q.p0 / pc);
  const atTrop = q.u0 + shear * Math.log(q.p0 / q.pTrop);
  return atTrop - q.reversal * shear * Math.log(q.pTrop / pc);
}

/** Wind profile: [ln(p₀/p), u] pairs from p₀ to pTop. */
export function windProfile(q: JetParams, pTop: number, n = 60): { p: number; x: number; u: number }[] {
  const out: { p: number; x: number; u: number }[] = [];
  const L = Math.log(q.p0 / pTop);
  for (let i = 0; i <= n; i++) {
    const x = (L * i) / n, p = q.p0 * Math.exp(-x);
    out.push({ p, x, u: zonalWind(p, q) });
  }
  return out;
}

/** Hypsometric thickness (m) of the layer between p1 > p2 for mean temperature T (K). */
export const thickness = (T: number, p1: number, p2: number) => ((R_DRY * T) / G0) * Math.log(p1 / p2);

/** Level of the maximum wind in a profile (pressure, Pa) and its speed. */
export function jetCore(profile: { p: number; u: number }[]): { p: number; u: number } {
  return profile.reduce((best, s) => (Math.abs(s.u) > Math.abs(best.u) ? s : best), profile[0]);
}
