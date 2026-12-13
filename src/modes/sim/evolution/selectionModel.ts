/**
 * One-locus, two-allele population genetics (alleles A and a; p = freq(A), q = 1 − p).
 *
 *  Hardy–Weinberg (random mating, no selection/drift/mutation/migration, infinite population):
 *    genotype frequencies AA : Aa : aa = p² : 2pq : q²
 *  Viability selection with relative fitnesses w_AA, w_Aa, w_aa (applied to zygotes, then random mating):
 *    w̄ = p²·w_AA + 2pq·w_Aa + q²·w_aa
 *    p' = (p²·w_AA + p·q·w_Aa) / w̄
 *  Optional genetic drift: Wright–Fisher binomial sampling of 2N gene copies after selection (seeded PRNG).
 */
import { mulberry32 } from '@/core/simulation/random';

export interface Fitness { wAA: number; wAa: number; waa: number }

export const hardyWeinberg = (p: number) => { const q = 1 - p; return { AA: p * p, Aa: 2 * p * q, aa: q * q }; };

export function meanFitness(p: number, w: Fitness): number {
  const g = hardyWeinberg(p);
  return g.AA * w.wAA + g.Aa * w.wAa + g.aa * w.waa;
}

/** Deterministic allele frequency after one generation of selection. */
export function selectOnce(p: number, w: Fitness): number {
  const q = 1 - p;
  const wbar = meanFitness(p, w);
  if (wbar <= 0) return p;
  return (p * p * w.wAA + p * q * w.wAa) / wbar;
}

/** Binomial(n, prob) by direct Bernoulli trials (n is at most a few thousand here). */
export function binomial(n: number, prob: number, rand: () => number): number {
  let k = 0;
  for (let i = 0; i < n; i++) if (rand() < prob) k++;
  return k;
}

/** Wright–Fisher drift: sample 2N gene copies with probability p. */
export const driftOnce = (p: number, N: number, rand: () => number) => binomial(2 * N, p, rand) / (2 * N);

export interface SelectionRun { generation: number; p: number }

/** Run G generations. N = Infinity means no drift (purely deterministic). */
export function runSelection(p0: number, w: Fitness, G: number, N = Infinity, seed = 1): SelectionRun[] {
  const rand = mulberry32(seed);
  const out: SelectionRun[] = [{ generation: 0, p: p0 }];
  let p = p0;
  for (let g = 1; g <= G; g++) {
    p = selectOnce(p, w);
    if (Number.isFinite(N)) p = driftOnce(p, N, rand);
    out.push({ generation: g, p });
  }
  return out;
}

/** Observed genotype counts → chi-square statistic against Hardy–Weinberg expectation (1 d.f.). */
export function hwChiSquare(nAA: number, nAa: number, naa: number): { p: number; chi2: number; expected: [number, number, number] } {
  const n = nAA + nAa + naa;
  const p = (2 * nAA + nAa) / (2 * n);
  const hw = hardyWeinberg(p);
  const expected: [number, number, number] = [hw.AA * n, hw.Aa * n, hw.aa * n];
  const obs = [nAA, nAa, naa];
  const chi2 = obs.reduce((s, o, i) => s + (expected[i] > 0 ? (o - expected[i]) ** 2 / expected[i] : 0), 0);
  return { p, chi2, expected };
}
