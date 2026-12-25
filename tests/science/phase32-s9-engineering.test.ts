/**
 * Phase 32, Stage 9 · engineering: every route and tab has a coverage row, a 3D view of its own model and a Life
 * experiment whose stated observations are true for the engine.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { COVERAGE_ENGINEERING } from '@/modes/engineering/p32coverage';
import { PRESETS_ENGINEERING, GOSPER_GUN, PULSAR, MAZE } from '@/modes/sim/life/modes/engineering';
import { CONWAY, liveCount, liveIn, runHistory, sameGrid, step, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { bars, flatten, project, primPoints, type Prim } from '@/modes/engineering/s9/prims';
import * as S from '@/modes/engineering/s9/scenes';
import { lifeIdFor } from '@/modes/engineering/s9/EngS9';
import { forward, shannonCapacity, dbToRatio, type Ipv4 } from '@/core/computing/network';
import { diodeCurrent } from '@/core/computing/semiconductor';
import { PROGRAMS, boot, run } from '@/core/computing/cpu';
import { amdahl, fsplDb } from '@/core/computing/production';
import { coilEmfPeak, otto } from '@/core/engineering/machines';
import { CONSTANTS } from '@/core/constants/constants';
import ai from '@datasets/engineering/ai.json';
import { accuracy, initNet, loss, makeData, predict } from '@/core/computing/neural';

const P = (id: string) => { const p = PRESETS_ENGINEERING.find((x) => x.id === id); if (!p) throw new Error(id); return p; };
const runA = (id: string, n: number) => { const p = P(id), s = seedFromString(p.seed); return runHistory(p.start(p.w, p.h, s), n, p.rule, p.boundary, p.compare?.blocked?.[0]?.(p.w, p.h)); };
const runB = (id: string, n: number) => { const p = P(id), s = seedFromString(p.seed), c = p.compare!; return runHistory((c.second ?? p.start)(p.w, p.h, s), n, p.rule, c.boundaryB ?? p.boundary, c.blocked?.[1]?.(p.w, p.h)); };
const firstEmpty = (h: LifeGrid[]) => h.findIndex((g, i) => liveCount(g) === 0 && h.slice(i).every((x) => liveCount(x) === 0));

describe('coverage rows', () => {
  const routes = ['logic', 'logic?tab=gates', 'logic?tab=adder', 'information', 'network', 'network?tab=handshake', 'network?tab=capacity',
    'ai', 'ai?tab=learning', 'ai?tab=attention', 'ai?tab=models', 'ai?tab=agents', 'ai?tab=energy', 'ai?tab=race', 'semiconductors', 'chips', 'chips?tab=llm', 'architecture', 'datacentres', 'datacentres?tab=needs', 'datacentres?tab=cloud',
    'production', 'production?tab=wireless', 'production?tab=internet', 'production?tab=storage', 'production?tab=compute',
    'machines', 'machines?tab=mechanisms', 'machines?tab=engines', 'machines?tab=grid', 'machines?tab=storage', 'machines?tab=control',
    'space', 'space?tab=rocket', 'space?tab=orbits', 'space?tab=power', 'space?tab=link', 'space?tab=attitude', 'space?tab=chain',
    'systems', 'systems?tab=datacentre', 'systems?tab=ev', 'systems?tab=map'];
  it('one row for every route and tab, no duplicates', () => {
    expect(COVERAGE_ENGINEERING.map((r) => r.route).sort()).toEqual([...routes].sort());
  });
  it.each(COVERAGE_ENGINEERING.map((r) => [r.route, r] as const))('%s: entry, life, status', (_, r) => {
    expect(r.mode).toBe('engineering');
    expect(r.entry.startsWith('#/engineering/')).toBe(true);
    const base = r.route.split('?')[0];
    expect(r.entry.startsWith(`#/engineering/${base}`)).toBe(true);
    const tab = /tab=(\w+)/.exec(r.route)?.[1];
    if (tab) expect(r.entry).toContain(`tab=${tab}`);
    expect(r.life).toBe(`engineering-${base}`);
    const p = PRESETS_ENGINEERING.find((x) => x.id === r.life);
    expect(p?.key).toBe(`engineering/${base}`);
    if (r.status === 'covered') expect(r.scene).toBe('3d');
  });
  it('the 3D view links each tab to its route experiment', () => {
    expect(lifeIdFor('machines-grid')).toBe('engineering-machines');
    expect(lifeIdFor('information')).toBe('engineering-information');
  });
});

describe('Life presets', () => {
  it('one per route, own question, a long enough break, distinct set-ups', () => {
    expect(PRESETS_ENGINEERING.map((p) => p.id).sort()).toEqual(['ai', 'architecture', 'chips', 'datacentres', 'information', 'logic', 'machines', 'network', 'production', 'semiconductors', 'space', 'systems'].map((r) => `engineering-${r}`).sort());
    for (const p of PRESETS_ENGINEERING) {
      expect(p.key).toBe(`engineering/${p.id.slice('engineering-'.length)}`);
      expect(p.question.endsWith('?')).toBe(true);
      expect(p.breaks.length).toBeGreaterThan(40);
      expect(p.expect.length).toBeGreaterThan(40);
    }
    expect(new Set(PRESETS_ENGINEERING.map((p) => p.question)).size).toBe(PRESETS_ENGINEERING.length);
    expect(new Set(PRESETS_ENGINEERING.map((p) => p.seed)).size).toBe(PRESETS_ENGINEERING.length);
  });
  it('the life file imports only the engine, the random utility and the preset type', () => {
    const src = readFileSync(join(__dirname, '../../src/modes/sim/life/modes/engineering.ts'), 'utf8');
    const imports = [...src.matchAll(/^import (type )?.* from '([^']+)';$/gm)].map((m) => [m[1] ?? '', m[2]]);
    for (const [kind, from] of imports) {
      if (from === '../presets') expect(kind).toBe('type ');
      else expect(['@/core/simulation/life', '@/core/simulation/random']).toContain(from);
    }
  });

  it('logic: the lone glider lives on; two crossing gliders empty the board from generation 28', () => {
    const A = runA('engineering-logic', 60), B = runB('engineering-logic', 60);
    expect(liveCount(A[40])).toBe(5);
    expect(firstEmpty(B)).toBe(28);
  });
  it('information: every blinker flips in step and the hidden square always holds 3 cells', () => {
    const p = P('engineering-information'), H = runA(p.id, 20);
    for (let i = 0; i <= 20; i++) expect(liveIn(H[i], p.mask!)).toBe(3);
    expect(sameGrid(H[0], H[2])).toBe(true);
    expect(sameGrid(H[0], H[1])).toBe(false);
    expect(liveCount(H[0])).toBe(12);
    expect(liveCount(H[7])).toBe(12);
  });
  it('network: the glider crosses on A; on B glider and block destroy each other and the board is empty from generation 24', () => {
    const A = runA('engineering-network', 60), B = runB('engineering-network', 60);
    expect(liveCount(A[60])).toBe(5);
    expect(firstEmpty(B)).toBe(24);
  });
  it('ai: the hidden rule is Maze and differs from the classic rule on exactly 2 of the 36 cells of the square', () => {
    const p = P('engineering-ai'), g = p.start(p.w, p.h, seedFromString(p.seed)), m = p.mask!;
    expect(p.rule).toBe(MAZE);
    expect(p.rules?.[1]).toBe(CONWAY);
    const a = step(g, MAZE, p.boundary), b = step(g, CONWAY, p.boundary);
    let d = 0, n = 0;
    for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) { n++; if (a.cells[y * p.w + x] !== b.cells[y * p.w + x]) d++; }
    expect(n).toBe(36);
    expect(d).toBe(2);
  });
  it('semiconductors: the pure lattice never changes; one extra cell settles at 56 still cells from generation 5', () => {
    const A = runA('engineering-semiconductors', 100), B = runB('engineering-semiconductors', 100);
    expect(liveCount(A[0])).toBe(64);
    for (const g of A) expect(sameGrid(g, A[0])).toBe(true);
    expect(liveCount(B[0])).toBe(65);
    expect(liveCount(B[4])).not.toBe(56);
    for (let i = 5; i <= 100; i++) { expect(liveCount(B[i])).toBe(56); expect(sameGrid(B[i], B[5])).toBe(true); }
  });
  it('chips: generation 2 equals generation 0, generation 1 differs, 13 cells throughout', () => {
    const H = runA('engineering-chips', 12);
    expect(P('engineering-chips').presentation).toBe('stack');
    expect(sameGrid(H[0], H[2])).toBe(true);
    expect(sameGrid(H[0], H[1])).toBe(false);
    for (const g of H) expect(liveCount(g)).toBe(13);
  });
  it('architecture: the pulsar cycles 48, 56, 72; sampled every 3rd generation it always shows 48', () => {
    expect(PULSAR.length).toBe(48);
    const H = runA('engineering-architecture', 30), p = P('engineering-architecture');
    expect(H.slice(0, 6).map(liveCount)).toEqual([48, 56, 72, 48, 56, 72]);
    const k = p.compare!.sampleEvery!;
    expect(k).toBe(3);
    const B = runB(p.id, 30);
    for (let shown = 0; shown <= 30; shown++) expect(liveCount(B[Math.floor(shown / k) * k])).toBe(48);
  });
  it('datacentres: at generation 50 the 8 × 8 patch has 72 live cells and the 16 × 8 patch 32', () => {
    const A = runA('engineering-datacentres', 50), B = runB('engineering-datacentres', 50);
    expect(liveCount(A[50])).toBe(72);
    expect(liveCount(B[50])).toBe(32);
    // the left half of B's patch is A's patch
    const p = P('engineering-datacentres');
    expect(liveIn(B[0], { x0: 4, y0: 11, x1: 11, y1: 18 })).toBe(liveCount(A[0]));
    void p;
  });
  it('production: 160 cells and 61 lit sensor pixels at the start; the sensor never shows more pixels than live cells', () => {
    const p = P('engineering-production'), k = p.compare!.subsampleB!, H = runA(p.id, 100);
    const sensor = (g: LifeGrid) => { let n = 0; for (let by = 0; by < Math.ceil(g.h / k); by++) for (let bx = 0; bx < Math.ceil(g.w / k); bx++) if (liveIn(g, { x0: bx * k, y0: by * k, x1: bx * k + k - 1, y1: by * k + k - 1 }) > 0) n++; return n; };
    expect(liveCount(H[0])).toBe(160);
    expect(sensor(H[0])).toBe(61);
    for (const g of H) expect(sensor(g)).toBeLessThanOrEqual(liveCount(g));
  });
  it('machines: the gun gains one glider every 30 generations; without one cell it holds 32 cells from 180 to 240', () => {
    expect(GOSPER_GUN.length).toBe(36);
    const A = runA('engineering-machines', 90), B = runB('engineering-machines', 240);
    expect([0, 30, 60, 90].map((i) => liveCount(A[i]))).toEqual([36, 41, 46, 51]);
    for (let i = 180; i <= 240; i++) expect(liveCount(B[i])).toBe(32);
  });
  it('space: on the torus the glider is back on its start after 64 generations; on the cylinder it ends as 4 still cells by 60', () => {
    const A = runA('engineering-space', 64), B = runB('engineering-space', 100);
    expect(sameGrid(A[64], A[0])).toBe(true);
    expect(A.slice(1, 64).some((g) => sameGrid(g, A[0]))).toBe(false);
    for (let i = 60; i <= 100; i++) { expect(liveCount(B[i])).toBe(4); expect(sameGrid(B[i], B[60])).toBe(true); }
  });
  it('systems: the first gap is passed at 27 on both; A reaches the third compartment at 95; B never does', () => {
    const p = P('engineering-systems'), [r2, r3] = p.regions!.map((r) => r.rect);
    const A = runA(p.id, 300), B = runB(p.id, 300);
    const first = (H: LifeGrid[], r: typeof r2) => H.findIndex((g) => liveIn(g, r) > 0);
    expect(first(A, r2)).toBe(27);
    expect(first(B, r2)).toBe(27);
    expect(first(A, r3)).toBe(95);
    expect(first(B, r3)).toBe(-1);
  });
});

describe('3D views: pure maths', () => {
  it('projection and flattening keep every shape inside the drawing, back to front', () => {
    expect(project([1, 2, 0])).toEqual([1, -2]);
    const prims: Prim[] = [{ k: 'box', p: [0, 0.5, 0], s: [1, 1, 1], c: '#fff' }, { k: 'ball', p: [2, 1, -2], r: 0.3, c: '#fff' }, { k: 'line', pts: [[0, 0, 0], [3, 3, 3]], c: '#fff' }, { k: 'text', p: [0, 2, 0], t: 'x' }];
    const f = flatten(prims, 600, 340, 24);
    for (const s of f) for (const [x, y] of s.pts) { expect(x).toBeGreaterThanOrEqual(23.9); expect(x).toBeLessThanOrEqual(576.1); expect(y).toBeGreaterThanOrEqual(23.9); expect(y).toBeLessThanOrEqual(316.1); }
    for (let i = 1; i < f.length; i++) expect(f[i].depth).toBeGreaterThanOrEqual(f[i - 1].depth);
    expect(primPoints(prims[0]).length).toBe(4);
  });
  it('bars are proportional, or logarithmic when asked', () => {
    expect(bars([{ label: 'a', value: 1 }, { label: 'b', value: 2 }], { maxH: 4 }).heights).toEqual([2, 4]);
    const l = bars([{ label: 'a', value: 10 }, { label: 'b', value: 1000 }], { maxH: 3, log: true, logMin: 1 }).heights;
    expect(l[0]).toBeCloseTo(1, 9); expect(l[1]).toBeCloseTo(3, 9);
  });
  it('logic scenes agree with the logic model', () => {
    expect(S.bitsScene(42).readout).toContainEqual(['Bits set', '3']);
    expect(S.bitsScene(255).readout).toContainEqual(['As a signed byte', '-1']);
    expect(S.gateScene('XOR', 1, 0).readout[0]).toEqual(['XOR(1, 0)', '1']);
    expect(S.gateScene('NOT', 1, 0).readout[0]).toEqual(['NOT(1)', '0']);
    const a = S.adderScene(9, 12).readout;
    expect(a).toContainEqual(['Total', '21']); expect(a).toContainEqual(['Carry out', '1']); expect(a).toContainEqual(['Sum bits', '0101']);
  });
  it('information: one cube per UTF-8 byte', () => {
    const sc = S.infoScene('aΨ銀🚀');
    expect(sc.prims.filter((p) => p.k === 'box').length - 1).toBe(1 + 2 + 3 + 4);
    expect(sc.readout).toContainEqual(['UTF-8 bytes', '10']);
  });
  it('network: the packet scene matches forward(), capacity matches Shannon', () => {
    for (const [ttl, hops] of [[4, 6], [6, 6], [7, 6], [1, 1], [64, 20]]) {
      const h: Ipv4 = { tos: 0, totalLength: 60, id: 1, flags: 2, fragOffset: 0, ttl, protocol: 6, src: [1, 2, 3, 4], dst: [5, 6, 7, 8] };
      const trip = forward(h, hops), r = S.packetScene(ttl, hops).readout;
      expect(r).toContainEqual(['Routers reached', String(trip.length)]);
      expect(r).toContainEqual(['Delivered', trip.some((x) => x.destroyed) ? 'no' : 'yes']);
    }
    const c = S.capacityScene(Math.log10(20e6), 25).readout[0][1];
    expect(c).toBe(`${Number(shannonCapacity(20e6, dbToRatio(25)).toPrecision(3)).toExponential(2).replace('e+', 'e')} bit/s`);
    expect(S.handshakeScene(4, ['', '', '', '', '', '']).readout).toContainEqual(['ESTABLISHED', 'both']);
  });
  it('AI: history counts, attention rows sum to 1, model and agent picks', () => {
    const ev = (ai as unknown as { timeline: S.TimelineEv[] }).timeline;
    expect(S.historyScene(ev, 1960).readout[0][1]).toBe(String(ev.filter((e) => e.year <= 1960).length));
    const X = [[1, 0], [0, 1], [1, 1]];
    const at = S.attentionScene(X, ['a', 'b', 'c'], 0, 3);
    expect(at.readout).toContainEqual(['Row sum', '1']);
    const steps = [{ t: 'A', who: 'x', ctx: 1 }, { t: 'B', who: 'y', ctx: 3 }];
    expect(S.agentsScene(steps, 1).readout).toContainEqual(['Context (illustrative units)', '3']);
    expect(S.energyScene(0.24, 6, 400).readout).toContainEqual(['Energy', '240 kWh']);
  });
  it('hardware scenes use the route models', () => {
    expect(S.junctionScene(0.6, -12, 300).readout[0][1]).toBe(`${Number((diodeCurrent(0.6, 1e-12, 300) * 1000).toPrecision(3))} mA`);
    expect(S.chipsScene(2, 'noyce').readout).toContainEqual(['Metal leads', 'no']);
    expect(S.chipsScene(3, 'noyce').readout).toContainEqual(['Metal leads', 'yes']);
    expect(S.cpuScene(run(boot(PROGRAMS.add.mem))).readout).toContainEqual(['Output', '42']);
    expect(S.dcScene(10, 1.5).readout).toContainEqual(['Facility power', '15 MW']);
    expect(S.dcScene(10, 2).readout).toContainEqual(['Not IT', '50 %']);
  });
  it('production scenes', () => {
    expect(S.lightScene(5000, 10000, 8191, 14).readout).toContainEqual(['Well filled', '50 %']);
    const w = S.wirelessScene(560, 24, 100, 0.2).readout;
    expect(w[0][1]).toBe(`${Number(fsplDb(100, 560e6).toPrecision(3))} dB`);
    expect(S.computeScene(0.95, 8).readout[0][1]).toBe(`${Number(amdahl(0.95, 8).toPrecision(3))}×`);
    expect(S.computeScene(0.95, 8).readout[1][1]).toBe('20×');
    expect(S.storageScene(7200, 0.5, 3, 5).readout).toContainEqual(['Stored level', '5 = 101']);
    expect(S.storageScene(7200, 0.5, 3, 5).readout[0][1]).toBe('4.17 ms');
  });
  it('machine scenes: circuits, Otto, coil emf, batteries, governor', () => {
    expect(S.circuitsScene(9, [100, 220, 470]).readout[2][1]).toBe(`${Number((1 / (1 / 100 + 1 / 220 + 1 / 470)).toPrecision(3))} Ω`);
    expect(S.enginesScene(800, 300, 10, 1.4).readout[0][1]).toBe(`${Number((otto(10, 1.4) * 100).toPrecision(3))} %`);
    const pk = coilEmfPeak(100, 0.5, 0.01, 2 * Math.PI * 50);
    const emfAt = (deg: number) => Number(S.gridScene(100, 0.5, 0.01, 50, deg).readout[1][1].replace(' V', ''));
    expect(emfAt(90)).toBeCloseTo(Number(pk.toPrecision(3)), 6);
    expect(Math.abs(emfAt(0))).toBeLessThan(1e-6);
    expect(emfAt(270)).toBeCloseTo(-Number(pk.toPrecision(3)), 6);
    expect(S.batteryScene(60, 200, 400).readout).toContainEqual(['Ratio', '2×']);
    expect(S.controlScene(0.6, 4).readout[0][1]).toBe('swings and dies away');
    expect(S.controlScene(-0.3, 4).readout[0][1]).toBe('swings and grows');
    expect(S.controlScene(5, 4).readout[0][1]).toBe('dies away without swinging');
  });
  it('space scenes: orbit speed at 400 km, Δv, sunlight at 1 AU', () => {
    expect(S.orbitScene(400, CONSTANTS.GMearth.value, CONSTANTS.ReEarth.value).readout[0][1]).toBe('7.669 km/s');
    expect(S.rocketScene(350, Math.E).readout[0][1]).toBe(`${Number(((350 * 9.80665) / 1000).toPrecision(3))} km/s`);
    expect(S.powerScene(1, 1361).readout[1][1]).toBe('1');
    expect(S.powerScene(2, 1361).readout[1][1]).toBe('0.25');
    expect(S.fleetScene([{ id: 'a', name: 'A', massKg: null, powerKind: 'RTG' }, { id: 'b', name: 'B', massKg: 500, powerKind: 'solar' }], 'a').readout[1][1]).toBe('not quoted');
    expect(S.chainScene(['x', 'y', 'z'], 1).readout[0][1]).toBe('2 of 3');
  });
  it('learning scene: at most MAX_EDGES weight lines and a 10 × 10 output surface; nearest highlight', () => {
    const net = initNet([2, 24, 24, 1], 2), ds = makeData('spiral', 160, 3);
    const sc = S.learningScene(net.W, net.sizes, (x, y) => predict(net, [x, y]), 0, loss(net, ds), accuracy(net, ds));
    expect(sc.prims.filter((p) => p.k === 'line').length).toBeLessThanOrEqual(S.MAX_EDGES);
    expect(sc.prims.filter((p) => p.k === 'box').length).toBe(100);
    expect(S.nearest([0, 2, 4, 6], 5.2)).toBe(3);
    expect(S.capacityScene(Math.log10(20e6), 25).prims.filter((p) => p.k === 'box' && p.c === '#ff8a65').length).toBe(1);
  });
  it('system scenes: flows and the map', () => {
    expect(S.flowScene([{ label: 'battery', value: 100 }, { label: 'wheels', value: 67 }], 'kWh', 't').readout).toEqual([['battery', '100 kWh'], ['wheels', '67 kWh']]);
    const m = S.mapScene([{ name: 'a', flows: ['heat'] }, { name: 'b', flows: ['heat', 'force'] }], ['heat', 'force'], 1);
    expect(m.readout).toContainEqual(['Systems carrying it', '1']);
  });
});

describe('privacy', () => {
  it('new files store and send nothing', () => {
    const dir = join(__dirname, '../../src/modes/engineering/s9');
    const files = [...readdirSync(dir).map((f) => join(dir, f)), join(__dirname, '../../src/modes/engineering/p32coverage.ts'), join(__dirname, '../../src/modes/sim/life/modes/engineering.ts')];
    for (const f of files) expect(readFileSync(f, 'utf8')).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
});
