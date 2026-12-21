/**
 * misdirection-stage model (Phase 32, Stage 6, traditions/science). Pure and deterministic; no randomness.
 *
 * An invented tabletop apparatus made of plain shapes, written for this page (it reproduces no published trick):
 *   - two cups (left and right) that lift and lower; each has a slot in its back
 *   - a token on a small stand that sinks under the left cup; while both cups are down it slides behind a low front
 *     wall to the right cup, and rises again on its stand when the cups lift
 *   - an optional cue: a bright shape that rises and spins at the far left while the token moves
 *   - the audience camera sits in front, a little above the table; a second camera looks from above or the side
 *
 * The page computes, frame by frame, whether the straight line from the audience camera to the token is blocked by the
 * wall or by a lowered cup. That is ordinary geometry (line of sight against boxes and cylinders). The cue is drawn
 * at the same time as the move; this file does not model attention or what a viewer notices, and the page says so.
 */

export const DURATION = 9;            // seconds
export const FPS = 30;
export const FRAMES = DURATION * FPS + 1;

export const CUP_X = 1.2;             // cups at x = ±CUP_X
export const CUP_Z = -0.2;
export const CUP_R = 0.36, CUP_H = 0.62;
export const TOKEN_R = 0.12;
export const WALL = { x0: -2.6, x1: 2.6, z0: 0.55, z1: 0.65 };
export const WALL_H_DEFAULT = 0.5, WALL_H_MAX = 0.8;
export const CUE_POS: [number, number, number] = [-2.3, 1.2, 0.9];

/** timeline, in seconds */
export const T = {
  lowerStart: 0.8, lowerEnd: 1.5,   // the cups come down over the start positions
  moveStart: 2.5, moveEnd: 4.5,     // the token slides from left to right, behind the wall
  cueStart: 2.2, cueEnd: 4.7,       // the cue (when switched on)
  liftStart: 6.2, liftEnd: 7.0,     // the cups lift: the token is under the right cup
  ask: 5.2,                         // the page pauses here and asks where the token is
};

export type CameraId = 'audience' | 'above' | 'side';
export const CAMERAS: Record<CameraId, { label: string; pos: [number, number, number] }> = {
  audience: { label: 'Audience seat (front)', pos: [0, 0.7, 5] },
  above: { label: 'Second camera: from above', pos: [0.01, 6.5, 0.6] },
  side: { label: 'Second camera: from the side', pos: [5.2, 1.0, -0.4] },
};

const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const between = (t: number, a: number, b: number) => ease((t - a) / (b - a));

export interface StageState {
  t: number;
  token: [number, number, number];
  /** lift of each cup above the table (0 = down over its spot) */
  cupLift: [number, number];
  /** 0 to 1 while the cue is shown; 0 when it is switched off */
  cue: number;
  /** the line from the audience camera to the token centre is blocked */
  hidden: boolean;
  /** what blocks it: the wall, a cup, or nothing */
  blocker: 'wall' | 'cup' | null;
}

/** height of the small stand under the token: raised at the start and at the end, so the token shows above the wall */
export const STAND_H = 0.63;
export function standAt(t: number): number {
  if (t < T.lowerStart) return STAND_H * (1 - between(t, 0.2, T.lowerStart - 0.05));
  if (t < T.liftStart) return 0;
  return STAND_H * between(t, T.liftStart, T.liftEnd);
}

export function tokenAt(t: number): [number, number, number] {
  const u = between(t, T.moveStart, T.moveEnd);
  return [-CUP_X + 2 * CUP_X * u, TOKEN_R + standAt(t), CUP_Z];
}

export function cupLiftAt(t: number): number {
  const up = 0.9;
  if (t < T.lowerStart) return up;
  if (t < T.lowerEnd) return up * (1 - between(t, T.lowerStart, T.lowerEnd));
  if (t < T.liftStart) return 0;
  return up * between(t, T.liftStart, T.liftEnd);
}

