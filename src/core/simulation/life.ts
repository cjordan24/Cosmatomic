/**
 * Game of Life engine (Phase 32). Pure and deterministic.
 *
 * Classic Conway Life: a square grid, each cell has the eight surrounding cells as neighbours, and every cell is
 * updated at the same moment from the previous generation. A dead cell with exactly 3 live neighbours becomes live
 * (B3); a live cell with 2 or 3 live neighbours stays live (S23); every other cell is dead in the next generation.
 *
 * The grid is finite, so the edge rule is explicit:
 *   'dead'     cells outside the grid count as dead
 *   'torus'    left joins right and top joins bottom
 *   'cylinder' left joins right; above the top and below the bottom count as dead
 *
 * Rule variants (other birth/survival counts) are allowed and must be labelled as variants wherever they are shown.
 * Life is used in Voyager as a pattern experiment only. Nothing here models physics, biology, history or the mind.
 */
import { mulberry32 } from './random';

export type Boundary = 'dead' | 'torus' | 'cylinder';
export interface LifeRule { id: string; label: string; birth: number[]; survive: number[] }
export const CONWAY: LifeRule = { id: 'B3/S23', label: 'Classic Conway (B3/S23)', birth: [3], survive: [2, 3] };

export interface LifeGrid { w: number; h: number; cells: Uint8Array }
export type Cell = [x: number, y: number];

export const makeGrid = (w: number, h: number): LifeGrid => ({ w, h, cells: new Uint8Array(w * h) });
export const cloneGrid = (g: LifeGrid): LifeGrid => ({ w: g.w, h: g.h, cells: g.cells.slice() });
export const inGrid = (g: LifeGrid, x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h;
export const getCell = (g: LifeGrid, x: number, y: number): number => (inGrid(g, x, y) ? g.cells[y * g.w + x] : 0);
/** returns a new grid with one cell set (grids are treated as immutable by callers) */
export function setCell(g: LifeGrid, x: number, y: number, v: number): LifeGrid {
  if (!inGrid(g, x, y)) return g;
  const n = cloneGrid(g); n.cells[y * g.w + x] = v ? 1 : 0; return n;
}
export const liveCount = (g: LifeGrid): number => { let n = 0; for (let i = 0; i < g.cells.length; i++) n += g.cells[i]; return n; };
export const sameGrid = (a: LifeGrid, b: LifeGrid): boolean => a.w === b.w && a.h === b.h && a.cells.every((v, i) => v === b.cells[i]);
export function liveCells(g: LifeGrid): Cell[] {
  const out: Cell[] = [];
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) out.push([x, y]);
  return out;
}

/** value of the neighbour at (x, y) under the edge rule */
export function neighbourValue(g: LifeGrid, x: number, y: number, boundary: Boundary): number {
  let xx = x, yy = y;
  if (boundary === 'torus' || boundary === 'cylinder') xx = ((x % g.w) + g.w) % g.w;
  if (boundary === 'torus') yy = ((y % g.h) + g.h) % g.h;
  return inGrid(g, xx, yy) ? g.cells[yy * g.w + xx] : 0;
}

export function neighbourCount(g: LifeGrid, x: number, y: number, boundary: Boundary): number {
  let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += neighbourValue(g, x + dx, y + dy, boundary);
  return n;
}

/**
 * one simultaneous generation: every cell is computed from `g`, none from the grid being written.
 * `blocked` (optional, one byte per cell) marks cells that are always dead: a wall. A blocked cell is never born and
 * counts as dead for its neighbours, so a wall one cell thick already stops every pattern from crossing it.
 */
export function step(g: LifeGrid, rule: LifeRule = CONWAY, boundary: Boundary = 'dead', blocked?: Uint8Array): LifeGrid {
  const out = makeGrid(g.w, g.h);
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (blocked && blocked[y * g.w + x]) continue;
    const n = neighbourCount(g, x, y, boundary);
    const alive = g.cells[y * g.w + x] === 1;
    out.cells[y * g.w + x] = (alive ? rule.survive.includes(n) : rule.birth.includes(n)) ? 1 : 0;
  }
  return out;
}

/** generations 0…n (n + 1 grids); generation 0 is the grid given */
export function runHistory(g: LifeGrid, n: number, rule: LifeRule = CONWAY, boundary: Boundary = 'dead', blocked?: Uint8Array): LifeGrid[] {
  const out = [blocked ? clearBlocked(g, blocked) : g];
  for (let i = 0; i < n; i++) out.push(step(out[out.length - 1], rule, boundary, blocked));
  return out;
}

/** a copy of `g` with every blocked cell dead */
export function clearBlocked(g: LifeGrid, blocked: Uint8Array): LifeGrid {
  const n = cloneGrid(g);
  for (let i = 0; i < n.cells.length; i++) if (blocked[i]) n.cells[i] = 0;
  return n;
}

/** a wall mask: one column `x` blocked over the full height, except rows gap0…gap1 (inclusive) when a gap is given */
export function wallColumn(w: number, h: number, x: number, gap?: [number, number]): Uint8Array {
  const m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) if (!gap || y < gap[0] || y > gap[1]) m[y * w + x] = 1;
  return m;
}

/** live cells inside a rectangle (inclusive corners) */
export function liveIn(g: LifeGrid, r: { x0: number; y0: number; x1: number; y1: number }): number {
  let n = 0;
  for (let y = Math.max(0, r.y0); y <= Math.min(g.h - 1, r.y1); y++) for (let x = Math.max(0, r.x0); x <= Math.min(g.w - 1, r.x1); x++) n += g.cells[y * g.w + x];
  return n;
}

/** the variant used by the hidden-rule experiment: births on 3 or 6 neighbours, survival on 2 or 3 ("HighLife") */
export const HIGHLIFE: LifeRule = { id: 'B36/S23', label: 'HighLife variant (B36/S23)', birth: [3, 6], survive: [2, 3] };

/** place a pattern (list of live cells) with its origin at (ox, oy); cells outside the grid are dropped */
export function place(g: LifeGrid, pattern: Cell[], ox = 0, oy = 0): LifeGrid {
  const n = cloneGrid(g);
  for (const [x, y] of pattern) if (inGrid(n, x + ox, y + oy)) n.cells[(y + oy) * n.w + (x + ox)] = 1;
  return n;
}

/** seeded random fill: each cell inside the optional rectangle is live with probability `density` */
export function seededGrid(w: number, h: number, seed: number, density = 0.3, rect?: { x0: number; y0: number; x1: number; y1: number }): LifeGrid {
  const g = makeGrid(w, h), rnd = mulberry32(seed);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = rnd(); // drawn for every cell so the same seed gives the same cells whatever the rectangle
    if (rect && (x < rect.x0 || x > rect.x1 || y < rect.y0 || y > rect.y1)) continue;
    g.cells[y * w + x] = r < density ? 1 : 0;
  }
  return g;
}

/** bounding-box centre of the live cells (null when none) */
export function centroid(g: LifeGrid): [number, number] | null {
  const c = liveCells(g);
  if (!c.length) return null;
  return [c.reduce((s, p) => s + p[0], 0) / c.length, c.reduce((s, p) => s + p[1], 0) / c.length];
}

/** y increases downward, as on screen */
export const PATTERNS: Record<'block' | 'blinker' | 'glider' | 'rpentomino' | 'toad', Cell[]> = {
  block: [[0, 0], [1, 0], [0, 1], [1, 1]],
  blinker: [[0, 0], [1, 0], [2, 0]],
  glider: [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]],
  rpentomino: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
  toad: [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]],
};
