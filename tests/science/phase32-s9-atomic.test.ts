/** Phase 32, Stage 9 (atomic): coverage rows, the Life experiments' stated outcomes, and the maths of the new 3D views. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { liveCells, liveCount, liveIn, runHistory, sameGrid, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { COVERAGE_ATOMIC } from '@/modes/atomic/p32coverage';
import { PRESETS_ATOMIC, NO_DEATH } from '@/modes/sim/life/modes/atomic';
import { PRESETS } from '@/modes/sim/life/presets';
import type { LifePreset } from '@/modes/sim/life/presets';
import { SCHEMES } from '@/modes/atomic/periodic-table/schemes';
import { PHASE_DATA } from '@/modes/atomic/phases/phase';
import { NUCS } from '@/modes/atomic/nuclei/bindingData';
import { barrierTransmission, grid, solve1D } from '@/core/physics/quantum';
import nuclear from '@datasets/atomic/nuclear.json';
import particles from '@datasets/atomic/particles.json';
import {
  PP_PIECES, chainMoves, coexistenceSpec, countNodes, halfLifeHeight, nuclideColumns, particleColumns, projectAtoms, quantumStatesSpec, scaleNest, tally,
  trendColumns, trendRead, tunnelPoint, tunnelSurface, TREND_MAX_H, type ParticleIn,
} from '@/modes/atomic/s9/s9model';

const P = (id: string) => PRESETS_ATOMIC.find((p) => p.id === id)!;
const seedOf = (p: LifePreset) => seedFromString(p.seed);
const runA = (p: LifePreset, n: number, rule = p.rule) => { const w = p.compare?.blocked?.[0]?.(p.w, p.h); return runHistory(p.start(p.w, p.h, seedOf(p)), n, rule, p.boundary, w); };
const runB = (p: LifePreset, n: number) => { const w = p.compare?.blocked?.[1]?.(p.w, p.h); return runHistory((p.compare!.second ?? p.start)(p.w, p.h, seedOf(p)), n, p.rule, p.compare!.boundaryB ?? p.boundary, w); };
const shifted = (a: LifeGrid, b: LifeGrid, dx: number, dy: number) => {
  const A = liveCells(a).map(([x, y]) => `${x + dx},${y + dy}`).sort(), B = liveCells(b).map(([x, y]) => `${x},${y}`).sort();
  return A.length === B.length && A.every((v, i) => v === B[i]);
};
/** the Life lab's coarse sensor: one pixel per k × k block, lit when any cell in it is live */
const sensorLit = (g: LifeGrid, k: number, r?: { x0: number; y0: number; x1: number; y1: number }) => {
  const lit = new Set<string>();
  for (const [x, y] of liveCells(g)) if (!r || (x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1)) lit.add(`${Math.floor(x / k)},${Math.floor(y / k)}`);
  return lit.size;
};

describe('Stage 9 atomic: coverage rows', () => {
  it('every App.tsx atomic route has a row; entries start with #/atomic/; Life ids exist with key atomic/…', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    const block = app.split("mode === 'atomic'")[1].split('else if (mode ===')[0];
    const routes = [...block.matchAll(/path\[1\] === '([a-z]+)'/g)].map((m) => m[1]);
    const have = new Set(COVERAGE_ATOMIC.map((r) => r.route.split('?')[0].split('/')[0]));
    for (const r of [...routes, 'table']) expect(have.has(r), r).toBe(true);
    for (const r of COVERAGE_ATOMIC) {
      expect(r.mode).toBe('atomic');
      expect(r.entry.startsWith('#/atomic/'), r.entry).toBe(true);
      const p = PRESETS_ATOMIC.find((x) => x.id === r.life);
      expect(p, r.route).toBeTruthy();
      expect(p!.key.startsWith('atomic/')).toBe(true);
      if (r.status === 'covered') expect(r.scene).toBe('3d');
    }
    // every tab of the nuclei and quantum views
    for (const t of ['nuclei?tab=binding', 'nuclei?tab=chart', 'nuclei?tab=decay', 'nuclei?tab=stars', 'quantum?tab=states', 'quantum?tab=tunnel', 'phases/lj']) expect(COVERAGE_ATOMIC.some((r) => r.route === t), t).toBe(true);
  });
  it('Life presets: unique ids, registered, a question, a limit, distinct starts', () => {
    const ids = PRESETS_ATOMIC.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(COVERAGE_ATOMIC.length);
    for (const p of PRESETS_ATOMIC) {
      expect(PRESETS.some((q) => q.id === p.id), p.id).toBe(true);
      expect(p.id).toBe(`atomic-${p.key.slice('atomic/'.length)}`);
      expect(p.question.trim().endsWith('?'), p.id).toBe(true);
      expect(p.breaks.length, p.id).toBeGreaterThan(40);
      expect(p.expect.length, p.id).toBeGreaterThan(40);
    }
    const starts = PRESETS_ATOMIC.map((p) => `${p.presentation}|${p.w}x${p.h}|${liveCells(p.start(p.w, p.h, seedOf(p))).join(';')}`);
    expect(new Set(starts).size).toBe(starts.length);
  });
});

