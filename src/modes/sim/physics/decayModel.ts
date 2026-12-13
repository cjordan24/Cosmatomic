/**
 * Radioactive decay as a stochastic process. Each undecayed nucleus decays in a time step dt with
 * probability 1 − e^(−λ·dt), independently of its age and of the other nuclei.
 * The expectation of the count follows N(t) = N₀·e^(−λt), with λ = ln 2 / T½;
 * the count itself is binomial: Var[N(t)] = N₀·e^(−λt)·(1 − e^(−λt)).
 * The half-life here is a user-chosen number in arbitrary time units, not a particular isotope.
 */
import { mulberry32 } from '@/core/simulation/random';

export const decayConstant = (halfLife: number) => Math.LN2 / halfLife;
export const expectedRemaining = (N0: number, lambda: number, t: number) => N0 * Math.exp(-lambda * t);
export const remainingStdDev = (N0: number, lambda: number, t: number) => {
  const s = Math.exp(-lambda * t);
  return Math.sqrt(N0 * s * (1 - s));
};
export const stepDecayProbability = (lambda: number, dt: number) => 1 - Math.exp(-lambda * dt);

export interface DecayState { /** true = undecayed */ alive: Uint8Array; remaining: number; t: number; rand: () => number }

export function createDecay(N0: number, seed: number): DecayState {
  const alive = new Uint8Array(N0).fill(1);
  return { alive, remaining: N0, t: 0, rand: mulberry32(seed) };
}

/** Advance one step in place; returns the number of decays in this step. */
export function stepDecay(s: DecayState, lambda: number, dt: number): number {
  const pr = stepDecayProbability(lambda, dt);
  let decays = 0;
  for (let i = 0; i < s.alive.length; i++) {
    if (s.alive[i] && s.rand() < pr) { s.alive[i] = 0; decays++; }
  }
  s.remaining -= decays;
  s.t += dt;
  return decays;
}

/** Remaining counts at each step for one seeded run (length steps + 1). */
export function runDecay(N0: number, lambda: number, dt: number, steps: number, seed: number): number[] {
  const s = createDecay(N0, seed);
  const out = [N0];
  for (let k = 0; k < steps; k++) { stepDecay(s, lambda, dt); out.push(s.remaining); }
  return out;
}
