/**
 * A colony (Phase 36): one running cellular automaton behind a single interface, whichever kind it is.
 *
 *  - 'conway'      classic B3/S23 from `life.ts` on one or more separate flat boards (`layers`), or on one board whose
 *                  last `history` generations are all kept, so that time itself can be drawn as a direction.
 *  - 'volumetric'  a native 3D automaton from `life3d.ts`, with its own neighbourhood, rule, boundary and shape.
 *
 * It knows nothing about drawing. A renderer reads `state` (0 dead, 1 alive, 2+ fading), `prev` (the same one
 * generation earlier) and `age`. All randomness comes from the preset's seed.
 *
 * Automata end: they die out, freeze, or repeat. That is detected from the states themselves (a short memory of hashes),
 * and the colony is then disturbed or sown again. Nothing here replays a recorded animation.
 */
import { CONWAY, PATTERNS, makeGrid, seededGrid, step, type Boundary, type LifeGrid } from './life';
import { makeTopology, siteIndex, step3d, type Boundary3D, type Rule3D } from './life3d';
import { mulberry32 } from './random';

export type Seed2D =
  | { kind: 'soup'; density: number }
  /** one random motif repeated `fold` times around x, so the pattern keeps that symmetry for ever */
  | { kind: 'motif'; fold: number; density: number };
export type Seed3D =
  | { kind: 'ball'; radius: number; density: number }
  /** a random corner mirrored in x, y and z */
  | { kind: 'mirror'; radius: number; density: number }
  | { kind: 'everywhere'; density: number };
export type Shape3D = 'box' | 'ball' | 'galaxy' | 'cortex';

export interface ConwaySim { mode: 'conway'; w: number; h: number; boundary: Boundary; layers?: number; history?: number; seed: Seed2D }
export interface VolumetricSim { mode: 'volumetric'; nx: number; ny: number; nz: number; boundary: Boundary3D; shape: Shape3D; rule: Rule3D; seed: Seed3D }
export type SimSpec = (ConwaySim | VolumetricSim) & {
  /** generations run before the first one is shown */
  warmup?: number;
  /** sow again after this many generations even if it is still going */
  lifetime?: number;
  /** sow again when more than this share of the sites is occupied */
  maxFill?: number;
};

export interface Colony {
  readonly sites: number;
  state: Uint8Array;
  prev: Uint8Array;
  /** generations a site has been continuously alive (0 = not alive) */
  readonly age: Uint16Array;
  /** generations shown so far */
  generation: number;
  /** live sites (state 1) in the current generation */
  population: number;
  /** how many times the colony has been sown or disturbed */
  epoch: number;
  /** newest history slot ('conway' with `history`); 0 otherwise */
  head: number;
  advance(): void;
}

const MEMORY = 32;
/** shape of a volume, one byte per site */
export function shapeMask(s: VolumetricSim): Uint8Array | undefined {
  if (s.shape === 'box') return undefined;
  const m = new Uint8Array(s.nx * s.ny * s.nz), c = (n: number) => (n - 1) / 2;
  for (let z = 0; z < s.nz; z++) for (let y = 0; y < s.ny; y++) for (let x = 0; x < s.nx; x++) {
    const X = (x - c(s.nx)) / (s.nx / 2), Y = (y - c(s.ny)) / (s.ny / 2), Z = (z - c(s.nz)) / (s.nz / 2), r = Math.hypot(X, Z);
    let on: boolean;
    if (s.shape === 'ball') on = X * X + Y * Y + Z * Z <= 1;
    else if (s.shape === 'galaxy') { // a round bulge and two logarithmic spiral arms in a thin disc
      const arm = Math.cos(2 * (Math.atan2(Z, X) - 3.6 * Math.log(r + 0.05)));
      on = Math.hypot(r / 0.27, Y) <= 1 || (r <= 1 && Math.abs(Y) <= 0.42 - 0.22 * r && arm > 0.1 + 0.35 * r);
    }
    else { // two folded hemispheres: a thick shell with a cleft down the middle
      const d = Math.hypot(X, Y * 1.05, Z), fold = 0.045 * Math.sin(9 * X + 5 * Y) * Math.cos(8 * Z - 4 * Y);
      on = d <= 0.95 + fold && d >= 0.6 + fold && Math.abs(X) > 0.07 && Y > -0.72;
    }
    if (on) m[siteIndex(s, x, y, z)] = 1;
  }
  return m;
}

function sow3d(s: VolumetricSim, mask: Uint8Array | undefined, rnd: () => number): Uint8Array {
  const out = new Uint8Array(s.nx * s.ny * s.nz), cx = (s.nx - 1) / 2, cy = (s.ny - 1) / 2, cz = (s.nz - 1) / 2;
  const put = (x: number, y: number, z: number) => { const i = siteIndex(s, x, y, z); if (!mask || mask[i]) out[i] = 1; };
  for (let z = 0; z < s.nz; z++) for (let y = 0; y < s.ny; y++) for (let x = 0; x < s.nx; x++) {
    const seed = s.seed;
    if (seed.kind === 'mirror') {
      if (x > cx || y > cy || z > cz || rnd() >= seed.density) continue;
      if (Math.max(cx - x, cy - y, cz - z) > seed.radius) continue;
      for (const a of [x, s.nx - 1 - x]) for (const b of [y, s.ny - 1 - y]) for (const c of [z, s.nz - 1 - z]) put(a, b, c);
      continue;
    }
    if (rnd() < seed.density && (seed.kind === 'everywhere' || Math.hypot(x - cx, y - cy, z - cz) <= seed.radius)) put(x, y, z);
  }
  return out;
}

