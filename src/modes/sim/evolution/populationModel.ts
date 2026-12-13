/**
 * Population dynamics: logistic growth and the classic Lotka–Volterra predator–prey equations.
 * Pure functions (no React). Integrated with classical 4th-order Runge–Kutta.
 *
 *  logistic:        dN/dt = r·N·(1 − N/K)          exact: N(t) = K / (1 + ((K − N₀)/N₀)·e^(−r·t))
 *  Lotka–Volterra:  dx/dt = α·x − β·x·y,  dy/dt = δ·x·y − γ·y
 *                   coexistence equilibrium (x*, y*) = (γ/δ, α/β)
 *                   conserved quantity V = δ·x − γ·ln x + β·y − α·ln y (closed orbits)
 */

export type Vec = number[];
export type Deriv = (t: number, y: Vec) => Vec;

/** One classical RK4 step. */
export function rk4Step(f: Deriv, t: number, y: Vec, dt: number): Vec {
  const k1 = f(t, y);
  const k2 = f(t + dt / 2, y.map((v, i) => v + (dt / 2) * k1[i]));
  const k3 = f(t + dt / 2, y.map((v, i) => v + (dt / 2) * k2[i]));
  const k4 = f(t + dt, y.map((v, i) => v + dt * k3[i]));
  return y.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

/** Integrate from t0 to t1 with fixed step dt; returns the samples including both ends. */
export function integrate(f: Deriv, y0: Vec, t0: number, t1: number, dt: number): { t: number; y: Vec }[] {
  const out = [{ t: t0, y: y0.slice() }];
  let t = t0, y = y0.slice();
  while (t < t1 - 1e-12) {
    const h = Math.min(dt, t1 - t);
    y = rk4Step(f, t, y, h);
    t += h;
    out.push({ t, y });
  }
  return out;
}

// ---------------- logistic ----------------
export interface LogisticParams { r: number; K: number }
export const logisticDeriv = ({ r, K }: LogisticParams): Deriv => (_t, [N]) => [r * N * (1 - N / K)];
export function logisticExact(N0: number, { r, K }: LogisticParams, t: number): number {
  if (N0 <= 0) return 0;
  return K / (1 + ((K - N0) / N0) * Math.exp(-r * t));
}
/** Time at which the growth rate dN/dt peaks (N = K/2), for 0 < N₀ < K/2. */
export function logisticInflectionTime(N0: number, { r, K }: LogisticParams): number {
  return Math.log((K - N0) / N0) / r;
}

// ---------------- Lotka–Volterra ----------------
export interface LVParams { alpha: number; beta: number; gamma: number; delta: number }
export const lvDeriv = ({ alpha, beta, gamma, delta }: LVParams): Deriv => (_t, [x, y]) => [alpha * x - beta * x * y, delta * x * y - gamma * y];
export const lvEquilibrium = ({ alpha, beta, gamma, delta }: LVParams): [number, number] => [gamma / delta, alpha / beta];
export function lvInvariant({ alpha, beta, gamma, delta }: LVParams, x: number, y: number): number {
  return delta * x - gamma * Math.log(x) + beta * y - alpha * Math.log(y);
}
/** Period of small oscillations about the equilibrium (linearisation): T = 2π/√(α·γ). */
export const lvSmallOscillationPeriod = ({ alpha, gamma }: LVParams) => (2 * Math.PI) / Math.sqrt(alpha * gamma);
