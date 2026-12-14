/**
 * Shared statistics for the Phase 31 self-experiments (time reproduction, reaction time, Müller-Lyer). Pure.
 * Results are only ever held in component state: nothing here stores or sends data.
 */

export interface Fit { slope: number; intercept: number; r2: number; n: number }

/** Ordinary least squares y = a + b·x. Needs ≥ 2 distinct x values. */
export function linearFit(xs: number[], ys: number[]): Fit | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return null;
  let sx = 0, sy = 0;
  for (let i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; }
  const mx = sx / n, my = sy / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
  if (sxx === 0) return null;
  const slope = sxy / sxx, intercept = my - slope * mx;
  const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy);
  return { slope, intercept, r2, n };
}

export const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
export function sd(xs: number[]): number {
  if (xs.length < 2) return NaN;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}
/** Coefficient of variation sd/mean (the scalar property predicts it stays roughly constant across durations). */
export const cv = (xs: number[]) => sd(xs) / mean(xs);

/**
 * Central tendency in interval reproduction (Vierordt's law): short targets are over-reproduced and long ones
 * under-reproduced, so the slope of reproduced-vs-target is below 1. The "indifference point" where reproduction
 * equals the target is x = a / (1 − b).
 */
export function indifferencePoint(f: Fit): number | null {
  return f.slope < 1 && f.slope > 0 ? f.intercept / (1 - f.slope) : null;
}

/** Group trials by target value: mean and sd per target, sorted by target. */
export function byTarget(trials: { target: number; value: number }[]): { target: number; mean: number; sd: number; n: number }[] {
  const m = new Map<number, number[]>();
  for (const t of trials) (m.get(t.target) ?? m.set(t.target, []).get(t.target)!).push(t.value);
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([target, v]) => ({ target, mean: mean(v), sd: sd(v), n: v.length }));
}
