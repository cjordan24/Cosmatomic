/**
 * decoherence-qubit (Phase 31, Gate 31C). Pure, seeded. A two-path (or two-level) system as a 2×2 density matrix
 *   ρ = [[p, c], [c*, 1 − p]],   p = |α|², c = coherence.
 * Born rule (SEP): the probability of an outcome is the squared magnitude of the amplitude. Recombining the two paths
 * with a relative phase φ gives P(bright port) = ½ + |c|·cos(φ + arg c), so the fringe visibility is 2|c|. Decoherence
 * (SEP: suppression of interference by entanglement with the environment) is shown as |c| shrinking while p is
 * unchanged. The exponential shape |c(t)| = |c₀|·e^(−t/τ) is an ILLUSTRATIVE choice (qualitative fidelity): no source
 * read for this simulation gives a decay law, and real decoherence rates depend on the system and environment.
 */
import { rng } from '@/modes/sim/time/entropyModel';

export interface Qubit { p: number; re: number; im: number }

/** equal superposition with relative phase β */
export const superposed = (p = 0.5, beta = 0): Qubit => { const m = Math.sqrt(p * (1 - p)); return { p, re: m * Math.cos(beta), im: m * Math.sin(beta) }; };

export const coherence = (q: Qubit) => Math.hypot(q.re, q.im);
/** purity Tr ρ² = p² + (1−p)² + 2|c|² (1 = pure state, ½ = fully mixed for p = ½) */
export const purity = (q: Qubit) => q.p * q.p + (1 - q.p) ** 2 + 2 * coherence(q) ** 2;

/** probability of the bright port after recombination with phase φ */
export const pBright = (q: Qubit, phi: number) => 0.5 + q.re * Math.cos(phi) - q.im * Math.sin(phi);
/** fringe visibility 2|c| */
export const fringeVisibility = (q: Qubit) => 2 * coherence(q);

/** illustrative dephasing: coherence scaled by e^(−dt/τ), populations untouched */
export function dephase(q: Qubit, dt: number, tau: number): Qubit {
  const k = Math.exp(-dt / tau);
  return { p: q.p, re: q.re * k, im: q.im * k };
}

/** sample n which-port outcomes at phase φ (Born rule), seeded */
export function sampleOutcomes(q: Qubit, phi: number, n: number, seed: number): number {
  const r = rng(seed), pb = pBright(q, phi);
  let bright = 0;
  for (let i = 0; i < n; i++) if (r() < pb) bright++;
  return bright;
}
