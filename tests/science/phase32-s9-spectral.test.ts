/**
 * Phase 32, Stage 9 (spectral): coverage rows, the spectral Life experiments (every `expect` claim checked against the
 * engine), the pure maths of the new 3D views and the privacy rule for new files.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONWAY, centroid, liveCount, liveIn, runHistory, sameGrid, getCell, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { PRESETS_SPECTRAL } from '@/modes/sim/life/modes/spectral';
import { COVERAGE_SPECTRAL } from '@/modes/spectral/p32coverage';
import { clamp01, lin, logPos, logSpan, span, surfaceOf, surfaceAt, toScene, type S9Result } from '@/modes/spectral/s9/spec';
import * as B from '@/modes/spectral/s9/builders';
import { peakWavelength } from '@/core/physics/thermal/radiation';
import { airyAngle, toArcsec } from '@/core/physics/optics/telescopes';
import { fringeSpacing } from '@/core/physics/optics/wave';
import { dopplerFwhm } from '@/core/physics/optics/spectroscopy';
import { reflectedFraction, coneAngle } from '@/core/physics/waves/acoustics';
import { aliasFrequency } from '@/core/physics/signals/dsp';
import { capacity, theoreticalBer } from '@/core/physics/signals/modulation';
import { sabineTime, absorbingPower } from '@/core/physics/waves/roomAcoustics';
import { dB, freeSpacePathLoss, wavelength } from '@/core/physics/em/antennas';
import { slantRange } from '@/modes/spectral/rf/rf';

const P = (id: string) => { const p = PRESETS_SPECTRAL.find((x) => x.id === id); if (!p) throw new Error(id); return p; };
const histA = (id: string, n: number) => { const p = P(id), s = seedFromString(p.seed), wall = p.compare?.blocked?.[0]?.(p.w, p.h); return runHistory(p.start(p.w, p.h, s), n, p.rule, p.boundary, wall ?? undefined); };
const histB = (id: string, n: number) => {
  const p = P(id), s = seedFromString(p.seed), c = p.compare!;
  const start = c.second ? c.second(p.w, p.h, s) : p.start(p.w, p.h, s);
  return runHistory(start, n, p.rule, c.boundaryB ?? p.boundary, c.blocked?.[1]?.(p.w, p.h) ?? undefined);
};
const occupied = (g: LifeGrid, k: number) => { let n = 0; for (let by = 0; by < g.h; by += k) for (let bx = 0; bx < g.w; bx += k) { let any = false; for (let y = by; y < Math.min(g.h, by + k); y++) for (let x = bx; x < Math.min(g.w, bx + k); x++) if (getCell(g, x, y)) any = true; if (any) n++; } return n; };
const subsample = (g: LifeGrid, k: number): LifeGrid => { const w = Math.ceil(g.w / k), h = Math.ceil(g.h / k), cells = new Uint8Array(w * h); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (getCell(g, x, y)) cells[Math.floor(y / k) * w + Math.floor(x / k)] = 1; return { w, h, cells }; };
const sameIn = (a: LifeGrid, b: LifeGrid, r: { x0: number; y0: number; x1: number; y1: number }) => { for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (getCell(a, x, y) !== getCell(b, x, y)) return false; return true; };
const part = (g: LifeGrid, r: { x0: number; y0: number; x1: number; y1: number }): LifeGrid => { const o: LifeGrid = { w: g.w, h: g.h, cells: new Uint8Array(g.w * g.h) }; for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) o.cells[y * g.w + x] = getCell(g, x, y); return o; };

describe('spectral Life experiments: shape of each preset', () => {
  it('one per route, ids spectral-<route>, keys spectral/<route>, distinct questions, breaks > 40 chars', () => {
    const routes = ['atlas', 'lab', 'fields', 'compare', 'antennas', 'rf', 'room', 'modulation', 'acoustics', 'audio', 'roomacoustics', 'optics', 'waveoptics', 'polarisation', 'spectroscopy', 'thermal', 'telescopes', 'camera', 'atmosphere'];
    expect(PRESETS_SPECTRAL.map((p) => p.id).sort()).toEqual(routes.map((r) => `spectral-${r}`).sort());
    for (const p of PRESETS_SPECTRAL) {
      expect(p.key).toBe(p.id.replace('spectral-', 'spectral/'));
      expect(p.question.trim().endsWith('?')).toBe(true);
      expect(p.breaks.length).toBeGreaterThan(40);
      expect(p.expect.length).toBeGreaterThan(20);
    }
    expect(new Set(PRESETS_SPECTRAL.map((p) => p.question)).size).toBe(PRESETS_SPECTRAL.length);
    expect(new Set(PRESETS_SPECTRAL.map((p) => p.seed)).size).toBe(PRESETS_SPECTRAL.length);
  });
});

describe('spectral Life experiments: every expect claim holds in the engine', () => {
  it('atlas: 111 occupied 2×2 groups, 56 occupied 4×4 groups, 138 live cells at generation 0', () => {
    const g = histA('spectral-atlas', 0)[0];
    expect(occupied(g, 2)).toBe(111); expect(occupied(g, 4)).toBe(56); expect(liveCount(g)).toBe(138);
  });
  it('lab: glider +5,+5 and spaceship −10 after 20 generations; 14 live at every 4th generation', () => {
    const H = histA('spectral-lab', 20), L = { x0: 0, y0: 0, x1: 19, y1: 11 }, R = { x0: 20, y0: 0, x1: 39, y1: 23 };
    const [gx0, gy0] = centroid(part(H[0], L))!, [gx, gy] = centroid(part(H[20], L))!;
    expect(gx - gx0).toBeCloseTo(5); expect(gy - gy0).toBeCloseTo(5);
    const [sx0, sy0] = centroid(part(H[0], R))!, [sx, sy] = centroid(part(H[20], R))!;
    expect(sx - sx0).toBeCloseTo(-10); expect(sy - sy0).toBeCloseTo(0);
    for (let i = 0; i <= 20; i += 4) expect(liveCount(H[i])).toBe(14);
  });
  it('fields: the R-pentomino becomes 6 cells inside the square (3 top, 1 middle, 2 bottom)', () => {
    const p = P('spectral-fields'), H = histA('spectral-fields', 1), m = p.mask!;
    expect(liveCount(H[0])).toBe(5); expect(liveCount(H[1])).toBe(6); expect(liveIn(H[1], m)).toBe(6);
    const rows = [8, 9, 10].map((y) => liveIn(H[1], { x0: 0, y0: y, x1: 19, y1: y }));
    expect(rows).toEqual([3, 1, 2]);
    expect(p.rule).toBe(CONWAY);
  });
  it('compare: the mirrored start gives the same live count at every generation up to 200', () => {
    const A = histA('spectral-compare', 200), B = histB('spectral-compare', 200);
    for (let i = 0; i <= 200; i++) expect(liveCount(B[i])).toBe(liveCount(A[i]));
    expect(sameGrid(A[0], B[0])).toBe(false);
  });
  it('antennas: 5 per quadrant at 40 (20 total), 4 per quadrant at 60', () => {
    const p = P('spectral-antennas'), H = histA('spectral-antennas', 60);
    for (const r of p.regions!) { expect(liveIn(H[40], r.rect)).toBe(5); expect(liveIn(H[60], r.rect)).toBe(4); }
    expect(liveCount(H[40])).toBe(20);
  });
  it('rf: window A sees the ship until 28, window B from 37; 9 live at every 4th generation', () => {
    const p = P('spectral-rf'), H = histA('spectral-rf', 60), [A, B] = p.compare!.windows!;
    const seenA = H.map((g) => liveIn(g, A) > 0), seenB = H.map((g) => liveIn(g, B) > 0);
    expect(seenA.lastIndexOf(true)).toBe(28); expect(seenB.indexOf(true)).toBe(37);
    for (let i = 29; i < 37; i++) { expect(seenA[i]).toBe(false); expect(seenB[i]).toBe(false); expect(liveCount(H[i])).toBeGreaterThan(0); }
    for (let i = 0; i <= 60; i += 4) expect(liveCount(H[i])).toBe(9);
  });
  it('room: dead edge → 4-cell block by 60; torus board returns to its start at 96', () => {
    const A = histA('spectral-room', 60), B = histB('spectral-room', 96);
    expect(liveCount(A[60])).toBe(4); expect(sameGrid(A[60], A[59])).toBe(true);
    expect(sameGrid(B[96], B[0])).toBe(true);
    for (let i = 1; i < 96; i++) expect(sameGrid(B[i], B[0])).toBe(false);
  });
  it('modulation: blinker period 2, pentadecathlon period 15, whole board first repeats at 30', () => {
    const H = histA('spectral-modulation', 30), bl = { x0: 0, y0: 0, x1: 7, y1: 15 }, pd = { x0: 8, y0: 0, x1: 23, y1: 15 };
    const first = (r: typeof bl) => { for (let k = 1; k <= 30; k++) if (sameIn(H[0], H[k], r)) return k; return -1; };
    expect(first(bl)).toBe(2); expect(first(pd)).toBe(15);
    for (let k = 1; k < 30; k++) expect(sameGrid(H[0], H[k])).toBe(false);
    expect(sameGrid(H[0], H[30])).toBe(true);
  });
  it('acoustics: rightmost start x = 21; first live at x ≥ 22 at gen 5, at x ≥ 26 at gen 50', () => {
    const H = histA('spectral-acoustics', 60), firstAt = (x0: number) => H.findIndex((g) => liveIn(g, { x0, y0: 0, x1: 40, y1: 40 }) > 0);
    expect(firstAt(22)).toBe(5); expect(firstAt(26)).toBe(50);
    expect(liveIn(H[0], { x0: 21, y0: 0, x1: 21, y1: 40 })).toBeGreaterThan(0); expect(firstAt(22)).toBeGreaterThan(0);
    // the limit: nothing reaches x ≥ 21 + d before generation d
    for (let d = 1; d <= 19; d++) for (let i = 0; i < d; i++) expect(liveIn(H[i], { x0: 21 + d, y0: 0, x1: 40, y1: 40 })).toBe(0);
  });
  it('audio: sampled every 15th generation, the pentadecathlon looks frozen and the blinker flips', () => {
    const p = P('spectral-audio'), H = histA('spectral-audio', 30), pd = { x0: 8, y0: 0, x1: 23, y1: 15 }, bl = { x0: 0, y0: 0, x1: 7, y1: 15 };
    expect(p.compare!.sampleEvery).toBe(15);
    expect(sameIn(H[0], H[15], pd)).toBe(true); expect(sameIn(H[0], H[30], pd)).toBe(true); expect(sameIn(H[0], H[1], pd)).toBe(false);
    expect(sameIn(H[0], H[15], bl)).toBe(false); expect(sameIn(H[15], H[30], bl)).toBe(false);
  });
  it('roomacoustics: box peaks at 35, settles to 4 by 100, stays inside; open board peaks at 160, still changing at 300', () => {
    const A = histA('spectral-roomacoustics', 300), B = histB('spectral-roomacoustics', 300);
    expect(Math.max(...A.map(liveCount))).toBe(35); expect(liveCount(A[100])).toBe(4);
    for (let i = 100; i <= 300; i++) expect(sameGrid(A[i], A[100])).toBe(true);
    for (const g of A) expect(liveCount(g)).toBe(liveIn(g, { x0: 14, y0: 14, x1: 26, y1: 26 }));
    expect(Math.max(...B.map(liveCount))).toBe(160); expect(sameGrid(B[299], B[300])).toBe(false);
  });
  it('optics: with the eater only its 7 cells remain at 40; without it the 5-cell glider still moves', () => {
    const p = P('spectral-optics'), A = histA('spectral-optics', 40), B = histB('spectral-optics', 40);
    const eaterAlone = runHistory(p.compare!.second!(p.w, p.h, 0), 0)[0];
    expect(liveCount(A[40])).toBe(7); expect(sameGrid(A[40], A[39])).toBe(true); expect(liveIn(A[40], { x0: 8, y0: 8, x1: 11, y1: 11 })).toBe(7);
    expect(liveCount(B[40])).toBe(5); expect(sameGrid(B[40], B[36])).toBe(false); expect(liveCount(eaterAlone)).toBe(5);
  });
  it('waveoptics: 6-cell gap → identical to no wall at 48; 4-cell gap → a 4-cell block beyond the wall from 48', () => {
    const p = P('spectral-waveoptics'), A = histA('spectral-waveoptics', 48), B = histB('spectral-waveoptics', 120);
    const free = runHistory(p.start(p.w, p.h, 0), 48)[48], beyond = { x0: 19, y0: 0, x1: 59, y1: 23 };
    expect(sameGrid(A[48], free)).toBe(true);
    expect(liveIn(B[48], beyond)).toBe(4); expect(liveCount(B[48])).toBe(4);
    for (let i = 48; i <= 120; i++) expect(sameGrid(B[i], B[48])).toBe(true);
  });
  it('polarisation: horizontal on even generations, vertical on odd ones, even generations identical', () => {
    const H = histA('spectral-polarisation', 10);
    const rowSpan = (g: LifeGrid) => { const xs: number[] = [], ys: number[] = []; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (getCell(g, x, y)) { xs.push(x); ys.push(y); } return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
    for (let i = 0; i <= 10; i++) expect(rowSpan(H[i])).toEqual(i % 2 === 0 ? [2, 0] : [0, 2]);
    for (let i = 2; i <= 10; i += 2) expect(sameGrid(H[i], H[0])).toBe(true);
  });
  it('spectroscopy: period ≤ 2 from generation 120 on (not before), 53 live at 600', () => {
    const H = histA('spectral-spectroscopy', 602);
    expect(sameGrid(H[119], H[121])).toBe(false);
    for (let i = 120; i <= 600; i++) expect(sameGrid(H[i], H[i + 2])).toBe(true);
    expect(liveCount(H[600])).toBe(53);
  });
  it('thermal: 5 % board empty by 10; 35 % board has 38 live at 200', () => {
    const A = histA('spectral-thermal', 10), B = histB('spectral-thermal', 200);
    expect(liveCount(A[10])).toBe(0); expect(liveCount(A[0])).toBeGreaterThan(0); expect(liveCount(B[200])).toBe(38);
  });
  it('telescopes: 16 cells → 4 coarse pixels; close pair touching, far pair with a dark pixel between', () => {
    const p = P('spectral-telescopes'), g = histA('spectral-telescopes', 5), s = subsample(g[0], p.compare!.subsampleB!);
    expect(liveCount(g[0])).toBe(16); expect(sameGrid(g[5], g[0])).toBe(true);
    expect(liveCount(s)).toBe(4);
    const lit = Array.from({ length: s.w }, (_, x) => getCell(s, x, 1));
    expect(lit).toEqual([0, 1, 1, 0, 1, 0, 1, 0]);
  });
  it('camera: 27 cells pass without a wall; with it one spaceship (9 cells) passes and 9 cells stay in front', () => {
    const p = P('spectral-camera'), far = p.regions![0].rect, A = histA('spectral-camera', 60)[60], B = histB('spectral-camera', 60)[60];
    expect(liveIn(A, far)).toBe(27); expect(liveIn(B, far)).toBe(9); expect(liveCount(B)).toBe(18);
  });
  it('atmosphere: clear path 27 in the far region at 60; through the haze 4, board total 101', () => {
    const p = P('spectral-atmosphere'), far = p.regions![0].rect, A = histA('spectral-atmosphere', 60), B = histB('spectral-atmosphere', 60);
    expect(liveIn(A[60], far)).toBe(27); expect(liveIn(B[60], far)).toBe(4); expect(liveCount(B[60])).toBe(101);
    expect(liveCount(A[0])).toBe(27);
  });
});

describe('spectral coverage rows', () => {
  it('entries start with #/spectral/, life ids exist with key spectral/…', () => {
    expect(COVERAGE_SPECTRAL.length).toBeGreaterThan(0);
    for (const r of COVERAGE_SPECTRAL) {
      expect(r.mode).toBe('spectral');
      expect(r.entry.startsWith('#/spectral/')).toBe(true);
      if (r.life) { const p = PRESETS_SPECTRAL.find((x) => x.id === r.life); expect(p, r.life).toBeTruthy(); expect(p!.key.startsWith('spectral/')).toBe(true); }
      if (r.status === 'covered') { expect(r.scene).toBe('3d'); expect(r.life).toBeTruthy(); }
      if (r.status !== 'covered') expect(r.note && r.note.length > 10).toBe(true);
    }
    expect(new Set(COVERAGE_SPECTRAL.map((r) => r.route)).size).toBe(COVERAGE_SPECTRAL.length);
  });
});

/** surfaces and bars lie in the unit cube (surfaces 0…1, or −1…1 when signed); curves and points stay near it (ray and
 *  to-scale views such as the GPS orbit may reach half a box beyond, like the radial patterns of radius 1.3) */
