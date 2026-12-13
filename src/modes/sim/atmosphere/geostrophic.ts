/**
 * Geostrophic wind (T-C4). Pure model, no React.
 *
 * A parcel feels a constant pressure-gradient force per unit mass G = −∇p/ρ, the Coriolis acceleration
 * −f k̂ × v with f = 2Ω sin φ (core/meteorology/motion.ts, Humphreys 1920) and, optionally, a linear drag −k v
 * standing in for surface friction:
 *   du/dt = Gx + f v − k u,   dv/dt = Gy − f u − k v
 * Written as W = u + i v this is dW/dt = G − (k + i f) W, whose exact solution for constant G is
 *   W(t) = W∞ + (W₀ − W∞) e^{−(k + i f) t},   W∞ = G / (k + i f)
 * so stepping is exact (no integration error). With k = 0, |W∞| = |∇p|/(ρ|f|) — the geostrophic speed — and the
 * wind blows parallel to the isobars with low pressure on the left in the north, on the right in the south.
 * With k > 0 the steady wind crosses the isobars toward low pressure at angle atan(k/|f|).
 *
 * Educational demonstration, not a forecast: straight isobars, uniform gradient, one parcel, linear drag.
 */
import { coriolisParam } from '@/core/meteorology/motion';
import { standardAtmosphere } from '@/core/meteorology/atmosphere';

/** sea-level density of the U.S. Standard Atmosphere 1976 (kg/m³) */
export const RHO_SEA_LEVEL = standardAtmosphere(0).rho;
/** density at 5.5 km in the U.S. Standard Atmosphere 1976 (kg/m³) — roughly the 500 hPa level there */
export const RHO_5500M = standardAtmosphere(5500).rho;

export { coriolisParam };

/** Geostrophic speed |∇p|/(ρ|f|) in m/s. `dpPa` is the pressure difference across `dnM` metres. Infinity when f = 0. */
export function geostrophicSpeed(dpPa: number, dnM: number, rho: number, latDeg: number): number {
  const f = Math.abs(coriolisParam(latDeg));
  if (f === 0) return Infinity;
  return Math.abs(dpPa / dnM) / (rho * f);
}

/** Magnitude of the pressure-gradient acceleration |∇p|/ρ (m/s²). */
export const pgfAccel = (dpPa: number, dnM: number, rho: number) => Math.abs(dpPa / dnM) / rho;

/** Inertial period 2π/|f| (s). */
export const inertialPeriod = (latDeg: number) => (2 * Math.PI) / Math.abs(coriolisParam(latDeg));

/** Steady (balanced) velocity W∞ = G/(k + i f) for acceleration G = (gx, gy), Coriolis f and drag k (s⁻¹). */
export function balancedVelocity(gx: number, gy: number, f: number, k: number): [number, number] {
  const d = k * k + f * f;
  if (d === 0) return [Infinity, Infinity];
  return [(gx * k + gy * f) / d, (gy * k - gx * f) / d];
}

/** Steady-state angle between the wind and the isobars (degrees), toward low pressure: atan(k/|f|). */
export const crossIsobarAngle = (f: number, k: number) => (Math.atan2(Math.abs(k), Math.abs(f)) * 180) / Math.PI;

export interface Parcel { x: number; y: number; u: number; v: number }

/**
 * Exact step of the linear system over dt (s). Position is integrated exactly too:
 *   ∫W dt = W∞ dt + (W − W∞)(1 − e^{−(k+if)dt})/(k + i f)
 */
export function stepParcel(p: Parcel, gx: number, gy: number, f: number, k: number, dt: number): Parcel {
  const [ux, vx] = balancedVelocity(gx, gy, f, k);
  // e^{−(k + i f) dt} = e^{−k dt}(cos f dt − i sin f dt)
  const ek = Math.exp(-k * dt), c = Math.cos(f * dt), s = Math.sin(f * dt);
  const er = ek * c, ei = -ek * s;
  const dr = p.u - ux, di = p.v - vx;
  // new velocity = W∞ + (W − W∞)·E
  const u = ux + dr * er - di * ei;
  const v = vx + dr * ei + di * er;
  // (1 − E)/(k + i f)
  const nr = 1 - er, ni = -ei, den = k * k + f * f;
  const qr = (nr * k + ni * f) / den, qi = (ni * k - nr * f) / den;
  const x = p.x + ux * dt + (dr * qr - di * qi);
  const y = p.y + vx * dt + (dr * qi + di * qr);
  return { x, y, u, v };
}

/**
 * The sim's geometry: isobars run west–east (along x); low pressure lies to the north (+y). The pressure-gradient
 * acceleration therefore points north: G = (0, |∇p|/ρ).
 */
export function pgfVector(dpPa: number, dnM: number, rho: number): [number, number] {
  return [0, pgfAccel(dpPa, dnM, rho)];
}

/** Coriolis acceleration −f k̂ × v = (f v, −f u) (m/s²). */
export const coriolisVector = (u: number, v: number, f: number): [number, number] => [f * v, -f * u];

/** Angle of the velocity from the isobars (degrees); positive = toward low pressure (north). */
export const angleToIsobars = (u: number, v: number) => (Math.atan2(v, Math.abs(u)) * 180) / Math.PI;
