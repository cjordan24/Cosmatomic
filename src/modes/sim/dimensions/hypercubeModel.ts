/**
 * hypercube-projection (Phase 31, Gate 31C). Pure geometry of the n-cube, n = 2…5.
 *
 * Vertices are all points with coordinates ±1; an edge joins vertices that differ in exactly one coordinate. Element
 * counts: k-faces = C(n, k)·2^(n−k) (4-cube: 16 vertices, 32 edges, 24 squares, 8 cubes; MPIfR Freire page). A rotation
 * acts in a coordinate PLANE (x–w as in an ordinary x–y rotation; other coordinates fixed; Berkeley page). Perspective
 * projection from 4-D to 3-D scales a point by d/(d − w) for a viewpoint at distance d along w; 3-D to 2-D is the same
 * one dimension down. A cross-section is the set of points with w = c; for the n-cube it is found exactly by
 * intersecting every edge with the hyperplane and joining two such points when they lie on the same square face.
 */
export type Vec = number[];

export function cubeVertices(n: number): Vec[] {
  return Array.from({ length: 1 << n }, (_, i) => Array.from({ length: n }, (_, b) => ((i >> b) & 1 ? 1 : -1)));
}

/** pairs of vertex indices joined by an edge */
export function cubeEdges(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < 1 << n; i++) for (let b = 0; b < n; b++) { const j = i ^ (1 << b); if (j > i) out.push([i, j]); }
  return out;
}

const choose = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };
/** number of k-dimensional faces of the n-cube */
export const faceCount = (n: number, k: number) => choose(n, k) * 2 ** (n - k);

/** rotate in the plane of axes i and j by angle a (radians) */
export function rotatePlane(p: Vec, i: number, j: number, a: number): Vec {
  const q = [...p], c = Math.cos(a), s = Math.sin(a);
  q[i] = c * p[i] - s * p[j];
  q[j] = s * p[i] + c * p[j];
  return q;
}

/** perspective-project the last coordinate away, viewpoint at distance d along that axis (requires d > last coord) */
export function perspectiveDrop(p: Vec, d: number): Vec {
  const w = p[p.length - 1], k = d / (d - w);
  return p.slice(0, -1).map((x) => x * k);
}
/** orthographic projection: drop the last coordinate */
export const orthographicDrop = (p: Vec): Vec => p.slice(0, -1);

/** square faces as quadruples of vertex indices (i, i^a, i^a^b, i^b) with a < b bit masks, i having both bits clear */
export function cubeSquares(n: number): number[][] {
  const out: number[][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const A = 1 << a, B = 1 << b;
    for (let i = 0; i < 1 << n; i++) if (!(i & A) && !(i & B)) out.push([i, i | A, i | A | B, i | B]);
  }
  return out;
}

/** cubic cells (3-faces) as lists of 8 vertex indices: three free axes, the others fixed */
export function cubeCells(n: number): number[][] {
  const out: number[][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
    const A = 1 << a, B = 1 << b, C = 1 << c, free = A | B | C;
    for (let i = 0; i < 1 << n; i++) if (!(i & free)) out.push([i, i | A, i | B, i | A | B, i | C, i | A | C, i | B | C, i | free]);
  }
  return out;
}

/** tolerance for "this vertex lies in the cutting hyperplane" (coordinates are of order 1) */
export const SLICE_EPS = 1e-9;

export interface Section {
  /** intersection points with the cut coordinate removed (n − 1 coordinates) */
  points: Vec[];
  /** the same points with every coordinate kept (the cut coordinate equals c) */
  full: Vec[];
  /** pairs of point indices: the edges of the cross-section */
  segments: [number, number][];
  /** flat faces of the cross-section as ordered loops of point indices (filled in for n ≤ 4) */
  faces: number[][];
}

