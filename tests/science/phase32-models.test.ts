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
