/**
 * entropy-urn (Phase 31, Gate 31B). The Ehrenfest urn ("dog–flea") model, pure and seeded.
 *
 * N labelled particles in two halves of a box. Each step one particle, chosen uniformly at random, moves to the other
 * half. The rule is the same forwards and backwards, yet starting from all particles on the left the count relaxes
 * towards N/2 and stays near it. Boltzmann's entropy of the macrostate "n on the left" is S = k ln W with
 * W = C(N, n) microstates. Expected relaxation: ⟨n_t⟩ − N/2 = (n₀ − N/2)(1 − 2/N)^t (each step the expected count moves by
 * (N − 2n)/N, which follows from the update rule). The stationary distribution of n is Binomial(N, ½) (Lancaster
 * MATH332 notes). Recurrence to the starting state is guaranteed but takes far longer than the run (SEP, qualitative);
 * no recurrence time is computed here because no readable source for Kac's formula was found (research gap).
 * Reversing the recorded moves retraces the history exactly: the microscopic rule is reversible.
 */

/** mulberry32: small seeded PRNG so runs are reproducible */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** ln C(N, n), exact summation (N up to a few thousand) */
export function lnChoose(N: number, n: number): number {
  if (n < 0 || n > N) return -Infinity;
  const k = Math.min(n, N - n);
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.log((N - k + i) / i);
  return s;
}

/** Entropy of macrostate n in units of k_B: S/k = ln C(N, n). */
export const entropyOver_k = (N: number, n: number) => lnChoose(N, n);
/** Maximum entropy (n = N/2, rounded down). */
export const maxEntropyOver_k = (N: number) => lnChoose(N, Math.floor(N / 2));

/** Expected number on the left after t steps from n0. */
export const expectedLeft = (N: number, n0: number, t: number) => N / 2 + (n0 - N / 2) * Math.pow(1 - 2 / N, t);

/** Stationary (equilibrium) probability of macrostate n: C(N, n) / 2^N (Binomial(N, ½)). */
export const equilibriumProbability = (N: number, n: number) => Math.exp(lnChoose(N, n) - N * Math.LN2);

export interface UrnState { N: number; left: boolean[]; nLeft: number; t: number; moves: number[]; rand: () => number }

export function createUrn(N: number, seed: number, nLeft = N): UrnState {
  const left = Array.from({ length: N }, (_, i) => i < nLeft);
  return { N, left, nLeft, t: 0, moves: [], rand: rng(seed) };
}

/** One forward step: a random particle switches sides. */
export function stepForward(s: UrnState): void {
  const i = Math.floor(s.rand() * s.N);
  s.left[i] = !s.left[i];
  s.nLeft += s.left[i] ? 1 : -1;
  s.moves.push(i);
  s.t++;
}

/** Undo the last recorded move (exact time reversal of the history). Returns false at the start. */
export function stepBackward(s: UrnState): boolean {
  const i = s.moves.pop();
  if (i === undefined) return false;
  s.left[i] = !s.left[i];
  s.nLeft += s.left[i] ? 1 : -1;
  s.t--;
  return true;
}