describe('Stage 9 atomic: every Life expectation holds in the engine', () => {
  it('table: four blinkers, 12 cells always, period 2', () => {
    const h = runA(P('atomic-table'), 20);
    expect(h.every((g) => liveCount(g) === 12)).toBe(true);
    for (let k = 0; k + 2 <= 20; k++) expect(sameGrid(h[k], h[k + 2])).toBe(true);
    expect(sameGrid(h[0], h[1])).toBe(false);
  });
  it('element: the masked square holds 9 cells, the same 9 at even generations', () => {
    const p = P('atomic-element'), h = runA(p, 30);
    for (let k = 0; k <= 30; k++) expect(liveIn(h[k], p.mask!), `gen ${k}`).toBe(9);
    const inMask = (g: LifeGrid) => liveCells(g).filter(([x, y]) => x >= p.mask!.x0 && x <= p.mask!.x1 && y >= p.mask!.y0 && y <= p.mask!.y1).join(';');
    for (let k = 0; k <= 30; k += 2) expect(inMask(h[k])).toBe(inMask(h[0]));
    expect(inMask(h[1])).not.toBe(inMask(h[0]));
  });
  it('molecules: blocks apart never change; touching blocks change at generation 1', () => {
    const p = P('atomic-molecules'), a = runA(p, 30), b = runB(p, 1);
    expect(liveCount(a[0])).toBe(8);
    expect(a.every((g) => sameGrid(g, a[0]))).toBe(true);
    expect(sameGrid(b[0], b[1])).toBe(false);
  });
  it('lab: the toad keeps 6 cells, changes shape, and is back after 2', () => {
    const p = P('atomic-lab'), h = runA(p, 2);
    expect(liveIn(h[0], p.mask!)).toBe(6);
    expect(liveIn(h[1], p.mask!)).toBe(6);
    expect(sameGrid(h[0], h[1])).toBe(false);
    expect(sameGrid(h[0], h[2])).toBe(true);
  });
  it('reactions: B stays at 7; A starts at 5 and changes within 3 generations, and keeps changing', () => {
    const p = P('atomic-reactions'), a = runA(p, 40), b = runB(p, 40);
    expect(b.every((g) => liveCount(g) === 7)).toBe(true);
    expect(liveCount(a[0])).toBe(5);
    expect(a.slice(1, 4).some((g) => liveCount(g) !== 5)).toBe(true);
    expect(new Set(a.map(liveCount)).size).toBeGreaterThan(5);
  });
  it('materials: perfect lattice of 36 blocks never changes; the defect heals in one generation', () => {
    const p = P('atomic-materials'), a = runA(p, 20), b = runB(p, 20);
    expect(p.boundary).toBe('torus');
    expect(liveCount(a[0])).toBe(144);
    expect(a.every((g) => sameGrid(g, a[0]))).toBe(true);
    expect(liveCount(b[0])).toBe(143);
    expect(sameGrid(b[1], a[0])).toBe(true);
    for (let k = 1; k <= 20; k++) expect(sameGrid(b[k], a[k])).toBe(true);
  });
  it('phases: sparse board settles to 10 cells by generation 10; dense board still changing at 100', () => {
    const p = P('atomic-phases'), a = runA(p, 100), b = runB(p, 103);
    for (let k = 10; k <= 100; k++) expect(liveCount(a[k]), `gen ${k}`).toBe(10);
    expect(liveCount(b[100])).toBeGreaterThan(0);
    expect(sameGrid(b[100], b[101]) || sameGrid(b[100], b[102])).toBe(false);
  });
  it('phases-lj: classic count falls at some point; the no-death variant never falls and keeps every cell', () => {
    const p = P('atomic-phases-lj');
    expect(p.rules?.[0]).toBe(p.rule);
    expect(p.rules?.[1]).toBe(NO_DEATH);
    expect(NO_DEATH.label.startsWith('Variant')).toBe(true);
    const c = runA(p, 60).map(liveCount);
    expect(c.some((v, i) => i > 0 && v < c[i - 1])).toBe(true);
    const v = runA(p, 60, NO_DEATH);
    for (let k = 1; k <= 60; k++) {
      expect(liveCount(v[k])).toBeGreaterThanOrEqual(liveCount(v[k - 1]));
      for (let i = 0; i < v[k].cells.length; i++) if (v[k - 1].cells[i]) expect(v[k].cells[i]).toBe(1);
    }
  });
  it('particles: glider moves (+5, +5) in 20 generations; the spaceship moves 2 cells left every 4', () => {
    const p = P('atomic-particles'), h = runA(p, 20);
    const top = (g: LifeGrid) => { const t = { ...g, cells: g.cells.slice() }; for (let y = 14; y < g.h; y++) for (let x = 0; x < g.w; x++) t.cells[y * g.w + x] = 0; return t; };
    const bot = (g: LifeGrid) => { const t = { ...g, cells: g.cells.slice() }; for (let y = 0; y < 16; y++) for (let x = 0; x < g.w; x++) t.cells[y * g.w + x] = 0; return t; };
    expect(liveCount(top(h[0]))).toBe(5);
    expect(shifted(top(h[0]), top(h[20]), 5, 5)).toBe(true);
    expect(liveCount(bot(h[0]))).toBe(9);
    for (let k = 0; k + 4 <= 20; k += 4) expect(shifted(bot(h[k]), bot(h[k + 4]), -2, 0)).toBe(true);
  });
  it('quantum-states: blinker + pulsar repeat first at generation 6', () => {
    const h = runA(P('atomic-quantum-states'), 12);
    expect(liveCount(h[0])).toBe(3 + 48);
    for (const k of [1, 2, 3, 4, 5]) expect(sameGrid(h[0], h[k]), `gen ${k}`).toBe(false);
    expect(sameGrid(h[0], h[6])).toBe(true);
    expect(sameGrid(h[0], h[12])).toBe(true);
  });
  it('quantum-tunnel: nothing crosses the solid wall; cells cross through the opening', () => {
    const p = P('atomic-quantum-tunnel'), a = runA(p, 160), b = runB(p, 160);
    const right = (g: LifeGrid) => liveIn(g, { x0: 16, y0: 0, x1: g.w - 1, y1: g.h - 1 });
    expect(a.every((g) => right(g) === 0)).toBe(true);
    expect(b.some((g) => right(g) > 0)).toBe(true);
  });
  it('nuclei-binding: domino gone, L → block, line upright, block unchanged; the new block stays', () => {
    const p = P('atomic-nuclei-binding'), h = runA(p, 10), r = p.regions!;
    expect(r.map((x) => liveIn(h[0], x.rect))).toEqual([2, 3, 3, 4]);
    expect(r.map((x) => liveIn(h[1], x.rect))).toEqual([0, 4, 3, 4]);
    expect(liveIn(h[10], r[1].rect)).toBe(4);
    const line = (g: LifeGrid) => liveCells(g).filter(([x]) => x >= 16 && x <= 22);
    expect(new Set(line(h[0]).map(([, y]) => y)).size).toBe(1);
    expect(new Set(line(h[1]).map(([x]) => x)).size).toBe(1);
  });
  it('nuclei-chart: the line settles by 6 into 12 cells of period 2; the R-pentomino is still changing at 100', () => {
    const p = P('atomic-nuclei-chart'), a = runA(p, 102), b = runB(p, 40);
    for (let k = 6; k + 2 <= 40; k++) expect(sameGrid(b[k], b[k + 2])).toBe(true);
    expect(sameGrid(b[5], b[7])).toBe(false);
    expect(liveCount(b[6])).toBe(12);
    expect(sameGrid(a[100], a[101]) || sameGrid(a[100], a[102])).toBe(false);
  });
  it('nuclei-decay: the T passes through the stated counts and is period 2 from generation 9; replay is identical', () => {
    const p = P('atomic-nuclei-decay'), h = runA(p, 40), h2 = runA(p, 40);
    expect(h.slice(0, 10).map(liveCount)).toEqual([4, 7, 6, 6, 8, 8, 12, 12, 20, 12]);
    expect(sameGrid(h[8], h[10])).toBe(false);
    for (let k = 9; k + 2 <= 40; k++) expect(sameGrid(h[k], h[k + 2])).toBe(true);
    expect(liveCount(h[9])).toBe(12);
    for (let k = 0; k <= 40; k++) expect(sameGrid(h[k], h2[k])).toBe(true);
  });
  it('nuclei-stars: head-on gliders end as one block; one row lower leaves nothing', () => {
    const p = P('atomic-nuclei-stars'), a = runA(p, 60), b = runB(p, 60);
    expect(liveCount(a[0])).toBe(10);
    expect(liveCount(a[60])).toBe(4);
    expect(sameGrid(a[60], a[59])).toBe(true);
    const c = liveCells(a[60]), xs = c.map(([x]) => x), ys = c.map(([, y]) => y);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(1); expect(Math.max(...ys) - Math.min(...ys)).toBe(1);
    expect(liveCount(b[0])).toBe(10);
    expect(liveCount(b[60])).toBe(0);
  });
  it('scale: the sensor never lights more pixels than live cells; block = 1 pixel; the crossing glider ≤ 4', () => {
    const p = P('atomic-scale');
    expect(p.compare?.sameRun && p.compare.subsampleB).toBe(4);
    const h = runA(p, 80);
    for (const g of h) {
      expect(sensorLit(g, 4)).toBeLessThanOrEqual(liveCount(g));
      expect(sensorLit(g, 4, { x0: 22, y0: 2, x1: 27, y1: 7 })).toBe(1);
    }
    for (let k = 0; k <= 80; k++) expect(sensorLit(h[k], 4, { x0: 0, y0: 0, x1: 31, y1: 31 }) - 1).toBeLessThanOrEqual(4);
  });
});

