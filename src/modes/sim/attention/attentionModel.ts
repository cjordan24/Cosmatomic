/**
 * attention-room model (Phase 32, Stage 7: perception/attention and time/mind). Pure and deterministic.
 *
 * One adjustable viewing room, several set-ups written for this page:
 *   track     balls move in straight lines over the floor and reflect off the walls; one (orange) is the target.
 *             Meanwhile objects on the shelves change colour, shape or place at seeded times.
 *   replay    the same run laid out as a timeline: when each shelf change happened, and when the target bounced.
 *   illusion  a corridor with two rods; a pinhole camera projects them, so true and on-screen lengths can be compared.
 *   reveal    an object behind a sliding screen; the visible share of its width at each stage.
 *   hick      1, 2, 4 or 8 response pads; the reader's times against log2(N + 1).
 *   interval  a seeded interval of 2 to 8 s to watch and then reproduce.
 *   cue       the same interval twice, once plain and once with busy movers and a counting task.
 *
 * Everything here is arithmetic of these set-ups. Nothing here measures or models attention or time perception in
 * people; the reader's own results are never computed here, stored or sent: the view keeps them in React state.
 */
import { mulberry32 } from '@/core/simulation/random';

// ───────────────────────────────────────── shared

export const SHAPES = ['cube', 'sphere', 'cylinder', 'cone', 'pyramid'] as const;
export type Shape = (typeof SHAPES)[number];
export const COLOURS = [
  { name: 'red', hex: '#e8615a' },
  { name: 'green', hex: '#5fd09a' },
  { name: 'blue', hex: '#5aa7f2' },
  { name: 'yellow', hex: '#f2d35a' },
  { name: 'violet', hex: '#b48cf2' },
] as const;
export type ColourName = (typeof COLOURS)[number]['name'];
export const colourHex = (c: ColourName) => COLOURS.find((x) => x.name === c)!.hex;

// ───────────────────────────────────────── track and replay

/** floor half-sizes (scene units) of the area the balls move in; the ball centres stay inside these */
export const ROOM_X = 3.6, ROOM_Z = 2.4;
export const BALL_R = 0.22;
export const TRACK_T = 16;
export const TRACK_DT = 1 / 30;
export const MIN_DISTRACTORS = 2, MAX_DISTRACTORS = 8;
export const MIN_CHANGES = 1, MAX_CHANGES = 4;
/** six shelf slots along the back wall and the two side walls (x, y, z) */
export const SLOTS: [number, number, number][] = [
  [-3, 1.25, -3.2], [-1, 1.25, -3.2], [1, 1.25, -3.2], [3, 1.25, -3.2], [-4.4, 1.25, -1], [4.4, 1.25, -1],
];
/** spare slots an object can move to */
export const SPARE_SLOTS: [number, number, number][] = [[-2, 1.25, -3.2], [2, 1.25, -3.2], [-4.4, 1.25, 0.6], [4.4, 1.25, 0.6]];

export interface Ball { id: number; target: boolean; x0: number; z0: number; vx: number; vz: number }
export interface ShelfObject { id: number; shape: Shape; colour: ColourName; pos: [number, number, number] }
export type ChangeKind = 'colour' | 'shape' | 'position';
export interface Change {
  id: number;
  objectId: number;
  t: number;
  kind: ChangeKind;
  from: { shape: Shape; colour: ColourName; pos: [number, number, number] };
  to: { shape: Shape; colour: ColourName; pos: [number, number, number] };
}
export interface TrackScene { balls: Ball[]; objects: ShelfObject[]; changes: Change[] }

/** One straight-line run reflected between −A and A. Returns the position and the number of reflections so far. */
export function reflect1D(u0: number, v: number, A: number, t: number): { pos: number; bounces: number } {
  const L = 2 * A;
  const s0 = u0 + A, s = s0 + v * t;
  const bounces = Math.abs(Math.floor(s / L) - Math.floor(s0 / L));
  const m = ((s % (2 * L)) + 2 * L) % (2 * L);
  return { pos: (m <= L ? m : 2 * L - m) - A, bounces };
}

export function ballAt(b: Ball, t: number): { x: number; z: number; bounces: number } {
  const X = reflect1D(b.x0, b.vx, ROOM_X, t), Z = reflect1D(b.z0, b.vz, ROOM_Z, t);
  return { x: X.pos, z: Z.pos, bounces: X.bounces + Z.bounces };
}

