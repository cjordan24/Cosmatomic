/** Phase 32, Stage 9 — Meteorology: every route and tab has a coverage row, a Life experiment whose stated outcome the
 *  engine reproduces, and (where covered) a 3D scene built from the route's own model that a control changes. */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONWAY, centroid, liveCount, liveIn, runHistory, sameGrid, step, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { formatSig } from '@/core/units/units';
import { effectiveTemp, standardAtmosphere } from '@/core/meteorology/atmosphere';
import { COVERAGE_METEOROLOGY } from '@/modes/meteorology/p32coverage';
import { MET_CROWDED, PRESETS_METEOROLOGY } from '@/modes/sim/life/modes/meteorology';
import { SCENES, bandShare, cubePoints, num, ramp, sandboxPlanet, stabilityClass, type Prim, type S9Scene } from '@/modes/meteorology/s9/model';
import { S9_SCENE_IDS, hasS9Scene } from '@/modes/meteorology/s9/ids';
import { flatBounds } from '@/modes/meteorology/s9/S9Flat';
import { planetFromQuery } from '@/modes/meteorology/sandbox/SandboxView';

const ROOT = join(__dirname, '../..');
const sceneId = (route: string) => route.replace('?tab=', '-');
const queryOf = (entry: string) => new URLSearchParams(entry.split('?')[1] ?? '');
const preset = (route: string) => PRESETS_METEOROLOGY.find((p) => p.id === `meteorology-${route}`)!;
const starts = (id: string): [LifeGrid, LifeGrid | null] => { const p = preset(id), s = seedFromString(p.seed); return [p.start(p.w, p.h, s), p.compare ? (p.compare.second ?? p.start)(p.w, p.h, s) : null]; };
const finite = (p: Prim) => (p.k === 'line' ? p.pts.flat() : p.k === 'box' ? [...p.p, ...p.s] : p.k === 'ball' ? [...p.p, p.r] : p.p).every(Number.isFinite);

describe('Stage 9 Meteorology coverage rows', () => {
  const routes = ['structure', 'air', 'radiation', 'motion', 'storms', 'atlas', 'climates', 'records', 'planets', 'iceages', 'deeptime', 'oceans', 'human', 'future', 'sandbox', 'validation'];
  it('one row per route or tab: 43 rows, every route of App.tsx present', () => {
    expect(COVERAGE_METEOROLOGY).toHaveLength(43);
    const app = readFileSync(join(ROOT, 'src/App.tsx'), 'utf8');
    for (const r of routes.filter((x) => x !== 'structure')) expect(app).toContain(`path[1] === '${r}'`);
    for (const r of routes) expect(COVERAGE_METEOROLOGY.some((row) => row.route.split('?')[0] === r)).toBe(true);
    expect(new Set(COVERAGE_METEOROLOGY.map((r) => r.route)).size).toBe(43);
  });
  it('every entry starts with #/meteorology/ and every Life id exists with key meteorology/...', () => {
    for (const row of COVERAGE_METEOROLOGY) {
      expect(row.entry.startsWith('#/meteorology/')).toBe(true);
      expect(row.mode).toBe('meteorology');
      const p = PRESETS_METEOROLOGY.find((x) => x.id === row.life);
      expect(p, row.route).toBeTruthy();
      expect(p!.key).toBe(`meteorology/${row.route.split('?')[0]}`);
    }
  });
  it('covered means 3D + Life; partial rows say why', () => {
    for (const row of COVERAGE_METEOROLOGY) {
      if (row.status === 'covered') { expect(row.scene).toBe('3d'); expect(row.life).toBeTruthy(); }
      else expect((row.note ?? '').length).toBeGreaterThan(30);
    }
    expect(COVERAGE_METEOROLOGY.filter((r) => r.status === 'covered')).toHaveLength(37);
  });
  it('every covered row other than the Stage 8 storm lab and the atlas globe has a Stage 9 scene, opened by do=3d', () => {
    for (const row of COVERAGE_METEOROLOGY.filter((r) => r.status === 'covered' && !['storms', 'atlas'].includes(r.route))) {
      expect(hasS9Scene(sceneId(row.route)), row.route).toBe(true);
      expect(queryOf(row.entry).get('do')).toBe('3d');
    }
    expect(Object.keys(SCENES).sort()).toEqual([...S9_SCENE_IDS].sort());
    for (const row of COVERAGE_METEOROLOGY.filter((r) => r.scene === '2d')) expect(hasS9Scene(sceneId(row.route))).toBe(false);
  });
  it('every route and tab view mounts its strip (3D button + Life link)', () => {
    const files = readdirSync(join(ROOT, 'src/modes/meteorology'), { recursive: true }).map(String).filter((f) => f.endsWith('.tsx') && !f.startsWith('s9'));
    const all = files.map((f) => readFileSync(join(ROOT, 'src/modes/meteorology', f), 'utf8')).join('\n');
    for (const row of COVERAGE_METEOROLOGY) expect(all, row.route).toContain(`<MetS9 id="${sceneId(row.route)}" route="${row.route.split('?')[0]}" />`);
  });
});

