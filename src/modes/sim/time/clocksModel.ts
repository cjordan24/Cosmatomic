/**
 * relativistic-clocks (Phase 31, Gate 31B). Pure model: no React.
 *
 * A clock at Schwarzschild radius r around a non-rotating mass, moving tangentially with coordinate speed v, ticks
 * at   dτ/dt = √(1 − r_s/r − v²/c²)   relative to a static clock far away (t). This follows from the Schwarzschild
 * line element dτ² = (1 − r_s/r)dt² − r²dφ²/c² for motion along φ (Carroll 1997, ch. 7; the static case is eq. 7.58,
 * implemented in src/core/physics/relativity.ts as staticTimeRate). For a circular orbit v² = GM/r and the rate
 * becomes √(1 − 3GM/(rc²)), the same as circularOrbit().dTauDt. With v = 0 it is staticTimeRate.
 *
 * The weak-field split shown beside the exact rate, 1 − GM/(rc²) − v²/(2c²), separates the gravitational and the
 * velocity parts; it is used for display only and agrees with the exact rate to second order in GM/(rc²) and v/c.
 */
import { CONSTANTS } from '@/core/constants/constants';
import { schwarzschildRadius, staticTimeRate, lorentzFactor } from '@/core/physics/relativity';

const C = CONSTANTS.c.value, C2 = C * C;
export const SECONDS_PER_DAY = 86_400;

export interface ClockPlace {
  /** distance from the centre of the mass (m) */
  r: number;
  /** tangential speed in the non-rotating frame (m s⁻¹) */
  v: number;
  /** GM of the central mass (m³ s⁻²) */
  gm: number;
}

/** Exact rate dτ/dt relative to a far-away static clock; null inside r_s or when v ≥ local light speed. */
export function clockRate(p: ClockPlace): number | null {
  const x = 1 - schwarzschildRadius(p.gm) / p.r - (p.v * p.v) / C2;
  return x > 0 ? Math.sqrt(x) : null;
}

/** Weak-field parts of 1 − dτ/dt: gravitational GM/(rc²) and kinematic v²/(2c²). */
export function weakFieldParts(p: ClockPlace): { gravity: number; velocity: number } {
  return { gravity: p.gm / (p.r * C2), velocity: (p.v * p.v) / (2 * C2) };
}

/** Speed of a circular orbit at r, √(GM/r) (Newtonian; the coordinate angular speed of a Schwarzschild circular orbit gives the same v = rω). */
export const circularSpeed = (gm: number, r: number) => Math.sqrt(gm / r);

/**
 * How much faster clock `a` runs than clock `b`, in seconds gained per second of `b`'s time:
 * (rate_a / rate_b) − 1. Positive: `a` gains. Null if either rate is undefined.
 */
export function fractionalOffset(a: ClockPlace, b: ClockPlace): number | null {
  const ra = clockRate(a), rb = clockRate(b);
  return ra === null || rb === null ? null : ra / rb - 1;
}

/** Microseconds per day gained by `a` relative to `b` (per day of `b`'s time). */
export function microsecondsPerDay(a: ClockPlace, b: ClockPlace): number | null {
  const f = fractionalOffset(a, b);
  return f === null ? null : f * SECONDS_PER_DAY * 1e6;
}

/** Weak-field split of the a-vs-b offset (µs/day): gravitational and velocity contributions, which sum to ≈ the total. */
export function offsetParts(a: ClockPlace, b: ClockPlace): { gravity: number; velocity: number } {
  const pa = weakFieldParts(a), pb = weakFieldParts(b);
  return { gravity: (pb.gravity - pa.gravity) * SECONDS_PER_DAY * 1e6, velocity: (pb.velocity - pa.velocity) * SECONDS_PER_DAY * 1e6 };
}

/** Special-relativity-only factor for comparison (flat space): γ = 1/√(1 − v²/c²) from the existing core. */
export const gammaOf = (v: number) => lorentzFactor(v);
/** Gravity-only rate, from the existing core (Carroll 7.58). */
export const staticRate = (gm: number, r: number) => staticTimeRate(gm, r);