function inCube(r: S9Result) {
  for (const l of r.spec.layers) {
    if (l.kind === 'surface') { expect(l.v.length).toBe(l.nx * l.nz); for (const v of l.v) { expect(Number.isFinite(v)).toBe(true); expect(Math.abs(v)).toBeLessThanOrEqual(1 + 1e-9); if (!l.signed) expect(v).toBeGreaterThanOrEqual(-1e-9); } }
    if (l.kind === 'curve') for (const p of l.pts) for (const c of p) { expect(Number.isFinite(c)).toBe(true); expect(c).toBeGreaterThanOrEqual(-0.5); expect(c).toBeLessThanOrEqual(1.5); }
    if (l.kind === 'point') for (const c of l.at) { expect(c).toBeGreaterThanOrEqual(-1e-6); expect(c).toBeLessThanOrEqual(1.1); }
    if (l.kind === 'bars') for (const b of l.bars) { expect(b.h).toBeGreaterThanOrEqual(0); expect(b.h).toBeLessThanOrEqual(1); }
    if (l.kind === 'radial') { expect(l.r.length).toBe(l.nT * l.nP); for (const v of l.r) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1 + 1e-9); } }
  }
  expect(r.readout.text.length).toBeGreaterThan(0);
  expect(r.description.length).toBeGreaterThan(40);
}