describe('Stage 9 Meteorology scenes', () => {
  const covered = COVERAGE_METEOROLOGY.filter((r) => hasS9Scene(sceneId(r.route)));
  it('each entry opens a working state: the entry value reaches the control, readouts are numbers, geometry is finite', () => {
    for (const row of covered) {
      const q = queryOf(row.entry), s = SCENES[sceneId(row.route)](q);
      const key = s.control.key;
      if (q.has(key)) expect(String(s.control.value), row.route).toBe(q.get(key));
      for (const [, v] of s.readout) expect(v, row.route).not.toMatch(/NaN|undefined|Infinity/);
      expect(s.prims.every(finite), row.route).toBe(true);
      expect(s.description.length).toBeGreaterThan(30);
      expect(flatBounds(s.prims).every(Number.isFinite)).toBe(true);
    }
  });
  it('changing the control changes both the scene and the readout', () => {
    for (const row of covered) {
      const id = sceneId(row.route), q = queryOf(row.entry), a: S9Scene = SCENES[id](q), c = a.control;
      const other = c.kind === 'range' ? String(c.value === c.min ? c.max : c.min) : c.options.find(([v]) => v !== c.value)![0];
      const q2 = new URLSearchParams(q); q2.set(c.key, other);
      const b = SCENES[id](q2);
      expect(JSON.stringify(b.readout), id).not.toBe(JSON.stringify(a.readout));
      expect(JSON.stringify(b.prims), id).not.toBe(JSON.stringify(a.prims));
    }
  });
  it('scenes use the route models: standard atmosphere, effective temperature, cube volumes, pH dots', () => {
    const st = SCENES.structure(new URLSearchParams('z=12000'));
    expect(st.readout.find(([k]) => k === 'Temperature')![1]).toBe(`${formatSig(standardAtmosphere(12000).T, 4)} K`);
    expect(st.readout.find(([k]) => k === 'Layer')![1]).toBe('tropopause');
    const bud = SCENES['radiation-budget'](new URLSearchParams('albedo=0.294'));
    expect(bud.readout.find(([k]) => k === 'Effective temperature')![1]).toBe(`${formatSig(effectiveTemp(1361, 0.294), 4)} K`);
    const w = SCENES['motion-water'](new URLSearchParams('res=6'));
    expect(w.readout.find(([k]) => k.startsWith('Cube side'))![1]).toBe('23.5 km'); // ∛12,900 km³ = 23.45
    expect(SCENES['oceans-change'](new URLSearchParams('dph=0.3')).readout.find(([k]) => k.startsWith('Dots'))![1]).toBe('80'); // 40 × 10^0.3 = 79.6
    expect(SCENES['future-earth'](new URLSearchParams('ph=two')).readout.find(([k]) => k.startsWith('H⁺'))![1]).toBe('1.41 ×'); // 10^(8.16 − 8.01)
  });
  it('helpers: band share, stability class, ramp, deterministic points, address parsing', () => {
    expect(bandShare([[3, 60]])).toBeCloseTo(1, 4);
    expect(bandShare([])).toBe(0);
    const co2 = bandShare([[14, 16]]), win = bandShare([[8, 13]]);
    expect(co2).toBeGreaterThan(0.05); expect(co2).toBeLessThan(0.2);
    expect(win).toBeGreaterThan(co2); // the 8–13 µm range sits at the peak of a 288 K glow
    expect(stabilityClass(10, 6)).toBe('Absolutely unstable');
    expect(stabilityClass(5, 6)).toBe('Absolutely stable');
    expect(stabilityClass(7, 6)).toBe('Conditionally unstable');
    expect(stabilityClass(6, 6)).toBe('Neutral');
    expect(ramp(0, 0, 1)).toBe('#5b8cff'); expect(ramp(1, 0, 1)).toBe('#ff6a6a'); expect(ramp(9, 0, 1)).toBe('#ff6a6a');
    expect(cubePoints(5)).toEqual(cubePoints(5));
    expect(cubePoints(50).every((p) => p.every((v) => v >= 0 && v < 1))).toBe(true);
    expect(num(new URLSearchParams('a=5'), 'a', 1, 0, 3)).toBe(3);
    expect(num(new URLSearchParams('a='), 'a', 1, 0, 3)).toBe(1);
  });
  it('the sandbox scene reads the address exactly as the sandbox page does', () => {
    for (const s of ['', 'preset=mars', 'A=0.5&d=2', 'preset=venus&p=10&mmw=30', 'm=2&r=9000&int=5']) {
      const q = new URLSearchParams(s);
      expect(sandboxPlanet(q)).toEqual(planetFromQuery(q).planet);
    }
  });
  it('the flat fallback frames every primitive', () => {
    const [x, y, w, h] = flatBounds([{ k: 'ball', p: [0, 0, 0], r: 1, c: '#fff' }, { k: 'box', p: [4, 2, 0], s: [2, 2, 2], c: '#fff' }]);
    expect(x).toBeLessThanOrEqual(-1); expect(x + w).toBeGreaterThanOrEqual(5); expect(y).toBeLessThanOrEqual(-3); expect(y + h).toBeGreaterThanOrEqual(1);
  });
});

