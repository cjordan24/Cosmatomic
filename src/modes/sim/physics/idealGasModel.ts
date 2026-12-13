/**
 * Ideal gas in a piston cylinder: P·V = n·R·T, with R = N_A·k_B (exact since the 2019 SI redefinition;
 * constants from src/core/constants/constants.ts, CODATA).
 * Kinetic theory: mean translational KE per molecule = (3/2)·k_B·T; v_rms = √(3·R·T / M).
 * Quasi-static processes on n moles: work done BY the gas
 *   isothermal  W = n·R·T·ln(V₂/V₁)
 *   isobaric    W = P·(V₂ − V₁)
 *   isochoric   W = 0
 */
import { CONSTANTS } from '@/core/constants/constants';

export const K_B = CONSTANTS.kB.value;
export const N_A = CONSTANTS.NA.value;
/** molar gas constant, J mol⁻¹ K⁻¹ */
export const R_GAS = K_B * N_A;

export const pressure = (n: number, T: number, V: number) => (n * R_GAS * T) / V;
export const volume = (n: number, T: number, P: number) => (n * R_GAS * T) / P;
export const temperature = (n: number, P: number, V: number) => (P * V) / (n * R_GAS);

export const meanKineticEnergy = (T: number) => 1.5 * K_B * T;
/** M in kg/mol */
export const vRms = (T: number, M: number) => Math.sqrt((3 * R_GAS * T) / M);

export type Held = 'temperature' | 'pressure' | 'volume';

export interface GasState { n: number; T: number; V: number; P: number }

/**
 * Change one variable while holding another fixed; the third follows from PV = nRT.
 * `change` is the variable the user moves; `held` is the one kept constant.
 */
export function applyChange(s: GasState, change: 'T' | 'V' | 'P', value: number, held: Held): GasState {
  const { n } = s;
  if (change === 'V') {
    if (held === 'temperature') return { n, T: s.T, V: value, P: pressure(n, s.T, value) };
    if (held === 'pressure') return { n, P: s.P, V: value, T: temperature(n, s.P, value) };
  }
  if (change === 'T') {
    if (held === 'volume') return { n, V: s.V, T: value, P: pressure(n, value, s.V) };
    if (held === 'pressure') return { n, P: s.P, T: value, V: volume(n, value, s.P) };
  }
  if (change === 'P') {
    if (held === 'temperature') return { n, T: s.T, P: value, V: volume(n, s.T, value) };
    if (held === 'volume') return { n, V: s.V, P: value, T: temperature(n, value, s.V) };
  }
  return s; // the requested change is incompatible with the held variable
}

export function workByGas(held: Held, a: GasState, b: GasState): number {
  if (held === 'temperature') return a.n * R_GAS * a.T * Math.log(b.V / a.V);
  if (held === 'pressure') return a.P * (b.V - a.V);
  return 0;
}

/** Sample a 2-D Maxwell speed for display particles: each velocity component ~ N(0, kT/m). */
export function gaussianPair(rand: () => number): [number, number] {
  const u = Math.max(rand(), 1e-12), v = rand();
  const r = Math.sqrt(-2 * Math.log(u));
  return [r * Math.cos(2 * Math.PI * v), r * Math.sin(2 * Math.PI * v)];
}