function hash(a: Uint8Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 0x01000193);
  return h >>> 0;
}

export function createColony(spec: SimSpec, seed: number): Colony {
  const rnd = mulberry32(seed), draw = () => Math.floor(rnd() * 0xffffffff);
  /** generations a finished pattern is left to rest before it is disturbed */
  const rest = spec.mode === 'conway' ? 10 : 4;
  let seen: number[] = [], epochAge = 0, repeats = 0;
  /** true when the automaton has died, frozen, started to repeat, or used up its allowance */
  const finished = (cells: Uint8Array, alive: number, minAlive: number): boolean => {
    const h = hash(cells);
    repeats = seen.includes(h) ? repeats + 1 : 0;
    seen.push(h); if (seen.length > MEMORY) seen.shift();
    epochAge++;
    return alive <= minAlive || repeats >= rest || (spec.lifetime !== undefined && epochAge >= spec.lifetime) || (spec.maxFill !== undefined && alive > spec.maxFill * cells.length);
  };
  const forget = () => { seen = []; epochAge = 0; repeats = 0; };
  const count = (a: Uint8Array) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] === 1) n++; return n; };

  let colony: Colony;
  const settle = (c: Colony) => { for (let i = 0; i < c.sites; i++) c.age[i] = c.state[i] === 1 ? Math.min(65535, c.age[i] + 1) : 0; };

  if (spec.mode === 'conway') {
    const { w, h, boundary } = spec, layers = spec.history ? 1 : spec.layers ?? 1, slots = spec.history ?? layers, size = w * h;
    const sow = (): LifeGrid => {
      const s = spec.seed;
      if (s.kind === 'soup') return seededGrid(w, h, draw(), s.density);
      const part = w / s.fold, motif = seededGrid(part, h, draw(), s.density), g = makeGrid(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g.cells[y * w + x] = motif.cells[y * part + (x % part)];
      return g;
    };
    /** drops a few long-lived small patterns onto a board that has settled; a symmetric board is sown afresh instead */
    const disturb = (g: LifeGrid): LifeGrid => {
      if (spec.seed.kind === 'motif' || count(g.cells) < size * 0.01) return sow();
      const out = { ...g, cells: g.cells.slice() };
      for (let n = 0; n < Math.max(3, size / 500); n++) {
        const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h);
        for (const [a, b] of n % 2 ? PATTERNS.glider : PATTERNS.rpentomino) out.cells[((y + b) % h) * w + ((x + a) % w)] = 1;
      }
      return out;
    };
    const boards = Array.from({ length: layers }, sow);
    const joined = () => { if (layers === 1) return boards[0].cells; const a = new Uint8Array(size * layers); boards.forEach((b, i) => a.set(b.cells, i * size)); return a; };
    colony = {
      sites: size * slots, state: new Uint8Array(size * slots), prev: new Uint8Array(size * slots), age: new Uint16Array(size * slots),
      generation: 0, population: 0, epoch: 0, head: 0,
      advance() {
        const all = joined();
        if (finished(all, count(all), layers)) { boards.forEach((b, i) => { boards[i] = disturb(b); }); forget(); this.epoch++; }
        else boards.forEach((b, i) => { boards[i] = step(b, CONWAY, boundary); });
        this.prev.set(this.state);
        this.generation++;
        if (spec.history) {
          this.head = (this.head + 1) % slots;
          this.state.set(boards[0].cells, this.head * size);
          this.prev.fill(0, this.head * size, (this.head + 1) * size); // a new slice: every cell on it is newly drawn
          this.age.fill(0, this.head * size, (this.head + 1) * size);
          this.population = count(boards[0].cells);
        } else { this.state.set(joined()); this.population = count(this.state); }
        settle(this);
      },
    };
    colony.state.set(joined()); colony.population = count(colony.state); settle(colony);
  } else {
    const mask = shapeMask(spec), topo = makeTopology({ ...spec, mask }, spec.rule.neighbourhood);
    colony = {
      sites: topo.sites, state: sow3d(spec, mask, rnd), prev: new Uint8Array(topo.sites), age: new Uint16Array(topo.sites),
      generation: 0, population: 0, epoch: 0, head: 0,
      advance() {
        const old = this.prev; this.prev = this.state;
        if (finished(this.prev, count(this.prev), 0)) { this.state = sow3d(spec, mask, rnd); forget(); this.epoch++; }
        else this.state = step3d(this.prev, topo, spec.rule, old);
        this.generation++; this.population = count(this.state);
        settle(this);
      },
    };
    colony.population = count(colony.state); settle(colony);
  }
  for (let i = 0; i < (spec.warmup ?? 0); i++) colony.advance();
  return colony;
}