/**
 * Cross-section of the n-cube (after rotation) by the hyperplane coord[axis] = c.
 *
 * Each vertex is classed as below, in, or above the hyperplane (|coord − c| ≤ SLICE_EPS counts as in). A point of the
 * section is either a vertex in the hyperplane (listed once, however many edges meet there) or the point where an
 * edge with one end below and one end above crosses it. Two points are joined when they are the two places where one
 * square face meets the hyperplane; a square lying wholly in the hyperplane contributes its four edges. This covers
 * the cases an edge-only test gets wrong: a vertex, an edge or a whole cell lying exactly in the hyperplane
 * (for the unrotated cube at c = ±1 the section is the whole cubic cell: 8 points, 12 segments).
 */
export function crossSection(verts: Vec[], n: number, axis: number, c: number): Section {
  const side = verts.map((v) => { const s = v[axis] - c; return Math.abs(s) <= SLICE_EPS ? 0 : s < 0 ? -1 : 1; });
  const index = new Map<string, number>();
  const full: Vec[] = [];
  const vertexPoint = (i: number) => {
    const k = `v${i}`; let id = index.get(k);
    if (id === undefined) { id = full.length; index.set(k, id); const p = [...verts[i]]; p[axis] = c; full.push(p); }
    return id;
  };
  const edgePoint = (i: number, j: number) => {
    const [a, b] = i < j ? [i, j] : [j, i];
    const k = `e${a}-${b}`; let id = index.get(k);
    if (id === undefined) {
      const sa = verts[a][axis] - c, sb = verts[b][axis] - c, t = sa / (sa - sb);
      const p = verts[a].map((x, q) => x + t * (verts[b][q] - x)); p[axis] = c;
      id = full.length; index.set(k, id); full.push(p);
    }
    return id;
  };
  // register points in a fixed order (vertices, then edges) so the result does not depend on face order
  for (let i = 0; i < verts.length && i < 1 << n; i++) if (side[i] === 0) vertexPoint(i);
  for (const [i, j] of cubeEdges(n)) if (side[i] * side[j] < 0) edgePoint(i, j);

  /** places where the boundary of a face (given as a cyclic vertex loop) meets the hyperplane, in loop order */
  const loopHits = (loop: number[]) => {
    const ids: number[] = [];
    for (let k = 0; k < loop.length; k++) {
      const i = loop[k], j = loop[(k + 1) % loop.length];
      if (side[i] === 0) { const id = vertexPoint(i); if (!ids.includes(id)) ids.push(id); }
      if (side[i] * side[j] < 0) { const id = edgePoint(i, j); if (!ids.includes(id)) ids.push(id); }
    }
    return ids;
  };
  const segKeys = new Set<string>();
  const segments: [number, number][] = [];
  const addSeg = (a: number, b: number) => { if (a === b) return; const k = a < b ? `${a}-${b}` : `${b}-${a}`; if (!segKeys.has(k)) { segKeys.add(k); segments.push([a, b]); } };
  const squares = cubeSquares(n);
  for (const sq of squares) {
    const ids = loopHits(sq);
    if (ids.length === 2) addSeg(ids[0], ids[1]);
    else if (ids.length === 4 && sq.every((i) => side[i] === 0)) for (let k = 0; k < 4; k++) addSeg(ids[k], ids[(k + 1) % 4]);
  }

  // flat faces (for shading). n = 3: the section is one polygon. n = 4: one polygon per cubic cell the hyperplane cuts.
  const faces: number[][] = [];
  const faceKeys = new Set<string>();
  const addFace = (ids: number[]) => {
    if (ids.length < 3) return;
    const k = [...ids].sort((a, b) => a - b).join(',');
    if (faceKeys.has(k)) return;
    faceKeys.add(k); faces.push(orderLoop(ids, full));
  };
  if (n === 3) {
    const all = full.map((_, i) => i);
    if (all.length >= 3 && all.length <= 6) addFace(all);
    else for (const sq of squares) if (sq.every((i) => side[i] === 0)) addFace(sq.map(vertexPoint));
  } else if (n === 4) {
    for (const cell of cubeCells(4)) {
      if (cell.every((i) => side[i] === 0)) { // the whole cell lies in the hyperplane: its six squares are the faces
        const inCell = new Set(cell);
        for (const sq of squares) if (sq.every((i) => inCell.has(i))) addFace(sq.map(vertexPoint));
        continue;
      }
      const ids = new Set<number>();
      for (const i of cell) if (side[i] === 0) ids.add(vertexPoint(i));
      for (const i of cell) for (const j of cell) if (i < j && isEdge(i, j) && side[i] * side[j] < 0) ids.add(edgePoint(i, j));
      if (ids.size >= 3) addFace([...ids]);
    }
  }
  const points = full.map((p) => p.filter((_, k) => k !== axis));
  return { points, full, segments, faces };
}

