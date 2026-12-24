/**
 * The hero camera (Phase 36): an orbit with limits, easing and a slow drift when nobody is touching it. Pure state, shared
 * by the 3D scene and the flat drawing.
 */
export interface OrbitLimits { az: number; el: number; dist: number; min: number; max: number }
export interface Orbit {
  limits: OrbitLimits;
  az: number; el: number; dist: number;
  /** where the camera is heading; az, el and dist ease towards these */
  to: { az: number; el: number; dist: number };
  /** seconds since the last touch, click or key */
  idle: number;
}
export const EL_MAX = 1.35;
export const IDLE_BEFORE_DRIFT = 4;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const makeOrbit = (limits: OrbitLimits): Orbit => ({ limits, az: limits.az, el: limits.el, dist: limits.dist, to: { az: limits.az, el: limits.el, dist: limits.dist }, idle: IDLE_BEFORE_DRIFT });
export function turn(o: Orbit, dAz: number, dEl: number) { o.to.az += dAz; o.to.el = clamp(o.to.el + dEl, -EL_MAX, EL_MAX); o.idle = 0; }
export function zoom(o: Orbit, factor: number) { o.to.dist = clamp(o.to.dist * factor, o.limits.min, o.limits.max); o.idle = 0; }
/** half the field of view, as a tangent */
export const FOV = 38, HALF = Math.tan((FOV / 2) * (Math.PI / 180));
/** how many times farther back the camera must stand so a model `reach` wide on each side fits a view of this shape */
export const fit = (o: Orbit, reach: number, width: number, height: number): number => Math.max(1, (reach * 1.06) / (o.limits.dist * HALF * (width / Math.max(1, height))));
/** back to the starting view by the shorter way round */
export function reset(o: Orbit) {
  const full = Math.PI * 2;
  o.to = { az: o.limits.az + Math.round((o.az - o.limits.az) / full) * full, el: o.limits.el, dist: o.limits.dist }; o.idle = 0;
}
/** advance by dt seconds; returns true while the camera is still moving towards its target */
export function ease(o: Orbit, dt: number, drift: number): boolean {
  o.idle += dt;
  if (drift && o.idle > IDLE_BEFORE_DRIFT) o.to.az += drift * dt * Math.min(1, (o.idle - IDLE_BEFORE_DRIFT) / 2);
  const k = 1 - Math.exp(-dt * 9);
  o.az += (o.to.az - o.az) * k; o.el += (o.to.el - o.el) * k; o.dist += (o.to.dist - o.dist) * k;
  return Math.abs(o.to.az - o.az) + Math.abs(o.to.el - o.el) + Math.abs(o.to.dist - o.dist) > 1e-3;
}