describe('Stage 9 Meteorology Life experiments', () => {
  it('one per route, each with its own question, seed and a stated limit', () => {
    const routes = new Set(COVERAGE_METEOROLOGY.map((r) => r.route.split('?')[0]));
    expect(PRESETS_METEOROLOGY).toHaveLength(routes.size);
    for (const p of PRESETS_METEOROLOGY) {
      expect(p.id).toBe(`meteorology-${p.key.split('/')[1]}`);
      expect(routes.has(p.key.split('/')[1])).toBe(true);
      expect(p.question.endsWith('?')).toBe(true);
      expect(p.breaks.length).toBeGreaterThan(40);
      expect(p.expect.length).toBeGreaterThan(40);
    }
    expect(new Set(PRESETS_METEOROLOGY.map((p) => p.seed)).size).toBe(PRESETS_METEOROLOGY.length);
    expect(new Set(PRESETS_METEOROLOGY.map((p) => p.question)).size).toBe(PRESETS_METEOROLOGY.length);
  });
  it('structure: densest at the bottom at the start; top nearly empty at 10; at 100 the top holds more than the bottom', () => {
    const p = preset('structure'), h = runHistory(starts('structure')[0], 100, p.rule, p.boundary), [top, mid, bot] = p.regions!.map((r) => r.rect);
    expect(liveIn(h[0], bot)).toBeGreaterThan(liveIn(h[0], mid)); expect(liveIn(h[0], mid)).toBeGreaterThan(liveIn(h[0], top));
    expect(liveIn(h[10], top)).toBeLessThan(10);
    expect(liveIn(h[100], top)).toBeGreaterThan(liveIn(h[100], bot));
  });
  it('air: board A has 10 live cells at 200; board B never below 50 and 102 at 200', () => {
    const p = preset('air'), [a, b] = starts('air');
    expect(runHistory(a, 200, p.rule, p.boundary)[200].cells.reduce((s, v) => s + v, 0)).toBe(10);
    const cb = runHistory(b!, 200, p.rule, p.boundary).map(liveCount);
    expect(Math.min(...cb)).toBeGreaterThanOrEqual(50); expect(cb[200]).toBe(102);
  });
  it('radiation: one glider passes the gap (5 cells right of the wall at 60); a closed wall lets nothing through', () => {
    const p = preset('radiation'), [a, b] = starts('radiation');
    const wa = p.compare!.blocked![0]!(p.w, p.h), wb = p.compare!.blocked![1]!(p.w, p.h), right = { x0: 17, y0: 0, x1: p.w - 1, y1: p.h - 1 };
    expect(liveCount(a)).toBe(15);
    expect(liveIn(runHistory(a, 60, p.rule, p.boundary, wa)[60], right)).toBe(5);
    expect(Math.max(...runHistory(b!, 150, p.rule, p.boundary, wb).map((g) => liveIn(g, right)))).toBe(0);
  });
  it('motion: the glider moves (5, 5) in 20 generations with 5 cells, then ends as a still block of 4', () => {
    const p = preset('motion'), h = runHistory(starts('motion')[0], 200, p.rule, p.boundary);
    const c0 = centroid(h[0])!, c20 = centroid(h[20])!;
    expect(c20[0] - c0[0]).toBeCloseTo(5); expect(c20[1] - c0[1]).toBeCloseTo(5); expect(liveCount(h[20])).toBe(5);
    expect(liveCount(h[200])).toBe(4); expect(sameGrid(h[199], h[200])).toBe(true);
  });
  it('storms: first above 100 at generation 106, peak 165 at 270, period 2 from 320', () => {
    const p = preset('storms'), h = runHistory(starts('storms')[0], 400, p.rule, p.boundary), c = h.map(liveCount);
    expect(c.findIndex((x) => x > 100)).toBe(106);
    expect(Math.max(...c)).toBe(165); expect(c.indexOf(165)).toBe(270);
    expect(sameGrid(h[320], h[318])).toBe(true); expect(sameGrid(h[319], h[317])).toBe(false); expect(sameGrid(h[400], h[398])).toBe(true);
  });
  it('atlas: on the cylinder the spaceship keeps flying (9 ↔ 12 cells, 9 at 100); with dead edges a still block of 4 is left', () => {
    const p = preset('atlas'), [a, b] = starts('atlas');
    const ca = runHistory(a, 100, p.rule, p.boundary).map(liveCount);
    expect(new Set(ca)).toEqual(new Set([9, 12])); expect(ca[100]).toBe(9);
    const hb = runHistory(b!, 100, p.rule, p.compare!.boundaryB);
    expect(liveCount(hb[100])).toBe(4); expect(sameGrid(hb[99], hb[100])).toBe(true);
  });
  it('climates: 41 at the start; 88 under Classic and 501 under B3/S1234 at generation 100', () => {
    const p = preset('climates'), [a] = starts('climates');
    expect(liveCount(a)).toBe(41);
    expect(liveCount(runHistory(a, 100, CONWAY, p.boundary)[100])).toBe(88);
    expect(liveCount(runHistory(a, 100, MET_CROWDED, p.boundary)[100])).toBe(501);
    expect(p.rules!.map((r) => r.id)).toEqual(['B3/S23', 'B3/S1234']);
  });
  it('records: the highest count is at generation 0, below half within 10 generations, and stays below half', () => {
    const p = preset('records'), c = runHistory(starts('records')[0], 300, p.rule, p.boundary).map(liveCount);
    expect(Math.max(...c.slice(1))).toBeLessThan(c[0]);
    const k = c.findIndex((x) => x < c[0] / 2); expect(k).toBeGreaterThan(0); expect(k).toBeLessThanOrEqual(10);
    expect(Math.max(...c.slice(10))).toBeLessThan(c[0] / 2);
  });
  it('planets: under HighLife the next generation in the square differs from Classic’s', () => {
    const p = preset('planets'), [a] = starts('planets'), hl = step(a, p.rule, p.boundary), cw = step(a, CONWAY, p.boundary), m = p.mask!;
    let d = 0; for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) d += hl.cells[y * p.w + x] !== cw.cells[y * p.w + x] ? 1 : 0;
    expect(d).toBeGreaterThan(0);
    expect(p.rule.id).toBe('B36/S23');
  });
  it('iceages: the board first repeats at generation 30', () => {
    const p = preset('iceages'), h = runHistory(starts('iceages')[0], 30, p.rule, p.boundary);
    expect(h.findIndex((g, i) => i > 0 && sameGrid(g, h[0]))).toBe(30);
  });
  it('deeptime: diehard is empty at 130 and not before', () => {
    const p = preset('deeptime'), c = runHistory(starts('deeptime')[0], 140, p.rule, p.boundary).map(liveCount);
    expect(c.indexOf(0)).toBe(130);
  });
  it('oceans: once round the 20 × 20 torus in 80 generations, half way at 40', () => {
    const p = preset('oceans'), h = runHistory(starts('oceans')[0], 80, p.rule, p.boundary);
    expect(h.findIndex((g, i) => i > 0 && sameGrid(g, h[0]))).toBe(80);
    expect(centroid(h[40])![0] - centroid(h[0])![0]).toBeCloseTo(10);
  });
  it('human: A never changes; B changes for 16 generations, then stays still in a different arrangement', () => {
    const p = preset('human'), [a, b] = starts('human'), ha = runHistory(a, 100, p.rule, p.boundary), hb = runHistory(b!, 100, p.rule, p.boundary);
    expect(ha.every((g) => sameGrid(g, a))).toBe(true);
    for (let i = 1; i <= 16; i++) expect(sameGrid(hb[i], hb[i - 1])).toBe(false);
    expect(sameGrid(hb[17], hb[16])).toBe(true); expect(sameGrid(hb[100], hb[16])).toBe(true);
    expect(sameGrid(hb[100], ha[100])).toBe(false);
  });
  it('future: replay is exact; a new seed gives a different board', () => {
    const p = preset('future'), s = seedFromString(p.seed);
    expect(sameGrid(runHistory(p.start(p.w, p.h, s), 30, p.rule, p.boundary)[30], runHistory(p.start(p.w, p.h, s), 30, p.rule, p.boundary)[30])).toBe(true);
    expect(sameGrid(p.start(p.w, p.h, s), p.start(p.w, p.h, s + 1))).toBe(false);
  });
  it('sandbox: block still, toad period 2', () => {
    const p = preset('sandbox'), h = runHistory(starts('sandbox')[0], 6, p.rule, p.boundary), blk = { x0: 6, y0: 8, x1: 7, y1: 9 };
    expect(sameGrid(h[0], h[2])).toBe(true); expect(sameGrid(h[0], h[1])).toBe(false);
    expect(h.every((g) => liveIn(g, blk) === 4)).toBe(true);
  });
  it('validation: block still, blinker period 2, glider shape moved (1, 1) after 4 generations', () => {
    const p = preset('validation'), [a] = starts('validation'), h = runHistory(a, 4, p.rule, p.boundary);
    const glider = (g: LifeGrid) => { const out: string[] = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (g.cells[y * g.w + x]) out.push(`${x},${y}`); return out; };
    expect(glider(h[4])).toEqual(glider(a).map((s) => { const [x, y] = s.split(',').map(Number); return `${x + 1},${y + 1}`; }).sort((u, v) => { const [ux, uy] = u.split(',').map(Number), [vx, vy] = v.split(',').map(Number); return uy - vy || ux - vx; }));
    expect(liveIn(h[4], { x0: 18, y0: 3, x1: 19, y1: 4 })).toBe(4);
    expect(liveIn(h[2], { x0: 15, y0: 13, x1: 19, y1: 15 })).toBe(liveIn(h[0], { x0: 15, y0: 13, x1: 19, y1: 15 }));
    expect(sameGrid(h[2], h[0])).toBe(false); // the glider has moved
  });
});

describe('Stage 9 Meteorology privacy', () => {
  it('new files neither store nor send anything', () => {
    const files = [...readdirSync(join(ROOT, 'src/modes/meteorology/s9')).map((f) => `src/modes/meteorology/s9/${f}`), 'src/modes/meteorology/p32coverage.ts', 'src/modes/sim/life/modes/meteorology.ts'];
    for (const f of files) expect(readFileSync(join(ROOT, f), 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
});
