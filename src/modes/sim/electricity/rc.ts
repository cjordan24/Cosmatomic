/**
 * Series RC circuit driven by an ideal DC source (Johnson, Fundamentals of EE I, §3.8: RC dv/dt + v = v_in, i = C dv/dt).
 * For a constant source V_s the solution is v(t) = V_s + (v(0) − V_s) e^{−t/τ}, τ = RC:
 *  - charging from 0:  v = V_s(1 − e^{−t/τ}), i = (V_s/R) e^{−t/τ};
 *  - discharging (V_s = 0) from V₀: v = V₀ e^{−t/τ}, i = −(V₀/R) e^{−t/τ}.
 * stepRC advances with the exact exponential update, so a stepped run matches the analytic curve at every step.
 */

export type RCMode = 'charge' | 'discharge';

export interface RCParams { R: number; C: number; Vs: number }
export interface RCState { t: number; vC: number; mode: RCMode }

export const tau = (R: number, C: number) => R * C;

/** source voltage seen by the RC pair: Vs while charging, 0 (switch to the short) while discharging */
export const drive = (p: RCParams, mode: RCMode) => (mode === 'charge' ? p.Vs : 0);

/** analytic capacitor voltage after time t from initial v0 */
export function vAnalytic(p: RCParams, mode: RCMode, v0: number, t: number): number {
  const Vin = drive(p, mode);
  return Vin + (v0 - Vin) * Math.exp(-t / tau(p.R, p.C));
}

/** loop current (A), positive in the charging direction */
export const current = (p: RCParams, mode: RCMode, vC: number) => (drive(p, mode) - vC) / p.R;

/** exact one-step update of RC dv/dt + v = V_in with constant V_in */
export function stepRC(p: RCParams, s: RCState, dt: number): RCState {
  const Vin = drive(p, s.mode);
  const vC = Vin + (s.vC - Vin) * Math.exp(-dt / tau(p.R, p.C));
  return { t: s.t + dt, vC, mode: s.mode };
}

/** forward-Euler step of the same ODE (shown in tests to converge to the exact result as dt → 0) */
export function stepEuler(p: RCParams, s: RCState, dt: number): RCState {
  const Vin = drive(p, s.mode);
  return { t: s.t + dt, vC: s.vC + (dt / tau(p.R, p.C)) * (Vin - s.vC), mode: s.mode };
}

/** stored energy ½CV² (J) */
export const energy = (C: number, v: number) => 0.5 * C * v * v;

/** sampled analytic curve over [0, tEnd] for plotting, [t, v] pairs */
export function curve(p: RCParams, mode: RCMode, v0: number, tEnd: number, n = 200): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 0; k <= n; k++) { const t = (k / n) * tEnd; out.push([t, vAnalytic(p, mode, v0, t)]); }
  return out;
}