describe('Stage 9 atomic: maths of the new 3D views', () => {
  it('trend landscape: 118 columns within range; F is the tallest for electronegativity and ranks 1', () => {
    const en = SCHEMES.find((s) => s.id === 'electronegativity')!;
    const cols = trendColumns(en);
    expect(cols.length).toBe(118);
    for (const c of cols) { expect(c.h).toBeGreaterThan(0); expect(c.h).toBeLessThanOrEqual(0.15 + TREND_MAX_H + 1e-9); }
    const top = cols.reduce((a, b) => (b.h > a.h ? b : a));
    expect(top.key).toBe('9');
    expect(trendRead(en, 9).rank).toBe(1);
    const fam = SCHEMES.find((s) => s.id === 'family')!;
    expect(trendRead(fam, 9).rank).toBeNull();
    // distinct table positions
    expect(new Set(cols.map((c) => `${c.x},${c.z}`)).size).toBe(118);
  });
  it('particle columns: heights rise with mass; top quark tallest; massless flat', () => {
    const ps = (particles as unknown as { particles: ParticleIn[] }).particles;
    const cols = particleColumns(ps, () => '#fff');
    const h = (id: string) => cols.find((c) => c.key === id)!.h;
    expect(h('e')).toBeLessThan(h('mu')); expect(h('mu')).toBeLessThan(h('tau')); expect(h('W')).toBeLessThan(h('t'));
    expect(Math.max(...cols.map((c) => c.h))).toBe(h('t'));
    expect(h('photon')).toBe(0.05);
    expect(h('t') - h('e')).toBeCloseTo(0.5 * Math.log10(172560 / 0.51099895), 6);
  });
  it('quantum states: the box’s level n has n − 1 nodes; one slice per level plus the potential', () => {
    const g = grid(-0.5, 0.5, 500), V = g.x.map(() => 0), { E, psi } = solve1D(V, g.dx, 4);
    psi.forEach((p, n) => expect(countNodes(p)).toBe(n));
    const spec = quantumStatesSpec(g.x, V, E, psi, 1);
    expect(spec.lines!.length).toBe(1 + 2 * E.length);
    const zs = new Set(spec.lines!.slice(1).map((l) => l.pts[0][2]));
    expect(zs.size).toBe(E.length);
  });
  it('tunnel surface: values are the barrier formula, in [0, 1], and fall with width below the top', () => {
    const s = tunnelSurface(1);
    expect(s.y.length).toBe(s.nx * s.nz);
    expect(Math.max(...s.T)).toBeLessThanOrEqual(1); expect(Math.min(...s.T)).toBeGreaterThanOrEqual(0);
    expect(s.T[3 * s.nx + 5]).toBeCloseTo(barrierTransmission(s.E[5], 1, s.a[3]), 12);
    expect(tunnelPoint(1, 0.5, 0.5)[1]).toBeCloseTo(2 * barrierTransmission(0.5, 1, 0.5), 12);
    expect(barrierTransmission(0.5, 1, 1)).toBeLessThan(barrierTransmission(0.5, 1, 0.5));
  });
  it('nuclide columns: one per nuclide; Ni-62 tallest by B/A; stable tallest by half-life', () => {
    const b = nuclideColumns(NUCS, 'perA');
    expect(b.length).toBe(NUCS.length);
    expect(b.reduce((x, y) => (y.h > x.h ? y : x)).key).toBe('28-62');
    const c = nuclideColumns(NUCS, 'halflife');
    const fe56 = c.find((x) => x.key === '26-56')!;
    expect(fe56.h).toBe(Math.max(...c.map((x) => x.h)));
    expect(halfLifeHeight({ stable: false, halfLifeS: 1e-9 })).toBeCloseTo(0.05, 9);
    expect(halfLifeHeight({ stable: false, halfLifeS: 1 })).toBeGreaterThan(halfLifeHeight({ stable: false, halfLifeS: 1e-3 }));
  });
  it('decay path: every U-238 series move matches its mode (α: ΔZ −2, ΔA −4; β: ΔZ +1, ΔA 0)', () => {
    const steps = (nuclear as unknown as { chains: { steps: { Z: number; A: number; mode: string }[] }[] }).chains[0].steps;
    const m = chainMoves(steps);
    expect(m.length).toBe(steps.length - 1);
    expect(m.every((x) => x.consistent)).toBe(true);
    expect(steps[steps.length - 1]).toMatchObject({ Z: 82, A: 206 });
  });
  it('pp chain pieces: nucleons and charge balance in every step', () => {
    for (const s of PP_PIECES) { const i = tally(s.inp), o = tally(s.out); expect(o.nucleons).toBe(i.nucleons); expect(o.charge).toBe(i.charge); }
  });
  it('coexistence: liquid denser than vapour below Tc; the two branches close in at the top of the table', () => {
    const rows = PHASE_DATA.water.saturationTable.rows.map((r) => ({ T: r.T, p: r.pMPa * 1e6, rhoL: r.rhoL, rhoV: r.rhoV }));
    const s = coexistenceSpec(rows, 373.124);
    expect(s.at!.rhoL / s.at!.rhoV).toBeGreaterThan(1000);
    expect(s.at!.p).toBeGreaterThan(9e4); expect(s.at!.p).toBeLessThan(1.1e5);
    const last = rows[rows.length - 1];
    expect(last.rhoL / last.rhoV).toBeLessThan(2);
    expect(PHASE_DATA.water.critical.T - last.T).toBeLessThan(1);
    expect(coexistenceSpec(rows, 10).at).toBeNull();
  });
  it('scale nest: sizes keep their ratios; zoom decides what is shown', () => {
    const rungs = [{ level: 'nucleus' as const, w: 1e-14, h: 1e-14, color: '#f00' }, { level: 'atom' as const, w: 2.6e-10, h: 2.6e-10, color: '#0ff' }, { level: 'object' as const, w: 0.02, h: 0.01, color: '#fff' }];
    const a = scaleNest(rungs, Math.log10(0.02 / 0.6));
    expect(a.shown).toEqual(['object']); expect(a.tooSmall).toEqual(['nucleus', 'atom']);
    const b = scaleNest(rungs, Math.log10(2.6e-10 / 0.6));
    expect(b.shown).toContain('atom'); expect(b.tooLarge).toEqual(['object']);
    const c = scaleNest(rungs, -12);
    const r = (k: string) => c.spec.balls!.find((x) => x.key === k)?.r;
    expect(c.shown).toEqual(['nucleus', 'atom'].filter((k) => r(k) !== undefined));
    if (r('nucleus') && r('atom')) expect(r('atom')! / r('nucleus')!).toBeCloseTo(2.6e4, 6);
  });
  it('flat projection: fits the box, keeps order back to front', () => {
    const pts = projectAtoms([{ x: 0, y: 0, z: 1, r: 0.3, color: 'a' }, { x: 2, y: 1, z: -1, r: 0.3, color: 'b' }], 200, 100, 10);
    expect(pts.map((p) => p.i)).toEqual([1, 0]);
    for (const p of pts) { expect(p.cx).toBeGreaterThanOrEqual(10 - 1e-9); expect(p.cx).toBeLessThanOrEqual(190 + 1e-9); }
  });
});

describe('Stage 9 atomic: privacy', () => {
  it('new files store and send nothing', () => {
    const files = [...readdirSync('src/modes/atomic/s9').map((f) => `src/modes/atomic/s9/${f}`), 'src/modes/atomic/p32coverage.ts', 'src/modes/sim/life/modes/atomic.ts'];
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
});
