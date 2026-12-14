/**
 * clustering-illusion (Phase 31, Gate 31D). Pure, seeded.
 *
 * Complete spatial randomness: n points placed independently and uniformly in a unit square (a binomial point process,
 * the fixed-n form of a Poisson pattern). Its opposite, an "even-looking" pattern, is a jittered grid. The Clark–Evans
 * ratio R = (mean nearest-neighbour distance observed) / (the same mean expected for a random pattern) is < 1 for
 * clustered and > 1 for regular patterns (spatstat clarkevans documentation). The random-pattern expectation is
 * estimated here by Monte Carlo over random patterns of the same n in the same square, so edge effects cancel and no
 * closed-form expression is needed. People tend to see truly random patterns as clustered (Hübner 2022).
 */
import { rng } from '@/modes/sim/time/entropyModel';

export type Pt = [number, number];

export function randomPattern(n: number, seed: number): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => [r(), r()] as Pt);
}

/** jittered grid: one point per cell of a k×k grid (k = ⌈√n⌉), displaced by up to `jitter` of a cell; first n kept */
export function evenPattern(n: number, seed: number, jitter = 0.35): Pt[] {
  const r = rng(seed), k = Math.ceil(Math.sqrt(n)), out: Pt[] = [];
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) out.push([(i + 0.5 + (r() - 0.5) * 2 * jitter * 0.5) / k, (j + 0.5 + (r() - 0.5) * 2 * jitter * 0.5) / k]);
  // shuffle deterministically, then keep n
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out.slice(0, n);
}

export function meanNearestNeighbour(pts: Pt[]): number {
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    let best = Infinity;
    for (let j = 0; j < pts.length; j++) if (j !== i) { const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < best) best = d; }
    sum += best;
  }
  return sum / pts.length;
}

/** Monte Carlo estimate (mean, standard error) of the mean nearest-neighbour distance of n random points in the unit square */
export function randomExpectation(n: number, trials = 200, seed = 99): { mean: number; se: number } {
  const v: number[] = [];
  for (let t = 0; t < trials; t++) v.push(meanNearestNeighbour(randomPattern(n, seed + t * 7919)));
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1));
  return { mean: m, se: sd / Math.sqrt(v.length) };
}

export const clarkEvans = (pts: Pt[], expected: number) => meanNearestNeighbour(pts) / expected;