/** the times at which a ball meets a wall in [0, T] (side walls and end walls together), sorted */
export function bounceTimes(b: Ball, T = TRACK_T): number[] {
  const out: number[] = [];
  const add = (u0: number, v: number, A: number) => {
    if (v === 0) return;
    const L = 2 * A, s0 = u0 + A;
    // next multiple of L after (or before, for v < 0) s0
    for (let k = v > 0 ? Math.floor(s0 / L) + 1 : Math.ceil(s0 / L) - 1; ; k += v > 0 ? 1 : -1) {
      const t = (k * L - s0) / v;
      if (t > T) break;
      if (t > 0) out.push(t);
    }
  };
  add(b.x0, b.vx, ROOM_X); add(b.z0, b.vz, ROOM_Z);
  return out.sort((a, c) => a - c);
}

/** A seeded run: one target and `nDistractors` other balls, six shelf objects and `nChanges` changes at distinct times. */
export function makeTrack(seed: number, nDistractors: number, nChanges: number): TrackScene {
  const rnd = mulberry32(seed ^ 0x9e3779b9);
  const nd = Math.max(MIN_DISTRACTORS, Math.min(MAX_DISTRACTORS, Math.round(nDistractors)));
  const nc = Math.max(MIN_CHANGES, Math.min(MAX_CHANGES, Math.round(nChanges)));
  const balls: Ball[] = [];
  for (let i = 0; i <= nd; i++) {
    const speed = 1.3 + rnd() * 0.9, a = rnd() * 2 * Math.PI;
    // keep both velocity parts away from zero so every ball crosses the floor
    const vx = Math.cos(a) * speed, vz = Math.sin(a) * speed;
    balls.push({ id: i, target: i === 0, x0: (rnd() - 0.5) * 1.8 * ROOM_X, z0: (rnd() - 0.5) * 1.8 * ROOM_Z,
      vx: Math.abs(vx) < 0.4 ? Math.sign(vx || 1) * 0.4 : vx, vz: Math.abs(vz) < 0.4 ? Math.sign(vz || 1) * 0.4 : vz });
  }
  const objects: ShelfObject[] = SLOTS.map((pos, id) => ({
    id, pos, shape: SHAPES[Math.floor(rnd() * SHAPES.length)], colour: COLOURS[Math.floor(rnd() * COLOURS.length)].name,
  }));
  // distinct objects, kinds in rotation from a seeded start, times spread over 3 to 13 s at least 1.5 s apart
  const ids = objects.map((o) => o.id);
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const kinds: ChangeKind[] = ['colour', 'shape', 'position'];
  const k0 = Math.floor(rnd() * 3);
  const span = 10 / nc;
  const spare = [...SPARE_SLOTS];
  const changes: Change[] = ids.slice(0, nc).map((objectId, i) => {
    const o = objects[objectId];
    const kind = kinds[(k0 + i) % 3];
    const t = Math.round((3 + i * span + rnd() * Math.max(0, span - 1.5)) * 10) / 10;
    const from = { shape: o.shape, colour: o.colour, pos: o.pos };
    const to = { ...from };
    if (kind === 'colour') { const others = COLOURS.map((c) => c.name).filter((c) => c !== o.colour); to.colour = others[Math.floor(rnd() * others.length)]; }
    else if (kind === 'shape') { const others = SHAPES.filter((s) => s !== o.shape); to.shape = others[Math.floor(rnd() * others.length)]; }
    else to.pos = spare.splice(Math.floor(rnd() * spare.length), 1)[0];
    return { id: i, objectId, t, kind, from, to };
  });
  return { balls, objects, changes };
}

/** the shelf objects as they are at time t */
export function objectsAt(scene: TrackScene, t: number): ShelfObject[] {
  return scene.objects.map((o) => {
    const c = scene.changes.find((x) => x.objectId === o.id);
    return c && t >= c.t ? { ...o, shape: c.to.shape, colour: c.to.colour, pos: c.to.pos } : o;
  });
}

export const targetBounces = (scene: TrackScene, T = TRACK_T) => ballAt(scene.balls[0], T).bounces;

export function changeText(c: Change): string {
  const what = `the ${c.from.colour} ${c.from.shape} on shelf ${c.objectId + 1}`;
  if (c.kind === 'colour') return `${what} turned ${c.to.colour}`;
  if (c.kind === 'shape') return `${what} became a ${c.to.colour} ${c.to.shape}`;
  return `${what} moved to another shelf spot`;
}

