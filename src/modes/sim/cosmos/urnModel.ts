/**
 * Entropy box (Phase 32, Stage 7, time/arrow). Pure and deterministic. Built on the existing Ehrenfest urn model
 * (src/modes/sim/time/entropyModel.ts, the `entropy-urn` sim) by import: every step one particle, chosen at random from
 * the seed, moves to the other half. Boltzmann entropy of "k on the left" is S/k_B = ln C(N, k).
 *
 *   urn      one run from all-left; the configuration (which half each particle is in) at any step
 *   trials   M runs with seeds seed, seed + 1, …; the mean count; how often a run is found back at ≥ X % in one half
 *   reverse  replaying the stored moves backward (returns to the start exactly) versus carrying on forward from the
 *            final state with the same forward rule (does not return)
 */
import { createUrn, equilibriumProbability, lnChoose, maxEntropyOver_k, stepBackward, stepForward } from '@/modes/sim/time/entropyModel';

export { lnChoose, maxEntropyOver_k };
export const entropy = (N: number, k: number) => lnChoose(N, k);

export interface Run { N: number; moves: number[]; counts: number[] }
/** T forward steps from all particles on the left; counts[t] = particles on the left after t steps */
export function runUrn(N: number, seed: number, T: number): Run {
  const u = createUrn(N, seed);
  const counts = [u.nLeft];
  for (let t = 0; t < T; t++) { stepForward(u); counts.push(u.nLeft); }
  return { N, moves: [...u.moves], counts };
}
/** which half each particle is in after the first t moves (true = left), from all-left */
export function configAt(N: number, moves: number[], t: number): boolean[] {
  const left = Array.from({ length: N }, () => true);
  for (let i = 0; i < Math.min(t, moves.length); i++) left[moves[i]] = !left[moves[i]];
  return left;
}

/** M seeded runs: trial j uses seed + j */
export const trials = (N: number, M: number, T: number, seed: number): number[][] => Array.from({ length: M }, (_, j) => runUrn(N, (seed + j) >>> 0, T).counts);
export function meanTrace(traces: number[][]): number[] {
  if (!traces.length) return [];
  return traces[0].map((_, t) => traces.reduce((s, tr) => s + tr[t], 0) / traces.length);
}
/** does count n put at least a fraction X of the particles in one half? (X between 0.5 and 1) */
export const lopsided = (N: number, n: number, X: number) => Math.max(n, N - n) >= Math.ceil(X * N - 1e-9);
/** fraction of trials found at ≥ X in one half at some step from `from` to the end */
export function returnFraction(traces: number[][], N: number, X: number, from: number): number {
  if (!traces.length) return 0;
  return traces.filter((tr) => tr.slice(from).some((n) => lopsided(N, n, X))).length / traces.length;
}
/** fraction of all (trial, step) pairs from `from` on that are at ≥ X in one half */
export function stepFraction(traces: number[][], N: number, X: number, from: number): number {
  let hit = 0, all = 0;
  for (const tr of traces) for (let t = from; t < tr.length; t++) { all++; if (lopsided(N, tr[t], X)) hit++; }
  return all ? hit / all : 0;
}
/** equilibrium (Binomial(N, ½)) probability of finding ≥ X of the particles in one half at one look */
export function equilibriumLopsided(N: number, X: number): number {
  let p = 0;
  for (let n = 0; n <= N; n++) if (lopsided(N, n, X)) p += equilibriumProbability(N, n);
  return Math.min(1, p);
}

export interface Reverse { forward: Run; back: number[]; onward: number[]; onwardMoves: number[] }
/**
 * Run T steps from all-left; then (A) undo the stored moves one at a time, and (B) from the same final state take T more
 * forward steps with fresh random choices. back[s] and onward[s] are the left counts s steps after the turn.
 */
export function reverseRuns(N: number, seed: number, T: number): Reverse {
  const a = createUrn(N, seed);
  for (let t = 0; t < T; t++) stepForward(a);
  const forwardMoves = [...a.moves];
  const counts = [N];
  { const c = createUrn(N, seed); for (let t = 0; t < T; t++) { stepForward(c); counts.push(c.nLeft); } }
  const back = [a.nLeft];
  for (let s = 0; s < T; s++) { stepBackward(a); back.push(a.nLeft); }
  const b = createUrn(N, seed);
  for (let t = 0; t < T; t++) stepForward(b);
  const onward = [b.nLeft];
  for (let s = 0; s < T; s++) { stepForward(b); onward.push(b.nLeft); }
  return { forward: { N, moves: forwardMoves, counts }, back, onward, onwardMoves: b.moves.slice(T) };
}
/** configuration of run A (replaying backward) s steps after the turn */
export const backConfig = (r: Reverse, s: number) => configAt(r.forward.N, r.forward.moves, r.forward.moves.length - s);
/** configuration of run B (carrying on forward) s steps after the turn */
export const onwardConfig = (r: Reverse, s: number) => configAt(r.forward.N, [...r.forward.moves, ...r.onwardMoves], r.forward.moves.length + s);
