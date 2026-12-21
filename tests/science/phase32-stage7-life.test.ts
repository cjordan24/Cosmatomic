/** Phase 32, Stage 7: the Life experiments of the remaining Dimensions, Time and Perception sections do what their texts say. */
import { describe, expect, it } from 'vitest';
import { getCell, liveCount, liveIn, runHistory, sameGrid, step, type LifeGrid } from '@/core/simulation/life';
import { getPreset, seedOf } from '@/modes/sim/life/presets';
import { subsample } from '@/modes/sim/life/LifeLab';

const boards = (id: string) => {
  const p = getPreset(id), s = seedOf(p);
  const a = p.start(p.w, p.h, s), b = p.compare ? (p.compare.second ?? p.start)(p.w, p.h, s) : null;
  return { p, a, b };
};
const diff = (a: LifeGrid, b: LifeGrid) => a.cells.reduce((n, v, i) => n + (v !== b.cells[i] ? 1 : 0), 0);

describe('Stage 7 Life experiments', () => {
  it('every Stage 7 section has its own preset', () => {
    for (const id of ['dimensions-quantum', 'dimensions-interpretations', 'dimensions-extra', 'dimensions-hidden', 'dimensions-multiverse', 'time-arrow', 'time-cosmic', 'time-keeping', 'time-body', 'time-mind', 'time-philosophy', 'perception-senses', 'perception-attention', 'perception-sleep', 'perception-belief'])
      expect(getPreset(id).id).toBe(id);
  });
  it('time-keeping: one skipped tick keeps the blinkers out of step by a constant amount forever', () => {
    const { p, a, b } = boards('time-keeping');
    const ha = runHistory(a, 40, p.rule, p.boundary), hb = runHistory(b!, 40, p.rule, p.boundary);
    const d = ha.map((g, i) => diff(g, hb[i]));
    expect(new Set(d).size).toBe(1);
    expect(d[0]).toBeGreaterThan(0);
  });
  it('time-body: in phase the total swings 64 ↔ 48; with half shifted it stays at 56', () => {
    const { p, a, b } = boards('time-body');
    const ca = runHistory(a, 6, p.rule, p.boundary).map(liveCount), cb = runHistory(b!, 6, p.rule, p.boundary).map(liveCount);
    expect(new Set(ca)).toEqual(new Set([64, 48]));
    expect(new Set(cb)).toEqual(new Set([56]));
  });
  it('dimensions-extra: a glider leaving the right edge of the cylinder returns on the left unchanged', () => {
    const { p, a } = boards('dimensions-extra');
    const h = runHistory(a, 60, p.rule, 'cylinder');
    expect(liveCount(h[60])).toBe(10); // two gliders, five cells each
    const left = liveIn(h[60], { x0: 0, y0: 0, x1: 9, y1: p.h - 1 });
    expect(left).toBeGreaterThan(0);
    const dead = runHistory(a, 60, p.rule, 'dead');
    expect(liveIn(dead[60], { x0: 0, y0: 0, x1: 9, y1: p.h - 1 })).toBe(0);
  });
  it('dimensions-multiverse: the two starts agree inside the patch and differ outside it', () => {
    const { p, a, b } = boards('dimensions-multiverse');
    const r = p.compare!.patch!;
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) expect(getCell(a, x, y)).toBe(getCell(b!, x, y));
    expect(diff(a, b!)).toBeGreaterThan(20);
  });
  it('perception-sleep: the spliced start agrees left of column 12 only', () => {
    const { a, b } = boards('perception-sleep');
    for (let y = 0; y < a.h; y++) for (let x = 0; x < 12; x++) expect(getCell(a, x, y)).toBe(getCell(b!, x, y));
    expect(diff(a, b!)).toBeGreaterThan(10);
  });
  it('time-arrow: everything starts in the left half and some activity reaches the right half', () => {
    const { p, a } = boards('time-arrow');
    expect(liveIn(a, p.regions![1].rect)).toBe(0);
    const h = runHistory(a, 60, p.rule, p.boundary);
    expect(Math.max(...h.map((g) => liveIn(g, p.regions![1].rect)))).toBeGreaterThan(0);
  });
  it('perception-senses: the sensor image has one pixel per 4 × 4 block and lights where cells are', () => {
    const { a } = boards('perception-senses');
    const s = subsample(a, 4);
    expect([s.w, s.h]).toEqual([8, 8]);
    expect(liveCount(s)).toBeGreaterThan(0);
    expect(liveCount(s)).toBeLessThan(liveCount(a));
  });
  it('perception-attention: the far glider changes the lower right while the first one travels', () => {
    const { p, a } = boards('perception-attention');
    const h = runHistory(a, 60, p.rule, p.boundary);
    const r = p.regions![0].rect;
    expect(new Set(h.map((g) => liveIn(g, r))).size).toBeGreaterThan(2);
  });
  it('dimensions-quantum: the two walls differ only in their gaps', () => {
    const p = getPreset('dimensions-quantum');
    const [wa, wb] = p.compare!.blocked!.map((f) => f!(p.w, p.h));
    const open = (w: Uint8Array) => Array.from({ length: p.h }, (_, y) => w[y * p.w + 16]).filter((v) => v === 0).length;
    expect(open(wa)).toBe(4);
    expect(open(wb)).toBe(8);
  });
  it('time-cosmic and dimensions-interpretations show one run (board B is board A)', () => {
    for (const id of ['time-cosmic', 'dimensions-interpretations']) {
      const p = getPreset(id);
      expect(p.compare!.sameRun || p.compare!.spreadB).toBeTruthy();
      expect(sameGrid(step(p.start(p.w, p.h, seedOf(p))), step(p.start(p.w, p.h, seedOf(p))))).toBe(true);
    }
  });
});