export type Mark = 'changed' | 'same';
export interface NoticeScore { hits: number; misses: number; falseAlarms: number; unmarked: number }
/** compare the reader's marks on the six shelf objects with the changes that happened */
export function scoreNoticed(scene: TrackScene, marks: Record<number, Mark | undefined>): NoticeScore {
  const changed = new Set(scene.changes.map((c) => c.objectId));
  let hits = 0, misses = 0, falseAlarms = 0, unmarked = 0;
  for (const o of scene.objects) {
    const m = marks[o.id];
    if (m === undefined) unmarked++;
    if (changed.has(o.id)) { if (m === 'changed') hits++; else misses++; }
    else if (m === 'changed') falseAlarms++;
  }
  return { hits, misses, falseAlarms, unmarked };
}

export interface TimelineEvent { t: number; kind: 'change' | 'bounce'; missed: boolean; text: string; changeId?: number }
/** every change (flagged missed unless the reader marked that object "changed") and every target bounce, in time order */
export function missedTimeline(scene: TrackScene, marks: Record<number, Mark | undefined>, T = TRACK_T): TimelineEvent[] {
  const ev: TimelineEvent[] = scene.changes.map((c) => ({ t: c.t, kind: 'change', missed: marks[c.objectId] !== 'changed', text: changeText(c), changeId: c.id }));
  for (const t of bounceTimes(scene.balls[0], T)) ev.push({ t, kind: 'bounce', missed: false, text: 'the orange ball met a wall' });
  return ev.sort((a, b) => a.t - b.t);
}

// ───────────────────────────────────────── illusion (corridor and pinhole camera)

export type Vec3 = [number, number, number];
export const CORRIDOR = { halfWidth: 1.6, height: 2.6, near: 1, far: -24 };
export const ROD_NEAR_Z = -4, ROD_FAR_Z = -14, ROD_Y = 0.06, ROD_NEAR_LEN = 1.2;
/** reference image: 600 px tall, 50° vertical field of view */
export const VIEW_H = 600, VIEW_FOV = 50;
export type RodSet = 'equal3d' | 'equalScreen';

