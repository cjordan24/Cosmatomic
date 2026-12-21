/**
 * block-universe model (Phase 32, Stage 7, time/philosophy). Pure, deterministic, CONCEPTUAL.
 *
 * Nothing here is a claim about the world. It builds a toy diagram:
 *  views  A few invented objects with seeded worldlines in (x, y, t). Each view of time, as the concept page
 *         presentism-eternalism-block-universe defines it, says which of the diagram's events "exist": presentism only
 *         those on the present slice, the growing block the past and the present, eternalism (the block) all of them.
 *  loop   An ILLUSTRATIVE closed-timelike-curve diagram: light cones on a ring tilt toward the direction around the ring
 *         by an angle θ. A path that climbs at angle α from the vertical is inside the (45°) cone when |α − θ| < 45°, so a
 *         flat loop (α = 90°) is allowed only when θ > 45°. Each assumption the picture needs can be switched off; with
 *         any one off, the loop does not close. No such spacetime has been observed.
 */
import { mulberry32 } from '@/core/simulation/random';

/* ------------------------------------------------------------------------------------------------ views */

export type View = 'presentism' | 'growing' | 'eternalism';
export const VIEW_LABEL: Record<View, string> = { presentism: 'Presentism', growing: 'Growing block', eternalism: 'Eternalism (block universe)' };
export const T_MAX = 10;
/** half-thickness of the present slice (diagram time units) */
export const SLICE = 0.5;

export interface BlockEvent { id: number; obj: number; t: number; x: number; y: number; label: string }
export interface Worldline { obj: number; name: string; colour: string; points: [number, number, number][] }
export const OBJECTS = [
  { name: 'red marker', colour: '#f2785a' },
  { name: 'blue marker', colour: '#5aa7f2' },
  { name: 'green marker', colour: '#5fd09a' },
  { name: 'yellow marker', colour: '#f2d35a' },
] as const;

/** Seeded worldlines: one point per whole time unit, small random steps in x and y. */
export function makeWorldlines(seed: number, n = OBJECTS.length): Worldline[] {
  const rnd = mulberry32(seed ^ 0x9e3779b9);
  return OBJECTS.slice(0, Math.max(1, Math.min(OBJECTS.length, n))).map((o, obj) => {
    let x = (rnd() - 0.5) * 6, y = (rnd() - 0.5) * 6;
    const points: [number, number, number][] = [];
    for (let t = 0; t <= T_MAX; t++) {
      points.push([x, y, t]);
      x = Math.max(-4, Math.min(4, x + (rnd() - 0.5) * 1.6));
      y = Math.max(-4, Math.min(4, y + (rnd() - 0.5) * 1.6));
    }
    return { obj, name: o.name, colour: o.colour, points };
  });
}
/** Every point of every worldline is an event of the diagram. */
export function makeEvents(lines: Worldline[]): BlockEvent[] {
  let id = 0;
  return lines.flatMap((w) => w.points.map(([x, y, t]) => ({ id: id++, obj: w.obj, t, x, y, label: `${w.name} at t = ${t}` })));
}
/** Which events the selected view counts as existing when the present is at `now`. */
export function exists(view: View, eventT: number, now: number): boolean {
  if (view === 'eternalism') return true;
  if (view === 'growing') return eventT <= now + SLICE;
  return Math.abs(eventT - now) <= SLICE;
}
export const existing = (view: View, events: BlockEvent[], now: number) => events.filter((e) => exists(view, e.t, now));

/* ------------------------------------------------------------------------------------------------ loop */

export type Assumption = 'gr' | 'rotation' | 'idealised' | 'noProtection';
export const ASSUMPTIONS: Assumption[] = ['gr', 'rotation', 'idealised', 'noProtection'];
export type AssumptionSet = Record<Assumption, boolean>;
export const ALL_ON: AssumptionSet = { gr: true, rotation: true, idealised: true, noProtection: true };

/** cone half-angle (light moves at 45° in these units) */
export const CONE = 45;
/** illustrative tilt cap when the idealised model's extreme region is not taken at face value */
export const NON_IDEAL_MAX = 30;

export interface LoopResult {
  /** tilt actually used (degrees from vertical toward the ring direction) */
  tilt: number;
  /** steepest-from-vertical future direction inside the cone, degrees (90 = flat around the ring) */
  maxAlpha: number;
  /** the least climb per turn of the ring, in diagram time units per unit of ring length (0 = a closed loop) */
  climb: number;
  closes: boolean;
  /** the loop meets a barrier drawn where a protection rule would act */
  blocked: boolean;
  reason: string;
}

/** The illustrative diagram for a requested tilt (degrees) and a set of assumptions. */
export function loopFor(requestedTilt: number, a: AssumptionSet): LoopResult {
  let tilt = Math.max(0, Math.min(85, requestedTilt));
  let reason = '';
  if (!a.gr) { tilt = 0; reason = 'Without geometry shaped by matter, the cones stay upright everywhere.'; }
  else if (!a.rotation) { tilt = 0; reason = 'With no matter arranged to tilt them, the cones stay upright.'; }
  else if (!a.idealised) { tilt = Math.min(tilt, NON_IDEAL_MAX); if (requestedTilt > NON_IDEAL_MAX) reason = `Not taking the idealised extreme at face value, the tilt is capped at an illustrative ${NON_IDEAL_MAX}°.`; }
  const maxAlpha = Math.min(90, tilt + CONE);
  const climb = maxAlpha >= 90 ? 0 : 1 / Math.tan((maxAlpha * Math.PI) / 180);
  const geometric = tilt > CONE;
  const blocked = geometric && !a.noProtection;
  if (blocked) reason = 'With a rule that forbids it assumed, the loop is cut where it would close.';
  if (!geometric && !reason) reason = `The cones tilt by ${tilt.toFixed(0)}°, not past ${CONE}°, so every future direction still climbs: the path is a helix.`;
  if (geometric && !blocked) reason = `The cones tilt past ${CONE}°, so the flat path around the ring is inside every cone: the illustrative loop closes.`;
  return { tilt, maxAlpha, climb, closes: geometric && !blocked, blocked, reason };
}
