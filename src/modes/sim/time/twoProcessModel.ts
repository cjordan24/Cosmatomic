/**
 * circadian-two-process (Phase 31, Gate 31B). Borbély's two-process model of sleep regulation, pure.
 *
 * Process S (homeostatic sleep pressure) rises during wake towards an upper asymptote and falls during sleep towards a
 * lower one, exponentially:  wake  S(t) = 1 − (1 − S₀)·e^(−t/τ_rise)   sleep  S(t) = S₀·e^(−t/τ_fall)
 * Process C (circadian) modulates two thresholds:  H(t) = H₀ + a·C(t),  L(t) = L₀ + a·C(t),  C(t) = sin(2π(t − φ)/24 h).
 * Sleep starts when S reaches H and ends when S falls to L. Time constants, threshold levels and amplitude are model
 * parameters fitted in the literature (cited in the simulation spec); the defaults are those values. The model
 * describes timing tendencies of a typical adult; it is not a prediction for any person.
 */

export interface TwoProcessParams {
  tauRise: number;   // h
  tauFall: number;   // h
  upper: number;     // H₀ (mean upper threshold, S units)
  lower: number;     // L₀ (mean lower threshold)
  amplitude: number; // a (circadian amplitude of both thresholds)
  phase: number;     // φ (h), time of day at which C crosses zero rising
}

export interface TwoProcessPoint { t: number; S: number; H: number; L: number; asleep: boolean }

export const circadian = (t: number, p: TwoProcessParams) => Math.sin((2 * Math.PI * (t - p.phase)) / 24);
export const upperThreshold = (t: number, p: TwoProcessParams) => p.upper + p.amplitude * circadian(t, p);
export const lowerThreshold = (t: number, p: TwoProcessParams) => p.lower + p.amplitude * circadian(t, p);

/**
 * Integrate the model for `hours` from time `t0` (h of day), starting awake with S = S0, step dt (h).
 * `forceAwakeUntil` (h from start) keeps the sleeper awake (sleep deprivation): S keeps rising past H.
 */
export function runTwoProcess(p: TwoProcessParams, opts: { hours: number; t0?: number; S0?: number; dt?: number; forceAwakeUntil?: number }): TwoProcessPoint[] {
  const dt = opts.dt ?? 0.05, t0 = opts.t0 ?? 7;
  let S = opts.S0 ?? p.lower, asleep = false;
  const out: TwoProcessPoint[] = [];
  const rise = Math.exp(-dt / p.tauRise), fall = Math.exp(-dt / p.tauFall);
  for (let k = 0; k * dt <= opts.hours + 1e-9; k++) {
    const t = t0 + k * dt;
    const H = upperThreshold(t, p), L = lowerThreshold(t, p);
    const forced = opts.forceAwakeUntil !== undefined && k * dt < opts.forceAwakeUntil;
    if (!asleep && S >= H && !forced) asleep = true;
    else if (asleep && S <= L) asleep = false;
    out.push({ t, S, H, L, asleep });
    S = asleep ? S * fall : 1 - (1 - S) * rise;
  }
  return out;
}

/** Sleep episodes [start, end] (h) found in a run. */
export function sleepEpisodes(run: TwoProcessPoint[]): [number, number][] {
  const eps: [number, number][] = [];
  let start: number | null = null;
  for (const p of run) {
    if (p.asleep && start === null) start = p.t;
    if (!p.asleep && start !== null) { eps.push([start, p.t]); start = null; }
  }
  if (start !== null) eps.push([start, run[run.length - 1].t]);
  return eps;
}
