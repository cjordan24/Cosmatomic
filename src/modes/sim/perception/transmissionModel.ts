/**
 * cultural-transmission (Phase 31, Gate 31D). Pure, seeded.
 *
 * Frequency-dependent copying (Boyd & Richerson's conformity model as given by Denton et al. 2020/2021, PNAS):
 *   p′ = p + D·p(1 − p)(2p − 1),   −2 < D < 1
 * D = 0 is unbiased (random) copying: each learner adopts the variant with probability equal to its frequency.
 * D > 0 conformist (the majority variant is over-adopted), D < 0 anti-conformist.
 * In a finite population of N learners each learner adopts independently with probability p′ (binomial sampling), so
 * chance alone moves frequencies (drift); with N = ∞ the recursion is deterministic.
 */
import { rng } from '@/modes/sim/time/entropyModel';

export const nextExpected = (p: number, D: number) => p + D * p * (1 - p) * (2 * p - 1);

/** one generation: deterministic when N is Infinity, otherwise binomial sampling of N learners */
export function nextGeneration(p: number, D: number, N: number, rand: () => number): number {
  const q = Math.min(1, Math.max(0, nextExpected(p, D)));
  if (!Number.isFinite(N)) return q;
  let k = 0;
  for (let i = 0; i < N; i++) if (rand() < q) k++;
  return k / N;
}

/** trajectories for several populations from the same start, seeded */
export function runPopulations(p0: number, D: number, N: number, generations: number, populations: number, seed: number): number[][] {
  const out: number[][] = [];
  for (let k = 0; k < populations; k++) {
    const r = rng(seed + 101 * k);
    const path = [p0];
    let p = p0;
    for (let g = 0; g < generations; g++) { p = nextGeneration(p, D, N, r); path.push(p); }
    out.push(path);
  }
  return out;
}
