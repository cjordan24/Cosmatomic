/**
 * memory-room model (Phase 32, Stage 4). Pure TypeScript: no DOM, no storage.
 *
 * A room is a GRID × GRID floor of cells. A seeded room places `n` original geometric objects (procedural shapes, no
 * assets), each in its own cell with a distinct shape + colour identity and a turn in 45° steps. A reconstruction is
 * the same kind of list, made by the user. `diffRoom` compares the two:
 *
 *   1. objects with the same identity are paired, nearest first (greedy): exact, turned (same cell), or moved;
 *   2. an unpaired reconstructed object standing on the cell of an unpaired original is a mix-up (right place,
 *      wrong shape or colour);
 *   3. anything left over is added (not in the room) or missed.
 *
 * Turn differences respect each shape's symmetry: a sphere looks the same at every turn, a cube repeats every 90°,
 * a wedge only after 360°. Nothing here scores a person: the counts describe one reconstruction of one room.
 */
import { mulberry32 } from '@/core/simulation/random';

export const GRID = 5;
export const MIN_OBJECTS = 3;
export const MAX_OBJECTS = 10;
export const TURN_STEP = 45;

export const SHAPES = ['cube', 'sphere', 'cylinder', 'cone', 'pyramid', 'wedge', 'lblock'] as const;
export type Shape = (typeof SHAPES)[number];
export const SHAPE_LABEL: Record<Shape, string> = { cube: 'cube', sphere: 'sphere', cylinder: 'cylinder', cone: 'cone', pyramid: 'pyramid', wedge: 'wedge', lblock: 'L-block' };
/** degrees after which the shape looks the same from above; 0 = every turn looks the same */
export const SYMMETRY: Record<Shape, number> = { cube: 90, sphere: 0, cylinder: 0, cone: 0, pyramid: 90, wedge: 360, lblock: 360 };

export const COLOURS = ['blue', 'amber', 'green', 'rose', 'violet'] as const;
export type Colour = (typeof COLOURS)[number];
export const COLOUR_HEX: Record<Colour, string> = { blue: '#4f8ff7', amber: '#f2b33d', green: '#4cc38a', rose: '#ef6f8f', violet: '#a07cf0' };

export interface Cell { col: number; row: number }
export interface RoomObject { cell: Cell; shape: Shape; colour: Colour; /** degrees, a multiple of TURN_STEP in [0, 360) */ turn: number }

export const cellIndex = (c: Cell) => c.row * GRID + c.col;
export const cellAt = (i: number): Cell => ({ col: i % GRID, row: Math.floor(i / GRID) });
export const sameCell = (a: Cell, b: Cell) => a.col === b.col && a.row === b.row;
export const identity = (o: Pick<RoomObject, 'shape' | 'colour'>) => `${o.colour} ${SHAPE_LABEL[o.shape]}`;
/** distance between cell centres, in cells */
export const cellDistance = (a: Cell, b: Cell) => Math.hypot(a.col - b.col, a.row - b.row);
export const normTurn = (deg: number) => (((Math.round(deg / TURN_STEP) * TURN_STEP) % 360) + 360) % 360;

/** smallest visible turn between two orientations of the same shape, in degrees */
export function turnDifference(shape: Shape, a: number, b: number): number {
  const p = SYMMETRY[shape];
  if (p === 0) return 0;
  const d = (((a - b) % p) + p) % p;
  return Math.min(d, p - d);
}

const clampN = (n: number) => Math.min(MAX_OBJECTS, Math.max(MIN_OBJECTS, Math.round(n)));

/** a seeded room: n objects in distinct cells with distinct identities (n is clamped to 3–10) */
export function makeRoom(seed: number, n: number): RoomObject[] {
  const rnd = mulberry32(seed);
  const count = clampN(n);
  const pick = <T,>(pool: T[]) => pool.splice(Math.floor(rnd() * pool.length), 1)[0];
  const cells = Array.from({ length: GRID * GRID }, (_, i) => i);
  const ids = SHAPES.flatMap((shape) => COLOURS.map((colour) => ({ shape, colour })));
  return Array.from({ length: count }, () => {
    const { shape, colour } = pick(ids);
    return { cell: cellAt(pick(cells)), shape, colour, turn: SYMMETRY[shape] === 0 ? 0 : Math.floor(rnd() * (360 / TURN_STEP)) * TURN_STEP };
  });
}

/** put an object in a cell, replacing whatever stood there */
export function place(room: RoomObject[], o: RoomObject): RoomObject[] {
  return [...room.filter((x) => !sameCell(x.cell, o.cell)), { ...o, turn: normTurn(o.turn) }];
}
export const removeAt = (room: RoomObject[], c: Cell) => room.filter((x) => !sameCell(x.cell, c));

export type DiffKind = 'exact' | 'turned' | 'moved' | 'mixup' | 'added' | 'missed';
export interface DiffItem {
  kind: DiffKind;
  original: RoomObject | null;
  placed: RoomObject | null;
  /** cells between placed and original (paired and mix-up items) */
  distance: number;
  /** visible turn difference in degrees (paired items) */
  turn: number;
  /** for a mix-up: which features differ */
  wrong?: ('shape' | 'colour')[];
}
export interface RoomDiff {
  items: DiffItem[];
  counts: Record<DiffKind, number>;
  /** mean distance over paired objects (exact, turned, moved); null when none were paired */
  meanDistance: number | null;
  /** mean turn difference over paired objects whose shape shows a turn; null when there are none */
  meanTurn: number | null;
}