describe('pure maths of the 3D views', () => {
  it('scale helpers', () => {
    expect(clamp01(-1)).toBe(0); expect(clamp01(2)).toBe(1); expect(clamp01(NaN)).toBe(0);
    expect(lin(5, 0, 10)).toBe(0.5); expect(logPos(10, 1, 100)).toBeCloseTo(0.5); expect(logPos(-1, 1, 100)).toBe(0);
    expect(span(0, 1, 5)).toEqual([0, 0.25, 0.5, 0.75, 1]); expect(logSpan(1, 100, 3).map((x) => Math.round(x))).toEqual([1, 10, 100]);
    expect(toScene([0.5, 0, 0.5])).toEqual([0, 0, 0]); expect(toScene([1, 1, 1])).toEqual([2, 1.5, 1.5]);
    const s = surfaceOf(11, 11, (u, w) => u * 4 + w, false);
    expect(Math.max(...s.v)).toBeCloseTo(1); expect(surfaceAt(s, 0, 0)).toBeCloseTo(0);
    const g = surfaceOf(5, 5, (u) => u - 0.5, true);
    expect(Math.min(...g.v)).toBeCloseTo(-1); expect(Math.max(...g.v)).toBeCloseTo(1);
  });
  it('readouts equal the core models the tabs use', () => {
    expect(B.thermalBlackbody([5772]).readout.value).toBeCloseTo(peakWavelength(5772) * 1e6, 9);
    expect(B.telescopeAiry(2.4, 550).readout.value).toBeCloseTo(toArcsec(airyAngle(550e-9, 2.4)), 9);
    const two = B.waveTwo(550, 0.5, 1); expect(two.readout.value).toBeCloseTo(fringeSpacing(1, 550e-9, 0.5e-3) * 1e3, 9);
    expect(B.specWidths(656.3, 10000, 1.008).readout.value).toBeCloseTo(dopplerFwhm(656.3, 10000, 1.008) * 1e3, 9);
    expect(B.acousticsBoundary({ name: 'air', Z: 413 }, { name: 'water', Z: 1.48e6 }).readout.value).toBeCloseTo(reflectedFraction(413, 1.48e6), 12);
    expect(B.acousticsMoving(2, 440, 343).readout.value).toBeCloseTo(coneAngle(2)! * 180 / Math.PI, 9);
    expect(B.acousticsMoving(2, 440, 343).readout.value).toBeCloseTo(30, 9);
    expect(B.audioSampling(7000, 8000).readout.value).toBe(aliasFrequency(7000, 8000));
    expect(B.audioSampling(7000, 8000).readout.value).toBe(1000);
    expect(B.modDigital('bpsk', 8).readout.value).toBe(theoreticalBer('bpsk', 8));
    expect(B.modCapacity(3000, 30).readout.value).toBeCloseTo(capacity(3000, 1000), 9);
    const surf = [{ label: 'a', area: 100, coefficient: 0.2 }, { label: 'b', area: 50, coefficient: 0.6 }];
    expect(B.roomReverb(surf, 300).readout.value).toBeCloseTo(sabineTime(300, absorbingPower(surf)), 12);
    expect(B.antennaLink(2.4e9, 100, 20, 2.15, 2.15).readout.value).toBeCloseTo(20 + 4.3 - dB(freeSpacePathLoss(100, wavelength(2.4e9))), 9);
    const RE = 6.3781e6; expect(B.rfGps(30, RE, 20200, 1575.42e6).readout.value).toBeCloseTo(slantRange(RE, 20200e3, Math.PI / 6) / 1e3, 6);
    expect(B.atlasBlackbody(5772).readout.value).toBeCloseTo(peakWavelength(5772), 15);
  });
  it('the control changes the scene and the readout (examples across routes)', () => {
    const pairs: [S9Result, S9Result][] = [
      [B.acousticsMoving(0.5, 440, 343), B.acousticsMoving(1.5, 440, 343)],
      [B.audioSampling(3000, 8000), B.audioSampling(3500, 8000)],
      [B.modCapacity(3000, 10), B.modCapacity(3000, 40)],
      [B.atlasBlackbody(300), B.atlasBlackbody(6000)],
      [B.compareRows([{ label: 'x', kind: 'bars', pts: [[5e-7, 0.5]] }], -7, -5, 0), B.compareRows([{ label: 'x', kind: 'bars', pts: [[1e-6, 0.5]] }], -7, -5, 1)],
    ];
    for (const [a, b] of pairs) { expect(JSON.stringify(a.spec)).not.toBe(JSON.stringify(b.spec)); expect(a.readout.text).not.toBe(b.readout.text); }
  });
  it('scenes stay in (or, for rays and orbits, near) the unit cube', () => {
    const rs: S9Result[] = [
      B.thermalBlackbody([5772, 3000]), B.telescopeAiry(2.4, 550), B.waveTwo(550, 0.5, 1), B.polFresnel(1, 1.5, 45), B.opticsMirror(200, 60),
      B.acousticsLevel([[5, 5, 0.01], [15, 12, 0.001]], 14, 10), B.acousticsBoundary({ name: 'a', Z: 413 }, { name: 'b', Z: 4.6e7 }), B.acousticsMoving(1.5, 440, 343),
      B.audioSampling(3000, 8000), B.modAnalog('am', 10000, 500, 0.6, 1000), B.modAnalog('fm', 10000, 500, 0.6, 2000), B.modDigital('fsk', 4), B.modCapacity(1e6, 20),
      B.antennaField(100e6, 0.01, 1.5), B.antennaLink(2.4e9, 100, 20, 2.15, 2.15), B.rfGps(5, 6.3781e6, 20200, 1575.42e6),
      B.roomFdtd({ L: 6, W: 4, H: 3 }, 343, 100), B.roomReverb([{ label: 'floor', area: 24, coefficient: 0.1 }], 72),
      B.atlasWave({ Ex0: Math.SQRT1_2, Ey0: Math.SQRT1_2, delta: -Math.PI / 2 }, 'circular'), B.atlasBlackbody(5772),
      B.atlasLines([{ wl: 656.3, intensity: 1e5 }, { wl: 486.1, intensity: 1e4 }], 100, 1000, 'H I', () => '#fff'),
      B.atlasBands(5e-7, [{ short: 'A', bands: [{ lo: 4e-7, hi: 7e-7, hit: true }, { lo: 7e-7, hi: 1e-3, hit: false }] }], -15, 5, 'VIS'),
    ];
    for (const r of rs) inCube(r);
  });
  it('the FDTD snapshot is deterministic and moves on with the step count', () => {
    const a = B.roomFdtd({ L: 6, W: 4, H: 3 }, 343, 200), b = B.roomFdtd({ L: 6, W: 4, H: 3 }, 343, 200), c = B.roomFdtd({ L: 6, W: 4, H: 3 }, 343, 400);
    expect(JSON.stringify(a.spec)).toBe(JSON.stringify(b.spec)); expect(JSON.stringify(a.spec)).not.toBe(JSON.stringify(c.spec));
  });
});

