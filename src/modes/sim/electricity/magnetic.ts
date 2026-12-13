/**
 * Magnetostatics of two ideal geometries (Ellingson, Electromagnetics Vol. 1, §7.5 and §7.6):
 *  - infinitely long straight wire: H = φ̂ I/(2πρ), so in vacuum B = μ₀I/(2πr), circles around the wire,
 *    direction by the right-hand rule (thumb along conventional current, fingers curl along B);
 *  - long, closely wound solenoid (l ≫ a), deep inside: H ≈ ẑ NI/l, so B = μ₀nI with n = N/l; ends and outside ignored.
 * μ₀ is derived from the CODATA constants as 1/(ε₀c²) (since the 2019 SI it is measured, not exact).
 */
import { CONSTANTS } from '@/core/constants/constants';

/** vacuum magnetic permeability (N A⁻² = T m A⁻¹), μ₀ = 1/(ε₀c²) */
export const MU0 = 1 / (CONSTANTS.eps0.value * CONSTANTS.c.value ** 2);

/** |B| (T) at perpendicular distance r (m) from an infinitely long straight wire carrying I (A); r > 0 */
export function wireB(I: number, r: number): number {
  if (!(r > 0)) throw new Error('r must be > 0');
  return (MU0 * Math.abs(I)) / (2 * Math.PI * r);
}

/**
 * Field vector (Bx, By) in the cross-section plane at (x, y) (m) for a wire along z through the origin.
 * I > 0 means conventional current out of the page (+z); B = μ₀I/(2πr) φ̂, φ̂ = (−y, x)/r (counter-clockwise seen from +z).
 */
export function wireBVector(I: number, x: number, y: number): [number, number] {
  const r2 = x * x + y * y;
  if (r2 === 0) return [0, 0];
  const k = (MU0 * I) / (2 * Math.PI * r2);
  return [-y * k, x * k];
}

/** |B| (T) deep inside an ideal long solenoid: B = μ₀ n I, n in turns per metre */
export const solenoidB = (nPerM: number, I: number) => MU0 * nPerM * Math.abs(I);

/** turns per metre from total turns N and length l (m) */
export const turnsPerMetre = (N: number, l: number) => N / l;

/** tesla → microtesla, for display */
export const toMicroTesla = (B: number) => B * 1e6;
