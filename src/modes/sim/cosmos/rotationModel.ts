/**
 * Rotation-curve disk (Phase 32, Stage 7, dimensions/hidden "dark-matter"). Pure and deterministic.
 *
 * Reuses the Cosmic dark-matter explorer's galaxy module (src/modes/cosmic/galaxies/galaxies.ts) without changing it:
 * the SPARC rotation curves (Lelli, McGaugh & Schombert 2016), the baryonic speed V_bar from SPARC's gas, disc and
 * bulge mass models, and its least-squares NFW halo fit. Two model curves are compared with the SAME observed points:
 *   visible mass only        V_pred(R) = V_bar(R)
 *   visible + inferred halo  V_pred(R) = √(V_bar(R)² + V_NFW(R)²)   (halo fitted to the observed curve)
 * Stars in the drawn disk move on circles at the model speed; a row of gold beads moves at the observed speed.
 */
import { mulberry32 } from '@/core/simulation/random';
import { CONSTANTS, PARSEC_M } from '@/core/constants/constants';
import { UPSILON_DEFAULT, fitNFW, vBar, vNFW, type CurvePoint, type HaloFit } from '@/modes/cosmic/galaxies/galaxies';

/** galaxies offered (SPARC names, quality flag 1 or 2) */
export const GALAXIES = ['NGC3198', 'NGC2403', 'NGC6503', 'DDO154'] as const;
export type GalaxyName = (typeof GALAXIES)[number];
export type MassModel = 'visible' | 'halo';
export const MODEL_LABEL: Record<MassModel, string> = { visible: 'Visible mass only', halo: 'Visible + inferred halo' };
export { UPSILON_DEFAULT };

/** kiloparsecs travelled in one Myr at 1 km/s (IAU parsec, Julian year) */
export const KPC_PER_MYR_PER_KMS = (1e3 * 1e6 * CONSTANTS.julianYear.value) / (PARSEC_M * 1e3);

/** linear interpolation of f over the curve's radii; clamps outside the measured range */
export function interpCurve(curve: CurvePoint[], R: number, f: (p: CurvePoint) => number): number {
  if (R <= curve[0][0]) return f(curve[0]);
  const last = curve[curve.length - 1];
  if (R >= last[0]) return f(last);
  for (let i = 1; i < curve.length; i++) {
    const p = curve[i - 1], q = curve[i];
    if (R <= q[0]) { const w = (R - p[0]) / (q[0] - p[0]); return f(p) + w * (f(q) - f(p)); }
  }
  return f(last);
}

export interface Speeds { R: number; obs: number; err: number; pred: number }
/** observed and predicted speed (km/s) at radius R (kpc) */
export function speedsAt(curve: CurvePoint[], R: number, model: MassModel, upsDisk: number, upsBul: number, fit: HaloFit | null): Speeds {
  const obs = interpCurve(curve, R, (p) => p[1]);
  const err = interpCurve(curve, R, (p) => p[2]);
  const bar = interpCurve(curve, R, (p) => vBar(p, upsDisk, upsBul));
  const pred = model === 'halo' && fit ? Math.sqrt(Math.max(0, Math.sign(bar) * bar * bar + vNFW(R, fit.V200, fit.c) ** 2)) : Math.max(0, bar);
  return { R, obs, err, pred };
}

/** angular speed (rad per Myr) of a circular orbit at speed v (km/s) and radius R (kpc) */
export const omega = (v: number, R: number) => (R > 0 ? (v * KPC_PER_MYR_PER_KMS) / R : 0);
/** orbital period (Myr) */
export const periodMyr = (v: number, R: number) => (v > 0 ? (2 * Math.PI * R) / (v * KPC_PER_MYR_PER_KMS) : Infinity);
/** mass discrepancy V_obs²/V_pred² (how much more gravity the observed speed needs than the model supplies) */
export const discrepancy = (s: Speeds) => (s.pred > 0 ? (s.obs * s.obs) / (s.pred * s.pred) : Infinity);

export interface Star { R: number; theta0: number; z: number }
/** seeded star positions spread over the measured radii (more stars further out, as on a disc of equal area) */
export function makeStars(curve: CurvePoint[], n: number, seed: number): Star[] {
  const rnd = mulberry32(seed);
  const r0 = curve[0][0], r1 = curve[curve.length - 1][0];
  return Array.from({ length: n }, () => ({ R: Math.sqrt(r0 * r0 + rnd() * (r1 * r1 - r0 * r0)), theta0: rnd() * 2 * Math.PI, z: (rnd() - 0.5) * 0.04 * r1 }));
}

/** the halo fit with Υ held fixed (the explorer's fitNFW) */
export const fitHalo = (curve: CurvePoint[], upsDisk: number, upsBul: number) => fitNFW(curve, upsDisk, upsBul);

/** Σ((V_obs − V_pred)/e_V)² over the measured points, for one model */
export function chi2(curve: CurvePoint[], model: MassModel, upsDisk: number, upsBul: number, fit: HaloFit | null): number {
  let s = 0;
  for (const p of curve) { const sp = speedsAt(curve, p[0], model, upsDisk, upsBul, fit); s += ((p[1] - sp.pred) / p[2]) ** 2; }
  return s;
}