export function diffRoom(original: RoomObject[], placed: RoomObject[]): RoomDiff {
  const items: DiffItem[] = [];
  const usedO = new Set<number>(), usedP = new Set<number>();
  // 1. same identity, nearest first (ties: original order, then placed order, so the result is deterministic)
  const pairs: { i: number; j: number; d: number }[] = [];
  original.forEach((o, i) => placed.forEach((p, j) => { if (o.shape === p.shape && o.colour === p.colour) pairs.push({ i, j, d: cellDistance(o.cell, p.cell) }); }));
  pairs.sort((a, b) => a.d - b.d || a.i - b.i || a.j - b.j);
  for (const { i, j, d } of pairs) {
    if (usedO.has(i) || usedP.has(j)) continue;
    usedO.add(i); usedP.add(j);
    const o = original[i], p = placed[j], t = turnDifference(o.shape, o.turn, p.turn);
    items.push({ kind: d > 0 ? 'moved' : t > 0 ? 'turned' : 'exact', original: o, placed: p, distance: d, turn: t });
  }
  // 2. right cell, wrong identity
  placed.forEach((p, j) => {
    if (usedP.has(j)) return;
    const i = original.findIndex((o, k) => !usedO.has(k) && sameCell(o.cell, p.cell));
    if (i < 0) return;
    usedO.add(i); usedP.add(j);
    const o = original[i];
    const wrong = [...(o.shape !== p.shape ? ['shape' as const] : []), ...(o.colour !== p.colour ? ['colour' as const] : [])];
    items.push({ kind: 'mixup', original: o, placed: p, distance: 0, turn: 0, wrong });
  });
  // 3. leftovers
  placed.forEach((p, j) => { if (!usedP.has(j)) items.push({ kind: 'added', original: null, placed: p, distance: 0, turn: 0 }); });
  original.forEach((o, i) => { if (!usedO.has(i)) items.push({ kind: 'missed', original: o, placed: null, distance: 0, turn: 0 }); });

  const counts: Record<DiffKind, number> = { exact: 0, turned: 0, moved: 0, mixup: 0, added: 0, missed: 0 };
  for (const it of items) counts[it.kind]++;
  const paired = items.filter((it) => it.kind === 'exact' || it.kind === 'turned' || it.kind === 'moved');
  const turnable = paired.filter((it) => SYMMETRY[it.original!.shape] > 0);
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  return { items, counts, meanDistance: mean(paired.map((it) => it.distance)), meanTurn: mean(turnable.map((it) => it.turn)) };
}

const an = (s: string) => `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s}`;

/** one sentence per difference, for the screen-reader text and the list under the overlay */
export function describeItem(it: DiffItem): string {
  const at = (c: Cell) => `row ${c.row + 1}, column ${c.col + 1}`;
  switch (it.kind) {
    case 'exact': return `${identity(it.original!)}: same cell and turn.`;
    case 'turned': return `${identity(it.original!)}: same cell, turned ${it.turn}° away.`;
    case 'moved': return `${identity(it.original!)}: placed at ${at(it.placed!.cell)}, was at ${at(it.original!.cell)} (${it.distance.toFixed(1)} cells away${it.turn ? `, turned ${it.turn}°` : ''}).`;
    case 'mixup': return `At ${at(it.original!.cell)}: you placed ${an(identity(it.placed!))}; the room had ${an(identity(it.original!))} (different ${it.wrong!.join(' and ')}).`;
    case 'added': return `${identity(it.placed!)} at ${at(it.placed!.cell)} was not in the room.`;
    case 'missed': return `${identity(it.original!)} at ${at(it.original!.cell)} was not placed.`;
  }
}

/**
 * Times (s) at which `n` objects appear during a scene of `duration` seconds: one per equal slot, jittered inside
 * the middle 60 % of its slot, so they never bunch at the edges. Sorted, all strictly inside (0, duration).
 */
export function eventTimes(seed: number, n: number, duration: number): number[] {
  const rnd = mulberry32(seed);
  const slot = duration / n;
  return Array.from({ length: n }, (_, k) => slot * (k + 0.2 + 0.6 * rnd()));
}

/** a timing scene: a room whose objects appear one by one over `duration` seconds */
export interface TimingScene { label: string; room: RoomObject[]; times: number[]; duration: number }

export const DURATIONS = [6, 8, 10, 12] as const;
/** `do=duration`: one scene of 8 objects; its length (6–12 s) comes from the seed, so the user cannot know it */
export function durationScenes(seed: number): TimingScene[] {
  const duration = DURATIONS[Math.floor(mulberry32(seed ^ 0x5eed)() * DURATIONS.length)];
  return [{ label: 'Scene', room: makeRoom(seed, 8), times: eventTimes(seed + 1, 8, duration), duration }];
}
/** `do=density`: two scenes of equal length, one sparse (3 objects) and one busy (10); the order comes from the seed */
export const DENSITY_DURATION = 8;
export function densityScenes(seed: number): TimingScene[] {
  const sparse: TimingScene = { label: 'Few objects', room: makeRoom(seed, 3), times: eventTimes(seed + 1, 3, DENSITY_DURATION), duration: DENSITY_DURATION };
  const busy: TimingScene = { label: 'Many objects', room: makeRoom(seed + 2, 10), times: eventTimes(seed + 3, 10, DENSITY_DURATION), duration: DENSITY_DURATION };
  return mulberry32(seed ^ 0xd15e)() < 0.5 ? [sparse, busy] : [busy, sparse];
}
/** objects of a scene that have appeared by time t */
export const visibleAt = (s: TimingScene, t: number) => s.room.filter((_, k) => s.times[k] <= t);
