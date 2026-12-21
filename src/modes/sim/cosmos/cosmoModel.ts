/**
 * Friedmann expansion model (Phase 32, Stage 7: dimensions/hidden "dark-energy", time/cosmic "expansion-grid").
 * Pure and deterministic. Textbook arithmetic only; nothing here is a measured value.
 *
 *   H(a) = H₀ E(a),  E(a)² = Ω_m a⁻³ + Ω_k a⁻² + Ω_Λ,  Ω_k = 1 − Ω_m − Ω_Λ   (radiation ignored)
 *   t(a) = ∫₀^a da′ / (a′ H(a′))       cosmic time since a = 0, computed numerically (substitution a = u²)
 *   matter only (Einstein–de Sitter):   t₀ = 2/(3H₀),  a(t) = (t/t₀)^(2/3)
 *   flat ΛCDM closed form:              t₀ = 2/(3H₀√Ω_Λ) · asinh(√(Ω_Λ/Ω_m))
 *   proper distance d = a χ (χ = comoving distance, equal to today's distance);  recession rate v = H(a) d = ȧ χ
 *
 * Units: H₀ in km/s/Mpc; times in Gyr (10⁹ Julian years); distances in Mpc; speeds in km/s.
 * The Hubble time 1/H₀ uses the IAU parsec (exact by IAU 2015 B2) and the Julian year (IAU definition).
 */
import { CONSTANTS, PARSEC_M } from '@/core/constants/constants';

/** kilometres in one megaparsec */
export const MPC_KM = (PARSEC_M * 1e6) / 1e3;
/** seconds in one Gyr (10⁹ Julian years) */
export const GYR_S = CONSTANTS.julianYear.value * 1e9;
/** speed of light in km/s (CODATA, exact) */
export const C_KMS = CONSTANTS.c.value / 1e3;

export interface Cosmo { H0: number; Om: number; OL: number }

/** Hubble time 1/H₀ in Gyr */
export const hubbleTimeGyr = (H0: number) => MPC_KM / H0 / GYR_S;
export const omegaK = (m: Cosmo) => 1 - m.Om - m.OL;
export const E2 = (a: number, m: Cosmo) => m.Om / (a * a * a) + omegaK(m) / (a * a) + m.OL;
/** H(a) in km/s/Mpc */
export const hubbleAt = (a: number, m: Cosmo) => m.H0 * Math.sqrt(Math.max(0, E2(a, m)));

/** integrand of t(a) in the variable u = √a, in units of 1/H₀: 2u² / √(Ω_m + Ω_k u² + Ω_Λ u⁶) (smooth at u = 0) */
const g = (u: number, m: Cosmo) => { const u2 = u * u; return (2 * u2) / Math.sqrt(m.Om + omegaK(m) * u2 + m.OL * u2 * u2 * u2); };

/** Cosmic time t(a) in Gyr, by composite Simpson's rule in u = √a (n even). */
export function ageAt(a: number, m: Cosmo, n = 2000): number {
  if (!(a > 0)) return 0;
  const U = Math.sqrt(a), h = U / n;
  let s = g(0, m) + g(U, m);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(i * h, m);
  return ((s * h) / 3) * hubbleTimeGyr(m.H0);
}
/** Age today (a = 1), Gyr */
export const age0 = (m: Cosmo) => ageAt(1, m);

/** Closed forms used to check the integral */
export const edsAge = (H0: number) => (2 / 3) * hubbleTimeGyr(H0);
export const flatLcdmAge = (H0: number, Om: number) => {
  const OL = 1 - Om;
  return (2 / (3 * Math.sqrt(OL))) * Math.asinh(Math.sqrt(OL / Om)) * hubbleTimeGyr(H0);
};
/** flat ΛCDM a(t), t in Gyr since a = 0 */
export const flatLcdmA = (t: number, H0: number, Om: number) => {
  const OL = 1 - Om;
  return Math.cbrt(Om / OL) * Math.pow(Math.sinh(1.5 * Math.sqrt(OL) * (t / hubbleTimeGyr(H0))), 2 / 3);
};
/** Einstein–de Sitter a(t) = (t/t₀)^(2/3) */
export const edsA = (t: number, H0: number) => (t <= 0 ? 0 : Math.pow(t / edsAge(H0), 2 / 3));

/** A table of (a, t) from a = 0 up to aMax, cumulative trapezoid in u = √a (fine grid), for a(t) look-ups. */
export interface History { a: number[]; t: number[] }
export function history(m: Cosmo, aMax = 3, n = 3000): History {
  const U = Math.sqrt(aMax), h = U / n, tH = hubbleTimeGyr(m.H0);
  const a: number[] = [0], t: number[] = [0];
  let acc = 0, prev = g(0, m);
  for (let i = 1; i <= n; i++) {
    const u = i * h, cur = g(u, m);
    acc += 0.5 * (prev + cur) * h; prev = cur;
    a.push(u * u); t.push(acc * tH);
  }
  return { a, t };
}
/** a at cosmic time t (Gyr) from a history table; clamps to the table's ends */
export function aAtTime(t: number, H: History): number {
  const T = H.t;
  if (t <= 0) return 0;
  if (t >= T[T.length - 1]) return H.a[H.a.length - 1];
  let lo = 0, hi = T.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (T[mid] <= t) lo = mid; else hi = mid; }
  const f = (t - T[lo]) / (T[hi] - T[lo]);
  return H.a[lo] + f * (H.a[hi] - H.a[lo]);
}

/** deceleration parameter q(a) = (Ω_m a⁻³/2 − Ω_Λ)/E(a)²; negative means the expansion speeds up */
export const decel = (a: number, m: Cosmo) => (m.Om / (2 * a * a * a) - m.OL) / E2(a, m);
/** scale factor where the expansion starts to speed up (q = 0), or null when Ω_Λ = 0 */
export const aAccel = (m: Cosmo) => (m.OL > 0 ? Math.cbrt(m.Om / (2 * m.OL)) : null);

/** a comoving lattice of points (Mpc, today's distances), n per side, centred on the origin */
export function lattice(n: number, spacing: number): [number, number, number][] {
  const out: [number, number, number][] = [], h = (n - 1) / 2;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) out.push([(i - h) * spacing, (j - h) * spacing, (k - h) * spacing]);
  return out;
}
export const dist = (p: [number, number, number], q: [number, number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

export interface HubbleRow { index: number; chi: number; d: number; v: number }
/** every other lattice point seen from `observer`: comoving χ, proper d = aχ, recession rate v = H(a)·d */
export function hubbleRows(points: [number, number, number][], observer: number, a: number, m: Cosmo): HubbleRow[] {
  const H = hubbleAt(a, m);
  return points.map((p, index) => { const chi = dist(p, points[observer]); return { index, chi, d: a * chi, v: H * a * chi }; }).filter((r) => r.index !== observer);
}
/** least-squares slope through the origin of v against d (equals H(a) exactly for these rows) */
export const slopeThroughOrigin = (rows: { d: number; v: number }[]) => {
  let sxy = 0, sxx = 0;
  for (const r of rows) { sxy += r.d * r.v; sxx += r.d * r.d; }
  return sxx > 0 ? sxy / sxx : 0;
};
