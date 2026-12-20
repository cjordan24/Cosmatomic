/**
 * spacetime-diagram (Phase 31, Gate 31B). Pure model, units with c = 1 (x in light-seconds, t in seconds).
 *
 * Lorentz transformation for a frame S′ moving at velocity β (fraction of c) along x (Einstein 1905, §3):
 *   t′ = γ(t − βx),  x′ = γ(x − βt),  γ = 1/√(1 − β²).
 * The interval s² = t² − x² is the same in every frame; its sign classifies the separation of two events:
 *   s² > 0 timelike (one can influence the other), s² < 0 spacelike (no signal can connect them, and their time
 *   order depends on the frame), s² = 0 lightlike (on the light cone).
 */
export interface Event { t: number; x: number; label?: string }
export type Separation = 'timelike' | 'spacelike' | 'lightlike';

export function gamma(beta: number): number {
  if (!(Math.abs(beta) < 1)) throw new RangeError('|β| must be below 1');
  return 1 / Math.sqrt(1 - beta * beta);
}

/** Coordinates of event `e` in a frame moving at β relative to the diagram's frame. */
export function boost(e: Event, beta: number): Event {
  const g = gamma(beta);
  return { ...e, t: g * (e.t - beta * e.x), x: g * (e.x - beta * e.t) };
}

/** Interval s² = Δt² − Δx² between two events (invariant). */
export const interval = (a: Event, b: Event) => (b.t - a.t) ** 2 - (b.x - a.x) ** 2;

export function separation(a: Event, b: Event, eps = 1e-9): Separation {
  const s2 = interval(a, b);
  return Math.abs(s2) <= eps * Math.max(1, (b.t - a.t) ** 2 + (b.x - a.x) ** 2) ? 'lightlike' : s2 > 0 ? 'timelike' : 'spacelike';
}

/** Proper time along a straight worldline between two timelike-separated events: √(s²). */
export function properTime(a: Event, b: Event): number | null {
  const s2 = interval(a, b);
  return s2 >= 0 ? Math.sqrt(s2) : null;
}

/**
 * Axes of the moving frame drawn in the diagram's frame: the t′ axis (x′ = 0) is the line x = βt; the x′ axis (t′ = 0,
 * the moving observer's "now") is the line t = βx. Returns unit-tick positions on each axis (tick k at t′ = k or x′ = k).
 */
export function primedTicks(beta: number, k: number): { tAxis: Event; xAxis: Event } {
  const g = gamma(beta);
  return { tAxis: { t: g * k, x: g * beta * k }, xAxis: { t: g * beta * k, x: g * k } };
}

/** True when the time order of a and b differs between the two frames (only possible for spacelike pairs). */
export function orderFlips(a: Event, b: Event, beta: number): boolean {
  const d0 = b.t - a.t, d1 = boost(b, beta).t - boost(a, beta).t;
  return Math.sign(d0) !== 0 && Math.sign(d1) !== 0 && Math.sign(d0) !== Math.sign(d1);
}