const isEdge = (i: number, j: number) => { const x = i ^ j; return x !== 0 && (x & (x - 1)) === 0; };

/** order coplanar points around their centre so they form a simple loop */
function orderLoop(ids: number[], pts: Vec[]): number[] {
  const dim = pts[ids[0]].length;
  const centre = Array.from({ length: dim }, (_, k) => ids.reduce((s, i) => s + pts[i][k], 0) / ids.length);
  const rel = ids.map((i) => pts[i].map((x, k) => x - centre[k]));
  const dot = (a: Vec, b: Vec) => a.reduce((s, x, k) => s + x * b[k], 0);
  const norm = (a: Vec) => Math.sqrt(dot(a, a));
  let u = rel.reduce((best, r) => (norm(r) > norm(best) ? r : best), rel[0]);
  const nu = norm(u) || 1; u = u.map((x) => x / nu);
  let v: Vec = u.map(() => 0), best = 0;
  for (const r of rel) { const w = r.map((x, k) => x - dot(r, u) * u[k]); const m = norm(w); if (m > best) { best = m; v = w.map((x) => x / m); } }
  return ids.map((id, k) => ({ id, a: Math.atan2(dot(rel[k], v), dot(rel[k], u)) })).sort((p, q) => p.a - q.a).map((p) => p.id);
}

// ---------------------------------------------------------------- shared view state (Phase 32)
export const AXES = ['x', 'y', 'z', 'w', 'v'];
export interface Plane { id: string; i: number; j: number }
const P = (i: number, j: number): Plane => ({ id: AXES[i] + AXES[j], i, j });
/** rotation planes offered for each n, applied in this order */
export const PLANES: Record<number, Plane[]> = {
  3: [P(0, 1), P(0, 2), P(1, 2)],
  4: [P(0, 1), P(0, 3), P(1, 3), P(2, 3)],
  5: [P(0, 1), P(0, 3), P(1, 3), P(2, 3), P(0, 4)],
};
const rad = (deg: number) => (deg * Math.PI) / 180;

/** the n-cube's vertices after the plane rotations (angles in degrees, keyed by plane id). The camera plays no part. */
export function transformVertices(n: number, angles: Record<string, number>): Vec[] {
  return cubeVertices(n).map((p) => PLANES[n].reduce((q, pl) => rotatePlane(q, pl.i, pl.j, rad(angles[pl.id] ?? 0)), p));
}

/** project down until three coordinates are left (perspective with viewpoint distance d, or orthographic) */
export function project3(p: Vec, perspective: boolean, d: number): Vec {
  let q = p;
  while (q.length > 3) q = perspective ? perspectiveDrop(q, d) : orthographicDrop(q);
  return q;
}

/** indices of the vertices joined to vertex i by an edge */
export const incidentVertices = (n: number, i: number): number[] => Array.from({ length: n }, (_, b) => i ^ (1 << b));

/**
 * Lock some axes at +1: the vertices that remain form a face of the cube with one dimension fewer per locked axis.
 * Returns the indices of those vertices (2^(free axes) of them).
 */
export function lockedFace(n: number, locked: boolean[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < 1 << n; i++) { let ok = true; for (let b = 0; b < n; b++) if (locked[b] && !((i >> b) & 1)) ok = false; if (ok) out.push(i); }
  return out;
}
