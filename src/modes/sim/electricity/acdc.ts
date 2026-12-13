/**
 * AC versus DC through a resistor (Johnson, Fundamentals of EE I, §3.11: rms of a sinusoid = amplitude/√2,
 * P_ave = V_rms I_rms cos(φ − θ); for a resistor φ = θ so the power factor is 1).
 *  - DC: constant V, I = V/R, P = V²/R.
 *  - AC: v(t) = V₀ sin(2πft), i(t) = v(t)/R, p(t) = v(t)²/R, ⟨p⟩ = V₀²/(2R) = V_rms²/R.
 * Pure functions, no React.
 */

export type Supply = 'dc' | 'ac';

export interface SupplyParams { kind: Supply; /** DC voltage or AC peak V₀ (V) */ V: number; /** AC frequency (Hz) */ f: number; R: number }

export const acVoltage = (V0: number, f: number, t: number) => V0 * Math.sin(2 * Math.PI * f * t);
export const rms = (peak: number) => peak / Math.SQRT2;

export function voltageAt(p: SupplyParams, t: number): number {
  return p.kind === 'dc' ? p.V : acVoltage(p.V, p.f, t);
}
export const currentAt = (p: SupplyParams, t: number) => voltageAt(p, t) / p.R;
export const powerAt = (p: SupplyParams, t: number) => voltageAt(p, t) ** 2 / p.R;

/** time-averaged power (W): V²/R for DC, V₀²/(2R) for AC */
export const meanPower = (p: SupplyParams) => (p.kind === 'dc' ? p.V ** 2 / p.R : p.V ** 2 / (2 * p.R));

/** numerical mean of g over [t0, t0+T] by the midpoint rule (used by tests to check the analytic rms/mean) */
export function numericMean(g: (t: number) => number, t0: number, T: number, n = 2000): number {
  let s = 0;
  for (let k = 0; k < n; k++) s += g(t0 + ((k + 0.5) / n) * T);
  return s / n;
}

/**
 * Displacement (arbitrary units) of a charge marker along the wire, integrating current over time:
 * x(t) ∝ ∫ i dt. For DC it grows steadily; for AC (starting at t=0) it is (1 − cos 2πft)/(2πf) × V₀/R — the charges
 * oscillate back and forth and make no net progress over a whole cycle. Exact integral, no stepping error.
 */
export function chargeDisplacement(p: SupplyParams, t: number): number {
  if (p.kind === 'dc') return (p.V / p.R) * t;
  const w = 2 * Math.PI * p.f;
  return (p.V / p.R) * (1 - Math.cos(w * t)) / w;
}