export function cueAt(t: number, on: boolean): number {
  if (!on || t < T.cueStart || t > T.cueEnd) return 0;
  return Math.sin(Math.PI * (t - T.cueStart) / (T.cueEnd - T.cueStart));
}

/** does the segment p→q pass through the axis-aligned box? (slab test) */
export function segmentHitsBox(p: readonly number[], q: readonly number[], lo: readonly number[], hi: readonly number[]): boolean {
  let t0 = 0, t1 = 1;
  for (let k = 0; k < 3; k++) {
    const d = q[k] - p[k];
    if (Math.abs(d) < 1e-12) { if (p[k] < lo[k] || p[k] > hi[k]) return false; continue; }
    let a = (lo[k] - p[k]) / d, b = (hi[k] - p[k]) / d;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return false;
  }
  return true;
}

/** does the segment p→q pass through an upright cylinder (centre cx, cz; radius r; from y0 to y1)? Sampled finely. */
export function segmentHitsCylinder(p: readonly number[], q: readonly number[], cx: number, cz: number, r: number, y0: number, y1: number): boolean {
  const N = 200;
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = p[0] + (q[0] - p[0]) * s, y = p[1] + (q[1] - p[1]) * s, z = p[2] + (q[2] - p[2]) * s;
    if (y >= y0 && y <= y1 && Math.hypot(x - cx, z - cz) <= r) return true;
  }
  return false;
}

/**
 * The state at time t. Hidden means the straight line from the audience camera to the token's centre is blocked by
 * the front wall or by a cup that is down (a lowered cup covers the token; its back slot faces away from the camera).
 */
export function stageAt(t: number, wallH: number, cueOn: boolean, camera: readonly number[] = CAMERAS.audience.pos): StageState {
  const token = tokenAt(t);
  const lift = cupLiftAt(t);
  const target = [token[0], token[1], token[2]];
  let blocker: StageState['blocker'] = null;
  // a cup counts only while it is low enough to cover the token
  for (const s of [-1, 1]) if (lift < TOKEN_R * 2 && segmentHitsCylinder(camera, target, s * CUP_X, CUP_Z, CUP_R, lift, lift + CUP_H) && Math.hypot(token[0] - s * CUP_X, token[2] - CUP_Z) < CUP_R) blocker = 'cup';
  if (!blocker && wallH > 0 && segmentHitsBox(camera, target, [WALL.x0, 0, WALL.z0], [WALL.x1, wallH, WALL.z1])) blocker = 'wall';
  return { t, token, cupLift: [lift, lift], cue: cueAt(t, cueOn), hidden: blocker !== null, blocker };
}

export const frameTime = (i: number) => Math.min(DURATION, Math.max(0, i / FPS));

/** Over the token's trip from cup to cup: the share of time it is hidden from the audience camera, and when it is first seen. */
export function tripVisibility(wallH: number): { hiddenShare: number; firstSeen: number | null; seenSeconds: number } {
  let hidden = 0, total = 0, first: number | null = null;
  for (let i = 0; i < FRAMES; i++) {
    const t = frameTime(i);
    if (t < T.moveStart || t > T.moveEnd) continue;
    const s = stageAt(t, wallH, false);
    total++;
    if (s.hidden) hidden++; else if (first === null) first = t;
  }
  return { hiddenShare: total ? hidden / total : 0, firstSeen: first, seenSeconds: ((total - hidden) / FPS) };
}

/** Seconds during which the cue is shown while the token is moving (0 when the cue is off). */
export function cueOverlap(cueOn: boolean): number {
  if (!cueOn) return 0;
  return Math.max(0, Math.min(T.cueEnd, T.moveEnd) - Math.max(T.cueStart, T.moveStart));
}

/** The lowest wall that hides the whole trip from the audience camera, to 0.01 units (null if none up to WALL_H_MAX). */
export function lowestHidingWall(): number | null {
  for (let h = 0; h <= WALL_H_MAX + 1e-9; h += 0.01) if (tripVisibility(h).hiddenShare >= 1) return Math.round(h * 100) / 100;
  return null;
}