/** camera for viewpoint v (0 = standing in the corridor, 1 = high to the side) */
export function viewpoint(v: number): { pos: Vec3; target: Vec3 } {
  const k = Math.max(0, Math.min(1, v));
  const a: Vec3 = [0, 1.6, 2], b: Vec3 = [13, 11, -9];
  const ta: Vec3 = [0, 0.5, -16], tb: Vec3 = [0, 0, -9];
  const lerp = (p: Vec3, q: Vec3): Vec3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  return { pos: lerp(a, b), target: lerp(ta, tb) };
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Pinhole projection into the reference image (pixels from the image centre, y up). null when behind the camera. */
export function project(p: Vec3, cam: { pos: Vec3; target: Vec3 }, fovDeg = VIEW_FOV, h = VIEW_H): [number, number] | null {
  const f = norm(sub(cam.target, cam.pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(p, cam.pos);
  const zc = dot(d, f);
  if (zc <= 1e-6) return null;
  const focal = (h / 2) / Math.tan((fovDeg * Math.PI) / 360);
  return [focal * dot(d, r) / zc, focal * dot(d, u) / zc];
}

export function rodLengths(set: RodSet): { near: number; far: number } {
  if (set === 'equal3d') return { near: ROD_NEAR_LEN, far: ROD_NEAR_LEN };
  // equal on screen from viewpoint 0: both rods lie across the line of sight, so the projected length is focal·L/depth
  const cam = viewpoint(0), f = norm(sub(cam.target, cam.pos));
  const depth = (z: number) => dot(sub([0, ROD_Y, z], cam.pos), f);
  return { near: ROD_NEAR_LEN, far: ROD_NEAR_LEN * depth(ROD_FAR_Z) / depth(ROD_NEAR_Z) };
}

export function rodEnds(set: RodSet): { near: [Vec3, Vec3]; far: [Vec3, Vec3] } {
  const L = rodLengths(set);
  return {
    near: [[-L.near / 2, ROD_Y, ROD_NEAR_Z], [L.near / 2, ROD_Y, ROD_NEAR_Z]],
    far: [[-L.far / 2, ROD_Y, ROD_FAR_Z], [L.far / 2, ROD_Y, ROD_FAR_Z]],
  };
}

export function projectedLength(a: Vec3, b: Vec3, cam: { pos: Vec3; target: Vec3 }): number {
  const pa = project(a, cam), pb = project(b, cam);
  return pa && pb ? Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) : NaN;
}

export function illusionReadout(set: RodSet, v: number) {
  const cam = viewpoint(v), ends = rodEnds(set), L = rodLengths(set);
  const pNear = projectedLength(...ends.near, cam), pFar = projectedLength(...ends.far, cam);
  return { trueNear: L.near, trueFar: L.far, screenNear: pNear, screenFar: pFar, trueRatio: L.far / L.near, screenRatio: pFar / pNear };
}

/** the corridor edge lines (floor and ceiling, left and right) for drawing in 3D and in the flat projection */
export function corridorLines(): [Vec3, Vec3][] {
  const { halfWidth: w, height: h, near, far } = CORRIDOR;
  const out: [Vec3, Vec3][] = [];
  for (const x of [-w, w]) for (const y of [0, h]) out.push([[x, y, near], [x, y, far]]);
  // cross-ties on the floor every 2 units
  for (let z = near - 1; z > far; z -= 2) out.push([[-w, 0, z], [w, 0, z]]);
  return out;
}

// ───────────────────────────────────────── reveal (occluded object)

export const REVEAL_SHAPES: Shape[] = ['cube', 'sphere', 'cylinder', 'cone', 'pyramid'];
/** visible share of the object's width at each stage; the screen slides from the left edge of the object */
export const REVEAL_STAGES = [0.15, 0.35, 0.55, 0.8, 1] as const;
export const hiddenShape = (seed: number): Shape => REVEAL_SHAPES[Math.floor(mulberry32(seed ^ 0x51ed270b)() * REVEAL_SHAPES.length)];
/** x of the screen's left edge at stage k, for an object of half-width 1 centred at x = 0: the screen covers x > edge */
export const screenEdge = (k: number) => -1 + 2 * REVEAL_STAGES[Math.max(0, Math.min(REVEAL_STAGES.length - 1, k))];

export interface GuessRow { stage: number; visible: number; guess: Shape | null; match: boolean | null }
export function compareGuesses(actual: Shape, guesses: (Shape | undefined)[]): { rows: GuessRow[]; firstRight: number | null } {
  const rows = REVEAL_STAGES.map((visible, stage) => {
    const g = guesses[stage] ?? null;
    return { stage, visible, guess: g, match: g === null ? null : g === actual };
  });
  // the first stage from which every later guess was right
  let firstRight: number | null = null;
  for (let k = rows.length - 1; k >= 0; k--) { if (rows[k].match) firstRight = k; else if (rows[k].match === false) break; }
  return { rows, firstRight };
}

// ───────────────────────────────────────── hick

export const HICK_SIZES = [1, 2, 4, 8] as const;
export const hickX = (n: number) => Math.log2(n + 1);

// ───────────────────────────────────────── interval and cue

export const INTERVAL_MIN = 2, INTERVAL_MAX = 8;
/** the k-th interval for a seed, 2 to 8 s in steps of 0.1 s */
export function intervalSeconds(seed: number, k: number): number {
  const r = mulberry32((seed ^ Math.imul(k + 1, 0x85ebca6b)) >>> 0)();
  return Math.round((INTERVAL_MIN + r * (INTERVAL_MAX - INTERVAL_MIN)) * 10) / 10;
}

/** seeded blink times of the counting light during the busy version of an interval */
export function blinkTimes(seed: number, duration: number): number[] {
  const rnd = mulberry32(seed ^ 0x27d4eb2f);
  const out: number[] = [];
  for (let t = 0.4 + rnd() * 0.6; t < duration - 0.2; t += 0.55 + rnd() * 0.9) out.push(Math.round(t * 100) / 100);
  return out;
}

/** positions of the busy movers at time t (seconds since the interval began); straight lines reflected in the room */
export function busyMovers(seed: number, t: number, n = 7): { x: number; z: number }[] {
  const rnd = mulberry32(seed ^ 0x165667b1);
  return Array.from({ length: n }, () => {
    const a = rnd() * 2 * Math.PI, s = 1.6 + rnd();
    return { x0: (rnd() - 0.5) * ROOM_X, z0: (rnd() - 0.5) * ROOM_Z, vx: Math.cos(a) * s, vz: Math.sin(a) * s };
  }).map((b) => ({ x: reflect1D(b.x0, b.vx, ROOM_X, t).pos, z: reflect1D(b.z0, b.vz, ROOM_Z, t).pos }));
}

export interface EstimateCompare { shown: number; held: number; error: number; ratio: number }
export const compareEstimate = (shown: number, held: number): EstimateCompare => ({ shown, held, error: held - shown, ratio: held / shown });
