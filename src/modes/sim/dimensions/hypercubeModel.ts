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

/**
 * Cross-section of the n-cube (after rotation) by the hyperplane coord[axis] = c. Returns the intersection points
 * (in the remaining n−1 coordinates) and segments joining points that share a square face.
 */
export function crossSection(verts: Vec[], n: number, axis: number, c: number): { points: Vec[]; segments: [number, number][] } {
  const key = (i: number, j: number) => (i < j ? `${i}-${j}` : `${j}-${i}`);
  const hit = new Map<string, number>();
  const points: Vec[] = [];
  for (const [i, j] of cubeEdges(n)) {
    const a = verts[i][axis] - c, b = verts[j][axis] - c;
    if ((a < 0 && b > 0) || (a > 0 && b < 0) || a === 0) {
      const t = a === b ? 0 : a / (a - b);
      const p = verts[i].map((x, k) => x + t * (verts[j][k] - x)).filter((_, k) => k !== axis);
      hit.set(key(i, j), points.length);
      points.push(p);
    }
  }
  const segments: [number, number][] = [];
  for (const sq of cubeSquares(n)) {
    const ids: number[] = [];
    for (let k = 0; k < 4; k++) { const h = hit.get(key(sq[k], sq[(k + 1) % 4])); if (h !== undefined && !ids.includes(h)) ids.push(h); }
    if (ids.length === 2) segments.push([ids[0], ids[1]]);
  }
  return { points, segments };
}