describe('every covered row is wired into its view', () => {
  it('a S9Panel with the row’s route (and tab) exists in the route’s source', () => {
    const src = (dir: string) => readdirSync(join('src/modes/spectral', dir)).filter((f) => f.endsWith('.tsx')).map((f) => readFileSync(join('src/modes/spectral', dir, f), 'utf8')).join('\n');
    const dirOf: Record<string, string> = { atlas: 'atlas', antennas: 'antennas', lab: 'laboratory' };
    for (const r of COVERAGE_SPECTRAL.filter((x) => x.status === 'covered' && x.route !== 'lab?do=probe' && x.route !== 'lab')) {
      const [route, q] = r.route.split('?'), tab = q?.startsWith('tab=') ? q.slice(4) : null;
      const text = src(dirOf[route] ?? route);
      expect(text, r.route).toContain(`S9Panel route="${route}"${tab ? ` tab="${tab}"` : ''}`);
    }
    expect(readFileSync('src/modes/spectral/laboratory/ProbeLab.tsx', 'utf8')).toContain('#/sim/game-of-life?p=spectral-lab');
    // the demonstrations keep their own viewport, with a flat view of the same field (Phase 34)
    const demos = readFileSync('src/modes/spectral/laboratory/WaveLab.tsx', 'utf8');
    expect(demos).toContain('flatView={<Line1DFlat'); expect(demos).toContain('#/sim/game-of-life?p=spectral-lab');
  });
});

describe('privacy: new files store and send nothing', () => {
  it('no storage or network calls', () => {
    const dir = 'src/modes/spectral/s9';
    const files = [...readdirSync(dir).map((f) => join(dir, f)), 'src/modes/sim/life/modes/spectral.ts', 'src/modes/spectral/p32coverage.ts'];
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
});