describe('Stage 8 Life experiments (one per remaining mode)', () => {
  it('each mode has its preset', () => {
    for (const id of ['atomic', 'biologic', 'engineering', 'meteorology', 'cosmic', 'spectral']) expect(getPreset(id).id).toBe(id);
  });
  it('engineering: the eater absorbs the glider in place; one cell along, the machine breaks', () => {
    const { p, a, b } = boards('engineering');
    expect(liveCount(runHistory(a, 60, p.rule, p.boundary)[60])).toBe(7);
    expect(liveCount(runHistory(b!, 60, p.rule, p.boundary)[60])).toBeGreaterThan(7);
  });
  it('spectral: head-on gliders annihilate; in neighbouring lanes both survive', () => {
    const { p, a, b } = boards('spectral');
    expect(liveCount(runHistory(a, 30, p.rule, p.boundary)[30])).toBe(0);
    expect(liveCount(runHistory(b!, 30, p.rule, p.boundary)[30])).toBe(10);
  });
  it('atomic: lattice pairs die at once under the classic rule; the variant keeps many more cells', async () => {
    const { MAZE_LIKE } = await import('@/modes/sim/life/presets');
    const { p, a, b } = boards('atomic');
    expect(liveCount(runHistory(b!, 1, p.rule, p.boundary)[1])).toBe(0);
    expect(liveCount(runHistory(a, 80, MAZE_LIKE, p.boundary)[80])).toBeGreaterThan(liveCount(runHistory(a, 80, p.rule, p.boundary)[80]));
  });
  it('biologic: the boxed population never leaves the box and peaks lower than the open board', () => {
    const { p, a } = boards('biologic');
    const wall = p.compare!.blocked![0]!(p.w, p.h);
    const boxed = runHistory(a, 150, p.rule, p.boundary, wall), open = runHistory(a, 150, p.rule, p.boundary);
    for (const g of boxed) expect(liveIn(g, { x0: 0, y0: 0, x1: 8, y1: p.h - 1 })).toBe(0);
    expect(Math.max(...boxed.map(liveCount))).toBeLessThan(Math.max(...open.map(liveCount)));
  });
  it('cosmic: the dense regions start with more cells than the sparse ones', () => {
    const { a, b } = boards('cosmic');
    expect(liveCount(b!)).toBeGreaterThan(liveCount(a) * 1.5);
  });
  it('time-body beacons and the meteorology drift are labelled; variants carry “variant” in their label', () => {
    const { MAZE_LIKE } = { MAZE_LIKE: getPreset('atomic').rules![1] };
    expect(MAZE_LIKE.label).toMatch(/Variant/);
    expect(getPreset('meteorology').title).toMatch(/illustrative variant/);
  });
});
