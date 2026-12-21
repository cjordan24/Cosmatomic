/** Phase 32 model checks: hypercube slicing and rotation, the Game of Life engine. */
import { describe, expect, it } from 'vitest';
import { cubeEdges, cubeVertices, crossSection, incidentVertices, lockedFace, project3, transformVertices } from '@/modes/sim/dimensions/hypercubeModel';
import { CONWAY, PATTERNS, liveCells, liveCount, makeGrid, neighbourCount, place, runHistory, sameGrid, seededGrid, step } from '@/core/simulation/life';

const distinct = (pts: number[][]) => new Set(pts.map((p) => p.map((x) => x.toFixed(9)).join(','))).size;

describe('4-cube slicing (Phase 32)', () => {
  const v4 = cubeVertices(4);
  it('has 16 vertices and 32 edges', () => { expect(v4).toHaveLength(16); expect(cubeEdges(4)).toHaveLength(32); });
  for (const c of [0, 1, -1, 0.5, -0.999]) {
    it(`unrotated ±1 cube at w = ${c}: 8 distinct points, 12 segments, 6 faces`, () => {
      const s = crossSection(v4, 4, 3, c);
      expect(s.points).toHaveLength(8); expect(distinct(s.points)).toBe(8);
      expect(s.segments).toHaveLength(12);
      expect(s.faces).toHaveLength(6);
      for (const f of s.faces) expect(f).toHaveLength(4);
      for (const [a, b] of s.segments) expect(Math.hypot(...s.points[a].map((x, k) => x - s.points[b][k]))).toBeCloseTo(2, 9);
      for (const p of s.full) expect(p[3]).toBe(c);
    });
  }
  it('w = 1.5 and w = −1.5 miss the cube', () => {
    for (const c of [1.5, -1.5]) { const s = crossSection(v4, 4, 3, c); expect(s.points).toHaveLength(0); expect(s.segments).toHaveLength(0); expect(s.faces).toHaveLength(0); }
  });
  it('no duplicate points or segments at any slider position, including through vertices', () => {
    const ANGLES: Record<string, number>[] = [{}, { xw: 45 }, { xw: 30, zw: 20 }, { xw: 45, yw: 45 }];
    for (const ang of ANGLES) {
      const v = transformVertices(4, ang);
      for (let c = -2; c <= 2.0001; c += 0.01) {
        const s = crossSection(v, 4, 3, Math.round(c * 100) / 100);
        expect(distinct(s.points)).toBe(s.points.length);
        const keys = s.segments.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`));
        expect(new Set(keys).size).toBe(keys.length);
        for (const [a, b] of s.segments) expect(a).not.toBe(b);
        // a closed convex solid: Euler V − E + F = 2 whenever it has volume
        if (s.faces.length >= 4) expect(s.points.length - s.segments.length + s.faces.length).toBe(2);
      }
    }
  });
  it('corner-first: the central slice of the 4-cube is a regular octahedron; of the 3-cube a hexagon', () => {
    const corner = cubeVertices(4).map(([x, y, z, w]) => [x, y, z, w, x + y + z + w]);
    const oct = crossSection(corner, 4, 4, 0);
    expect(oct.points).toHaveLength(6); expect(oct.segments).toHaveLength(12); expect(oct.faces).toHaveLength(8);
    const hex = crossSection(cubeVertices(3).map(([x, y, z]) => [x, y, z, x + y + z]), 3, 3, 0);
    expect(hex.points).toHaveLength(6); expect(hex.segments).toHaveLength(6); expect(hex.faces).toHaveLength(1);
    // through a vertex: the 3-cube at x+y+z = 1 is a triangle of three vertices
    const tri = crossSection(cubeVertices(3).map(([x, y, z]) => [x, y, z, x + y + z]), 3, 3, 1);
    expect(tri.points).toHaveLength(3); expect(tri.segments).toHaveLength(3);
    // touching one vertex only
    const tip = crossSection(cubeVertices(3).map(([x, y, z]) => [x, y, z, x + y + z]), 3, 3, 3);
    expect(tip.points).toHaveLength(1); expect(tip.segments).toHaveLength(0);
  });
  it('3-cube sliced square-on at z = 1 is its top square', () => {
    const s = crossSection(cubeVertices(3), 3, 2, 1);
    expect(s.points).toHaveLength(4); expect(s.segments).toHaveLength(4); expect(s.faces).toHaveLength(1);
  });
});

describe('4-cube rotation and projection (Phase 32)', () => {
  it('with no rotation the transformed coordinates equal the original ones (the camera is not an input)', () => {
    expect(transformVertices(4, {})).toEqual(cubeVertices(4));
  });
  it('an xw rotation changes x and w, leaves y and z, and keeps every edge length', () => {
    const a = cubeVertices(4), b = transformVertices(4, { xw: 35 });
    expect(b[5][0]).not.toBeCloseTo(a[5][0], 6); expect(b[5][3]).not.toBeCloseTo(a[5][3], 6);
    expect(b[5][1]).toBe(a[5][1]); expect(b[5][2]).toBe(a[5][2]);
    for (const [i, j] of cubeEdges(4)) expect(Math.hypot(...b[i].map((x, k) => x - b[j][k]))).toBeCloseTo(2, 12);
  });
  it('project3 stops at three coordinates', () => {
    expect(project3([1, 1, 1, 1], true, 3)).toEqual([1.5, 1.5, 1.5]);
    expect(project3([1, 2, 3, 4, 5], false, 4)).toEqual([1, 2, 3]);
    expect(project3([1, 2, 3], true, 4)).toEqual([1, 2, 3]);
  });
  it('every vertex of the n-cube has n neighbours; locking k axes leaves 2^(n−k) vertices', () => {
    expect(incidentVertices(4, 5).sort((x, y) => x - y)).toEqual([1, 4, 7, 13]);
    expect(lockedFace(4, [false, false, false, false])).toHaveLength(16);
    expect(lockedFace(4, [false, false, false, true])).toHaveLength(8);
    expect(lockedFace(4, [true, false, true, true])).toHaveLength(2);
  });
});

describe('Game of Life engine', () => {
  const on = (w: number, h: number, pattern: [number, number][], ox: number, oy: number) => place(makeGrid(w, h), pattern, ox, oy);
  it('uses eight neighbours', () => {
    const g = on(3, 3, [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]], 0, 0);
    expect(neighbourCount(g, 1, 1, 'dead')).toBe(8);
  });
  it('block is a still life', () => { const g = on(6, 6, PATTERNS.block, 2, 2); expect(sameGrid(step(g), g)).toBe(true); });
  it('blinker has period two', () => {
    const g = on(7, 7, PATTERNS.blinker, 2, 3), g1 = step(g), g2 = step(g1);
    expect(sameGrid(g1, g)).toBe(false); expect(sameGrid(g2, g)).toBe(true);
    expect(liveCells(g1)).toEqual([[3, 2], [3, 3], [3, 4]]);
  });
  it('glider: same shape moved one cell diagonally after four generations', () => {
    const g = on(12, 12, PATTERNS.glider, 2, 2), h = runHistory(g, 4);
    expect(liveCells(h[4])).toEqual(liveCells(g).map(([x, y]) => [x + 1, y + 1]));
    for (const k of [1, 2, 3]) expect(sameGrid(h[k], g)).toBe(false);
  });
  it('updates are simultaneous: a lone pair dies together', () => { expect(liveCount(step(on(5, 5, [[1, 1], [2, 1]], 0, 0)))).toBe(0); });
  it('edge rules: dead edges stop a glider, a torus carries it round, a cylinder wraps only left–right', () => {
    const blinkerAtEdge = on(5, 5, [[0, 1], [0, 2], [0, 3]], 0, 0);
    expect(liveCells(step(blinkerAtEdge, CONWAY, 'dead'))).toEqual([[0, 2], [1, 2]]);
    expect(liveCells(step(blinkerAtEdge, CONWAY, 'torus'))).toEqual([[0, 2], [1, 2], [4, 2]]);
    expect(liveCells(step(blinkerAtEdge, CONWAY, 'cylinder'))).toEqual([[0, 2], [1, 2], [4, 2]]);
    const topRow = on(5, 5, [[1, 0], [2, 0], [3, 0]], 0, 0);
    expect(liveCells(step(topRow, CONWAY, 'torus'))).toEqual([[2, 0], [2, 1], [2, 4]]);
    expect(liveCells(step(topRow, CONWAY, 'cylinder'))).toEqual([[2, 0], [2, 1]]);
    // a glider on an 8 × 8 torus returns to its start after 32 generations (8 cells × 4 generations)
    const g = on(8, 8, PATTERNS.glider, 1, 1);
    expect(sameGrid(runHistory(g, 32, CONWAY, 'torus')[32], g)).toBe(true);
    expect(sameGrid(runHistory(g, 32, CONWAY, 'dead')[32], g)).toBe(false);
  });
  it('seeded boards replay exactly; different seeds differ', () => {
    const a = runHistory(seededGrid(20, 20, 42, 0.35), 25), b = runHistory(seededGrid(20, 20, 42, 0.35), 25);
    for (let i = 0; i <= 25; i++) expect(sameGrid(a[i], b[i])).toBe(true);
    expect(sameGrid(seededGrid(20, 20, 42, 0.35), seededGrid(20, 20, 43, 0.35))).toBe(false);
  });
  it('a rule variant is a different rule (B36/S23 breeds where Conway does not)', () => {
    const hl = { id: 'B36/S23', label: 'variant', birth: [3, 6], survive: [2, 3] };
    const g = seededGrid(16, 16, 7, 0.5);
    expect(sameGrid(step(g, hl), step(g, CONWAY))).toBe(false);
  });
});

describe('GPS clock (Phase 32 checks against the interface specification)', async () => {
  const { microsecondsPerDay, offsetParts, circularSpeed } = await import('@/modes/sim/time/clocksModel');
  const { CONSTANTS } = await import('@/core/constants/constants');
  const GM = CONSTANTS.GMearth.value, RE = CONSTANTS.ReEarth.value, A_REF = 26_559_710; // IS-GPS-200 A_REF (m)
  const gps = { r: A_REF, v: circularSpeed(GM, A_REF), gm: GM }, ground = { r: RE, v: 0, gm: GM };
  it('net gain is within 0.3 µs/day of the factory offset 4.4647e-10 × 86 400 s (38.58 µs/day)', () => {
    // the model ignores Earth's rotation and the geoid, so it is close to but not exactly the specification value
    expect(Math.abs(microsecondsPerDay(gps, ground)! - 4.4647e-10 * 86_400 * 1e6)).toBeLessThan(0.3);
  });
  it('switching one effect off leaves the other weak-field part', () => {
    const p = offsetParts(gps, ground);
    expect(p.gravity).toBeGreaterThan(0); expect(p.velocity).toBeLessThan(0);
    expect(Math.abs(p.gravity + p.velocity - microsecondsPerDay(gps, ground)!)).toBeLessThan(0.01);
  });
});

describe('memory room (Phase 32, Stage 4)', async () => {
  const M = await import('@/modes/sim/perception/roomModel');
  const room = M.makeRoom(7, 6);
  it('a seeded room: n objects, distinct cells and identities, same seed → same room, n clamped to 3–10', () => {
    expect(room).toHaveLength(6);
    expect(new Set(room.map((o) => M.cellIndex(o.cell))).size).toBe(6);
    expect(new Set(room.map(M.identity)).size).toBe(6);
    expect(M.makeRoom(7, 6)).toEqual(room);
    expect(M.makeRoom(8, 6)).not.toEqual(room);
    expect(M.makeRoom(1, 99)).toHaveLength(M.MAX_OBJECTS);
    expect(M.makeRoom(1, 0)).toHaveLength(M.MIN_OBJECTS);
    for (const o of room) { expect(o.turn % M.TURN_STEP).toBe(0); if (M.SYMMETRY[o.shape] === 0) expect(o.turn).toBe(0); }
  });
  it('turn differences respect symmetry', () => {
    expect(M.turnDifference('sphere', 0, 135)).toBe(0);
    expect(M.turnDifference('cube', 0, 90)).toBe(0);
    expect(M.turnDifference('cube', 0, 45)).toBe(45);
    expect(M.turnDifference('wedge', 0, 90)).toBe(90);
    expect(M.turnDifference('wedge', 0, 270)).toBe(90);
    expect(M.turnDifference('lblock', 315, 45)).toBe(90);
    expect(M.turnDifference('pyramid', 45, 315)).toBe(0);
  });
  it('a perfect reconstruction is all exact; an empty one is all missed', () => {
    const d = M.diffRoom(room, [...room].reverse());
    expect(d.counts.exact).toBe(6); expect(d.meanDistance).toBe(0);
    const e = M.diffRoom(room, []);
    expect(e.counts.missed).toBe(6); expect(e.meanDistance).toBeNull(); expect(e.meanTurn).toBeNull();
  });
  const wedge = { cell: { col: 0, row: 0 }, shape: 'wedge' as const, colour: 'blue' as const, turn: 0 };
  const ball = { cell: { col: 4, row: 4 }, shape: 'sphere' as const, colour: 'rose' as const, turn: 0 };
  it('moved, turned, mixed up, added and missed are told apart', () => {
    const d = M.diffRoom([wedge, ball], [{ ...wedge, cell: { col: 3, row: 4 } }]);
    expect(d.items.map((i) => i.kind).sort()).toEqual(['missed', 'moved']);
    const moved = d.items.find((i) => i.kind === 'moved')!;
    expect(moved.distance).toBeCloseTo(5, 9);
    expect(M.diffRoom([wedge], [{ ...wedge, turn: 180 }]).items[0]).toMatchObject({ kind: 'turned', turn: 180 });
    const mix = M.diffRoom([wedge], [{ ...wedge, colour: 'green' }]).items[0];
    expect(mix.kind).toBe('mixup'); expect(mix.wrong).toEqual(['colour']);
    const add = M.diffRoom([wedge], [wedge, { ...ball, cell: { col: 2, row: 2 } }]);
    expect(add.counts).toMatchObject({ exact: 1, added: 1, missed: 0 });
    // the sphere's turn never counts; the wedge's does
    const t = M.diffRoom([wedge, ball], [{ ...wedge, turn: 90 }, { ...ball, turn: 90 }]);
    expect(t.counts).toMatchObject({ turned: 1, exact: 1 }); expect(t.meanTurn).toBe(90);
  });
  it('pairs the nearest copy first, and swapped identities are two mix-ups', () => {
    const a = { ...wedge }, b = { ...ball, cell: { col: 1, row: 0 } };
    const d = M.diffRoom([a, b], [{ ...a, cell: b.cell }, { ...b, cell: a.cell }]);
    expect(d.counts).toMatchObject({ moved: 2, mixup: 0 });
    const s = M.diffRoom([a, b], [{ ...a, shape: 'cube' }, { ...b, colour: 'amber' }]);
    expect(s.counts).toMatchObject({ mixup: 2, added: 0, missed: 0 });
  });
  it('placing replaces whatever stood in the cell; turns are normalised', () => {
    const r = M.place(M.place([], wedge), { ...ball, cell: wedge.cell, turn: -45 });
    expect(r).toHaveLength(1); expect(r[0].shape).toBe('sphere'); expect(r[0].turn).toBe(315);
    expect(M.removeAt(r, wedge.cell)).toHaveLength(0);
  });
  it('event times: sorted, inside the scene, seeded; timing scenes have the stated shape', () => {
    const t = M.eventTimes(3, 8, 10);
    expect(t).toHaveLength(8); expect([...t].sort((x, y) => x - y)).toEqual(t);
    for (const x of t) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(10); }
    expect(M.eventTimes(3, 8, 10)).toEqual(t);
    const [one] = M.durationScenes(5);
    expect(M.DURATIONS).toContain(one.duration); expect(one.room).toHaveLength(8);
    expect(M.visibleAt(one, 0)).toHaveLength(0); expect(M.visibleAt(one, one.duration)).toHaveLength(8);
    const two = M.densityScenes(5);
    expect(two.map((s) => s.duration)).toEqual([M.DENSITY_DURATION, M.DENSITY_DURATION]);
    expect(two.map((s) => s.room.length).sort((x, y) => x - y)).toEqual([3, 10]);
    const firsts = new Set(Array.from({ length: 20 }, (_, i) => M.densityScenes(i + 1)[0].room.length));
    expect(firsts.size).toBe(2); // both orders occur
  });
});

describe('memory room wording', async () => {
  const M = await import('@/modes/sim/perception/roomModel');
  it('uses "an" before a vowel', () => {
    const o = { cell: { col: 0, row: 0 }, shape: 'pyramid' as const, colour: 'amber' as const, turn: 0 };
    expect(M.describeItem(M.diffRoom([o], [{ ...o, colour: 'blue' }]).items[0])).toBe('At row 1, column 1: you placed a blue pyramid; the room had an amber pyramid (different colour).');
  });
});
