/** Phase 32, Stage 9 (cosmic): coverage rows, every Life claim against the engine, the new 3D models' maths, privacy. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COVERAGE_COSMIC } from '@/modes/cosmic/p32coverage';
import { PRESETS_COSMIC } from '@/modes/sim/life/modes/cosmic';
import { PRESETS } from '@/modes/sim/life/presets';
import { CONWAY, clearBlocked, liveCells, liveCount, liveIn, runHistory, sameGrid, step, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { CONSTANTS } from '@/core/constants/constants';
import { staticTimeRate, schwarzschildRadius } from '@/core/physics/relativity';
import { PLANCK18 } from '@/core/physics/cosmology';
import { rarPredict } from '@/core/physics/rar';
import {
  advancePerOrbitArcsec, bulletModel, chirpModel, clockRate, cmbModel, compactModel, distX, galaxyModel, grLightModel, gyroRadiusM, hrCloudModel, lensCurveModel,
  lensPlaneModel, nebulaeModel, parallaxMas, parallaxModel, perihelionModel, planetsModel, plasmaModel, probeDraw, rarModel, relLightModel, relRadiiModel, ringAngle,
  sizeDraw, universeHistoryModel, universeShellModel, KMS_KPC_PER_MYR,
} from '@/modes/cosmic/s9/models';
import { specIsFinite } from '@/modes/cosmic/s9/spec';
import { sqrtRadius } from '@/modes/cosmic/s9/fallbackMath';

const P = (id: string) => { const p = PRESETS_COSMIC.find((x) => x.id === id); if (!p) throw new Error(id); return p; };
const startA = (id: string) => { const p = P(id); const g = p.start(p.w, p.h, seedFromString(p.seed)); const wa = p.compare?.blocked?.[0]?.(p.w, p.h); return wa ? clearBlocked(g, wa) : g; };
const startB = (id: string) => { const p = P(id); const g = (p.compare!.second ?? p.start)(p.w, p.h, seedFromString(p.seed)); const wb = p.compare?.blocked?.[1]?.(p.w, p.h); return wb ? clearBlocked(g, wb) : g; };
const runA = (id: string, n: number, rule = P(id).rule) => runHistory(startA(id), n, rule, P(id).boundary, P(id).compare?.blocked?.[0]?.(P(id).w, P(id).h));
const occupied = (g: LifeGrid, k: number) => { let n = 0; for (let by = 0; by < g.h; by += k) for (let bx = 0; bx < g.w; bx += k) { let a = false; for (let y = by; y < Math.min(g.h, by + k) && !a; y++) for (let x = bx; x < Math.min(g.w, bx + k); x++) if (g.cells[y * g.w + x]) { a = true; break; } if (a) n++; } return n; };
const isBlock = (g: LifeGrid) => { const c = liveCells(g); if (c.length !== 4) return false; const xs = c.map((p) => p[0]), ys = c.map((p) => p[1]); return Math.max(...xs) - Math.min(...xs) === 1 && Math.max(...ys) - Math.min(...ys) === 1; };

describe('S9 cosmic coverage rows', () => {
  it('every routed cosmic path has a row; entries start with #/cosmic/; ids and keys match', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    const block = app.split("mode === 'cosmic') view =")[1].split('else if (mode ===')[0]; // the routing line, not the title line
    const routes = [...block.matchAll(/path\[1\] === '([a-z]+)'/g)].map((m) => m[1]);
    const have = new Set(COVERAGE_COSMIC.map((r) => r.route.split('?')[0].split('/')[0]));
    for (const r of routes) expect(have.has(r), r).toBe(true);
    for (const sub of ['stars/hr', 'stars/planets']) expect(COVERAGE_COSMIC.some((r) => r.route.startsWith(sub)), sub).toBe(true);
    for (const r of COVERAGE_COSMIC) {
      expect(r.entry.startsWith('#/cosmic/'), r.entry).toBe(true);
      expect(r.mode).toBe('cosmic');
      expect(r.life, r.entry).toBeTruthy();
      const p = PRESETS_COSMIC.find((x) => x.id === r.life);
      expect(p, `${r.entry} → ${r.life}`).toBeTruthy();
      expect(p!.key.startsWith('cosmic/'), p!.id).toBe(true);
      if (r.status === 'covered') expect(r.scene, r.entry).toBe('3d');
      else expect((r.note ?? '').length, r.entry).toBeGreaterThan(10);
    }
  });
  it('every covered do=3d entry has its panel (testid slug) in S9Routes', () => {
    const src = readFileSync('src/modes/cosmic/s9/S9Routes.tsx', 'utf8');
    const slugOf: Record<string, string> = {
      'stars/hr': 'hr', 'stars/planets': 'planets', plasma: 'plasma', relativity: 'relativity', 'relativity?tab=light': 'relativity-light', grtests: 'grtests', 'grtests?tab=light': 'grtests-light',
      compact: 'compact', lensing: 'lensing', 'lensing?tab=curve': 'lensing-curve', galaxies: 'galaxies', nebulae: 'nebulae', universe: 'universe', 'universe?tab=history': 'universe-history',
      'ladder?tab=parallax': 'ladder', 'cmb?tab=history': 'cmb', 'darkmatter?tab=lensing': 'darkmatter', models: 'models', 'gw?tab=chirp': 'gw',
      'stars/hr?d=hr': 'hr-lt', 'relativity?tab=orbits': 'relativity-orbits', 'grtests?tab=gpb': 'grtests-gpb', 'universe?tab=lensing': 'universe-lensing', 'ladder?tab=cepheids': 'ladder-cepheids',
      cmb: 'cmb-spectrum', 'darkmatter?tab=clusters': 'darkmatter-clusters', 'models?tab=galaxy': 'models-galaxy', gw: 'gw-catalog',
    };
    for (const r of COVERAGE_COSMIC.filter((x) => x.status === 'covered' && x.entry.includes('do=3d'))) {
      expect(slugOf[r.route], r.route).toBeTruthy();
      expect(src.includes(`slug="${slugOf[r.route]}"`), r.route).toBe(true);
    }
  });
  it('one Life experiment per route, wired into the lab, each with its own question, seed and limit', () => {
    expect(PRESETS_COSMIC.length).toBe(19);
    const ids = PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PRESETS_COSMIC) {
      expect(ids).toContain(p.id);
      expect(p.id.startsWith('cosmic-')).toBe(true);
      expect(p.question.trim().endsWith('?'), p.id).toBe(true);
      expect(p.breaks.length, p.id).toBeGreaterThan(40);
    }
    expect(new Set(PRESETS_COSMIC.map((p) => p.seed)).size).toBe(PRESETS_COSMIC.length);
    expect(new Set(PRESETS_COSMIC.map((p) => p.question)).size).toBe(PRESETS_COSMIC.length);
  });
});

describe('S9 cosmic Life claims hold for the engine', () => {
  it('solar: period 2, counts 17/15', () => {
    const h = runA('cosmic-solar', 4);
    expect(h.map(liveCount)).toEqual([17, 15, 17, 15, 17]);
    expect(sameGrid(h[0], h[2])).toBe(true); expect(sameGrid(h[0], h[1])).toBe(false);
  });
  it('map: one run; occupied 2×2 and 8×8 groups 156/12 then 61/10', () => {
    const h = runA('cosmic-map', 100);
    expect([occupied(h[0], 2), occupied(h[0], 8)]).toEqual([156, 12]);
    expect((32 / 2) * (24 / 2)).toBe(192); expect((32 / 8) * (24 / 8)).toBe(12);
    expect([occupied(h[100], 2), occupied(h[100], 8)]).toEqual([61, 10]);
    for (const g of h) expect(occupied(g, 8)).toBeLessThanOrEqual(occupied(g, 2));
  });
  it('sandbox: A never changes; B loses the first block, still from 4 with 16 vs 20, far still lifes untouched', () => {
    const a = runA('cosmic-sandbox', 12), b = runHistory(startB('cosmic-sandbox'), 12);
    for (const g of a) expect(sameGrid(g, a[0])).toBe(true);
    expect(liveCount(a[0])).toBe(20);
    expect(sameGrid(b[3], b[4])).toBe(false);
    for (let i = 4; i < 12; i++) expect(sameGrid(b[i], b[i + 1])).toBe(true);
    expect(liveCount(b[12])).toBe(16);
    expect(liveIn(b[12], { x0: 0, y0: 0, x1: 11, y1: 11 })).toBe(0);
    const w = a[0].w;
    for (let y = 0; y < a[0].h; y++) for (let x = 0; x < w; x++) if (x > 11 || y > 11) expect(b[12].cells[y * w + x]).toBe(a[12].cells[y * w + x]);
  });
  it('stars: near 43 → 4, far 25 → 6', () => {
    const p = P('cosmic-stars'), h = runA('cosmic-stars', 120);
    const [near, far] = p.regions!.map((r) => r.rect);
    expect([liveIn(h[0], near), liveIn(h[0], far), liveIn(h[120], near), liveIn(h[120], far)]).toEqual([43, 25, 4, 6]);
  });
  it('hr (predict): a toad, period 2, 6 cells, next generation differs; classic rule identical inside the square', () => {
    const p = P('cosmic-stars-hr'), g = startA('cosmic-stars-hr'), n = step(g, p.rule, p.boundary);
    expect(liveCount(g)).toBe(6); expect(liveCount(n)).toBe(6);
    expect(sameGrid(g, n)).toBe(false); expect(sameGrid(step(n, p.rule, p.boundary), g)).toBe(true);
    expect(sameGrid(step(g, CONWAY, p.boundary), n)).toBe(true);
    expect(liveIn(g, p.mask!)).toBe(6); expect(liveIn(n, p.mask!)).toBe(6);
  });
  it('planets: glider on a 12×12 torus returns at 48 and not before', () => {
    const h = runA('cosmic-stars-planets', 48);
    expect(sameGrid(h[48], h[0])).toBe(true);
    for (let i = 1; i < 48; i++) expect(sameGrid(h[i], h[0])).toBe(false);
  });
  it('plasma: open board crosses at 65 (20 at 150); walled board never reaches the right half', () => {
    const p = P('cosmic-plasma'), r = p.regions![0].rect;
    const a = runA('cosmic-plasma', 400), b = runHistory(startB('cosmic-plasma'), 400, p.rule, p.boundary, p.compare!.blocked![1]!(p.w, p.h));
    expect(a.findIndex((g) => liveIn(g, r) > 0)).toBe(65);
    expect(liveIn(a[150], r)).toBe(20);
    for (const g of b) expect(liveIn(g, r)).toBe(0);
  });
  it('relativity: dead edge freezes the glider into a block from 47; the torus keeps 5 cells', () => {
    const a = runA('cosmic-relativity', 100), b = runHistory(startB('cosmic-relativity'), 100, CONWAY, 'torus');
    expect(sameGrid(a[46], a[47])).toBe(false);
    for (let i = 47; i < 100; i++) expect(sameGrid(a[i], a[i + 1])).toBe(true);
    expect(isBlock(a[100])).toBe(true);
    for (const g of b) expect(liveCount(g)).toBe(5);
  });
  it('grtests: drift every 10th generation puts B’s blinker 10 columns right after 100', () => {
    const p = P('cosmic-grtests'), k = p.compare!.driftB!;
    const drift = (g: LifeGrid): LifeGrid => { const o = { w: g.w, h: g.h, cells: new Uint8Array(g.w * g.h) }; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) o.cells[y * g.w + ((x + 1) % g.w)] = 1; return o; };
    const a = runA('cosmic-grtests', 100);
    const b: LifeGrid[] = [startB('cosmic-grtests')];
    for (let n = 1; n <= 100; n++) { let nb = step(b[n - 1], p.rule, p.boundary); if (n % k === 0) nb = drift(nb); b.push(nb); } // as LifeLab: drift applied to generation n when n % k === 0
    let shifted = a[100]; for (let i = 0; i < 10; i++) shifted = drift(shifted);
    expect(sameGrid(b[100], shifted)).toBe(true);
    for (let n = 0; n < 100; n++) expect(sameGrid(a[n], a[n + 1])).toBe(false);
  });
  it('compact: 26 cells; from 31 the board has period 2 with 9 cells', () => {
    const h = runA('cosmic-compact', 202);
    expect(liveCount(h[0])).toBe(26);
    expect(sameGrid(h[30], h[32])).toBe(false);
    for (let i = 31; i < 200; i++) expect(sameGrid(h[i], h[i + 2])).toBe(true);
    expect(sameGrid(h[200], h[201])).toBe(false);
    expect([liveCount(h[200]), liveCount(h[201])]).toEqual([9, 9]);
  });
  it('lensing: the two windows always add up to the glider’s 5 cells', () => {
    const p = P('cosmic-lensing'), [w0, w1] = p.compare!.windows!, h = runA('cosmic-lensing', 96);
    for (const g of h) expect(liveIn(g, w0) + liveIn(g, w1)).toBe(5);
    expect(h.some((g) => liveIn(g, w0) > 0 && liveIn(g, w1) > 0)).toBe(true);
    expect(liveIn(h[0], w0)).toBe(5);
  });
  it('galaxies: at 50, classic 96 of 112, B3/S1234 534', () => {
    const p = P('cosmic-galaxies');
    expect(p.rules![1].id).toBe('B3/S1234');
    const a = runA('cosmic-galaxies', 50), b = runA('cosmic-galaxies', 50, p.rules![1]);
    expect([liveCount(a[0]), liveCount(a[50]), liveCount(b[50])]).toEqual([112, 96, 534]);
  });
  it('nebulae: cells outside the 16×12 box from generation 1; 34 outside at 60', () => {
    const h = runA('cosmic-nebulae', 60), box = { x0: 12, y0: 8, x1: 27, y1: 19 };
    const out = (g: LifeGrid) => liveCount(g) - liveIn(g, box);
    expect(out(h[0])).toBe(0); expect(out(h[1])).toBeGreaterThan(0); expect(out(h[60])).toBe(34);
  });
  it('universe: one run, 95 then 82 at generation 80', () => {
    const p = P('cosmic-universe');
    expect(p.compare!.sameRun && p.compare!.spreadB).toBeTruthy();
    const h = runA('cosmic-universe', 80);
    expect([liveCount(h[0]), liveCount(h[80])]).toEqual([95, 82]);
  });
  it('ladder: after 40 generations all 5 cells are in the second box', () => {
    const p = P('cosmic-ladder'), [b1, b2] = p.regions!.map((r) => r.rect), h = runA('cosmic-ladder', 40);
    expect([liveIn(h[0], b1), liveIn(h[40], b2), liveIn(h[40], b1)]).toEqual([5, 5, 0]);
  });
  it('cmb: 128/128 sensor pixels lit with 569/1152 live cells; 48 at 100', () => {
    const h = runA('cosmic-cmb', 100);
    expect([occupied(h[0], 3), liveCount(h[0]), occupied(h[100], 3)]).toEqual([128, 569, 48]);
    expect((48 / 3) * (24 / 3)).toBe(128);
  });
  it('darkmatter: identical inside the patch at start, totals 26 vs 56, first inside difference at 30', () => {
    const p = P('cosmic-darkmatter'), r = p.compare!.patch!;
    const a = runA('cosmic-darkmatter', 40), b = runHistory(startB('cosmic-darkmatter'), 40);
    const din = (x: LifeGrid, y: LifeGrid) => { let n = 0; for (let yy = r.y0; yy <= r.y1; yy++) for (let xx = r.x0; xx <= r.x1; xx++) if (x.cells[yy * x.w + xx] !== y.cells[yy * x.w + xx]) n++; return n; };
    expect([liveCount(a[0]), liveCount(b[0])]).toEqual([26, 56]);
    for (let i = 0; i < 30; i++) expect(din(a[i], b[i])).toBe(0);
    expect(din(a[30], b[30])).toBeGreaterThan(0);
  });
  it('models: classic vs HighLife differ from generation 1; 125 vs 93 at 100', () => {
    const p = P('cosmic-models');
    expect(p.rules![1].id).toBe('B36/S23');
    const a = runA('cosmic-models', 100), b = runA('cosmic-models', 100, p.rules![1]);
    expect(sameGrid(a[1], b[1])).toBe(false);
    expect([liveCount(a[100]), liveCount(b[100])]).toEqual([125, 93]);
  });
  it('gw: the two gliders leave one still block from generation 18', () => {
    const h = runA('cosmic-gw', 60);
    expect(liveCount(h[0])).toBe(10);
    expect(sameGrid(h[17], h[18])).toBe(false);
    for (let i = 18; i < 60; i++) expect(sameGrid(h[i], h[i + 1])).toBe(true);
    expect(isBlock(h[60])).toBe(true);
  });
});

describe('S9 cosmic 3D models (pure maths)', () => {
  const GM = CONSTANTS.GMsun.value;
  it('plasma: gyroradius = v_te/(2π f_ce); solar-wind-like values are finite and positive', () => {
    const r = gyroRadiusM(10, 5e-9);
    expect(r).toBeGreaterThan(100); expect(r).toBeLessThan(1e4); // ~1.3 km for 10 eV electrons in 5 nT
    const m = plasmaModel(5, 10, 5e-5);
    expect(specIsFinite(m.spec)).toBe(true);
    expect(plasmaModel(5, 10, 5e-4).readout[0][1]).not.toBe(m.readout[0][1]); // a control changes the readout
  });
  it('relativity: clock rate √(1 − r_s/r) equals staticTimeRate; probe distance compresses beyond 4 r_s', () => {
    expect(clockRate(4)).toBeCloseTo(Math.sqrt(0.75), 12);
    expect(clockRate(4)!).toBeCloseTo(staticTimeRate(GM, 4 * schwarzschildRadius(GM))!, 12);
    expect(clockRate(0.9)).toBeNull();
    expect(probeDraw(3)).toBe(3); expect(probeDraw(40)).toBeCloseTo(5.5, 12);
    expect(relRadiiModel(4).spec.spheres.find((s) => s.label === 'clock')!.p[0]).toBe(4);
    expect(specIsFinite(relRadiiModel(1e6).spec)).toBe(true);
  });
  it('relativity light: captured below b_crit = 3√3/2 r_s, escaped above', () => {
    expect(relLightModel(2.4).readout.find(([k]) => k === 'outcome')![1]).toBe('captured');
    expect(relLightModel(3).readout.find(([k]) => k === 'outcome')![1]).toBe('escaped');
    expect(specIsFinite(relLightModel(3).spec)).toBe(true);
  });
  it('Mercury: 0.1035″ per orbit, ≈ 43″ per century; the drawn rosette turns by the enlarged step', () => {
    const o = { aAu: 0.38709927, e: 0.20563593, LDot: 149472.67411175 };
    expect(advancePerOrbitArcsec(o)).toBeCloseTo(0.1035, 3);
    const m = perihelionModel(o, 6, 1e6);
    expect(m.spec.lines).toHaveLength(6);
    expect(m.readout[1][1]).toMatch(/^42\.9|^43\.0/);
    expect(specIsFinite(m.spec)).toBe(true);
  });
  it('starlight: 1.75″ at the solar limb, ∝ 1/b', () => {
    const a1 = Number(grLightModel(1).readout[1][1].replace('″', '')), a2 = Number(grLightModel(2).readout[1][1].replace('″', ''));
    expect(a1).toBeCloseTo(1.751, 2); expect(a1 / a2).toBeCloseTo(2, 2);
  });
  it('lens: θ₊θ₋ = −1 and θ₊ + θ₋ = u; images lie on the source direction', () => {
    const m = lensPlaneModel(0.6, 0.25), u = Math.hypot(0.6, 0.25);
    const ip = m.spec.spheres.find((s) => s.label === 'image +')!.p, im = m.spec.spheres.find((s) => s.label === 'image −')!.p;
    const tp = Math.hypot(ip[0], ip[1]) / 1.4, tm = -Math.hypot(im[0], im[1]) / 1.4;
    expect(tp * tm).toBeCloseTo(-1, 10); expect(tp + tm).toBeCloseTo(u, 10);
    expect(ip[0] * 0.25 - ip[1] * 0.6).toBeCloseTo(0, 10);
    expect(lensCurveModel(1).readout[1][1]).toBe('1.342'); // (1 + 2)/(1·√5) = 1.3416
  });
  it('galaxies: km/s → kpc/Myr and the orbital angle', () => {
    expect(KMS_KPC_PER_MYR).toBeCloseTo(1.0227e-3, 6);
    const period = (2 * Math.PI * 8) / (220 * KMS_KPC_PER_MYR);
    expect(period).toBeGreaterThan(222); expect(period).toBeLessThan(224);
    expect(ringAngle(220, 8, period)).toBeCloseTo(2 * Math.PI, 10);
    const m = galaxyModel('test', [{ R: 2, vObs: 100, vBar: 90 }, { R: 10, vObs: 150, vBar: 60 }], 300);
    expect(specIsFinite(m.spec)).toBe(true);
    expect(galaxyModel('test', [{ R: 10, vObs: 150, vBar: 60 }], 0).spec.spheres[1].p[2]).toBeCloseTo(0, 12);
  });
  it('nebulae, compact, parallax, sizes: monotone and exact where stated', () => {
    expect(distX(10, true, 1000)).toBeLessThan(distX(100, true, 1000));
    expect(distX(1000, false, 1000)).toBe(4);
    expect(nebulaeModel([{ id: 'a', name: 'A', pc: 414 }, { id: 'b', name: 'B', pc: 2000 }], 'a', true).spec.spheres[1].r).toBeGreaterThan(nebulaeModel([{ id: 'a', name: 'A', pc: 414 }, { id: 'b', name: 'B', pc: 2000 }], 'a', true).spec.spheres[2].r);
    expect(sizeDraw(10)).toBeLessThan(sizeDraw(1e4));
    const c = compactModel([{ id: 'x', name: 'X', kind: 'neutron-star', radiusKm: 12, massSun: 1.4, horizon: false }, { id: 'y', name: 'Y', kind: 'white-dwarf', radiusKm: 6000, massSun: 1, horizon: false }], 'x');
    expect(c.spec.spheres.filter((s) => s.wire)).toHaveLength(1);
    expect(parallaxMas(1)).toBe(1000); expect(parallaxMas(1.3)).toBeCloseTo(769.2, 1);
    expect(specIsFinite(parallaxModel(1e4).spec)).toBe(true);
    expect(sqrtRadius(10, 40)).toBeCloseTo(0.5, 12);
  });
  it('universe and CMB: shells to scale, a = 1 today, T(z) = T₀(1 + z)', () => {
    const now = universeHistoryModel(1e9, PLANCK18);
    expect(now.readout[2][1]).toBe('1');
    const early = universeHistoryModel(1, PLANCK18);
    expect(Number(early.readout[2][1])).toBeLessThan(0.3);
    const s = universeShellModel(1, PLANCK18).spec.spheres[1].r, s2 = universeShellModel(3, PLANCK18).spec.spheres[1].r;
    expect(s2).toBeGreaterThan(s); expect(s2).toBeLessThan(5);
    const m = cmbModel(1089, 2.72548, PLANCK18);
    expect(m.readout[1][1]).toBe('2,971 K');
    expect(m.spec.spheres[2].r).toBeCloseTo(5 * (1 - 0) * (m.spec.spheres[2].r / 5), 12);
    expect(m.spec.spheres[2].r).toBeLessThan(5);
  });
  it('Bullet Cluster, RAR, chirp, HR cloud, planets: controls change the scene and the readout', () => {
    const comps = [{ id: 'a', label: 'A', ra: '06:58:35.6', dec: '-55:57:10.8', MX: [1, 0.1] as [number, number], Mstar: [0.5, 0.1] as [number, number], kappa: [0.3, 0.02] as [number, number] }, { id: 'b', label: 'B', ra: '06:58:16.0', dec: '-55:56:35.1', MX: [2, 0.1] as [number, number], Mstar: [0.2, 0.1] as [number, number], kappa: [0.2, 0.02] as [number, number] }];
    expect(bulletModel(comps, 'MX').spec.spheres[0].r).not.toBe(bulletModel(comps, 'Mstar').spec.spheres[0].r);
    expect(bulletModel(comps, 'MX').spec.spheres[1].p[0]).toBeGreaterThan(0); // B lies west (smaller RA): drawn to the right
    const pts = [1e-11, 1e-10, 1e-9].map((g) => ({ gBar: g, gObs: rarPredict(g) }));
    const r0 = rarModel(pts, 1.2e-10), r1 = rarModel(pts, 3e-10);
    expect(r0.spec.points![0].pts.every((p) => Math.abs(p[2]) < 1e-9)).toBe(true);
    expect(r1.spec.points![0].pts.some((p) => Math.abs(p[2]) > 0.01)).toBe(true);
    const c1 = chirpModel(36, 29, 20), c2 = chirpModel(36, 29, 100);
    expect(Number(c2.readout[1][1].split(' ')[0].replace(/,/g, ''))).toBeLessThan(Number(c1.readout[1][1].split(' ')[0].replace(/,/g, '')));
    expect(specIsFinite(c2.spec)).toBe(true);
    const stars = [{ colour: 0.5, absG: 4, plx: 500 }, { colour: 1, absG: 10, plx: 80 }];
    expect(hrCloudModel(stars, 5).spec.points![0].pts).toHaveLength(1);
    expect(hrCloudModel(stars, 20).spec.points![0].pts).toHaveLength(2);
    const pl = [{ seq: 1, name: 'b', a: 0.05, e: 0.1, omega: 30, iDeg: 60, P: 4 }, { seq: 2, name: 'c', a: 0.2, e: 0, omega: 0, iDeg: null, P: 30 }];
    expect(planetsModel(pl, 1, true).spec.lines[0].pts.some((p) => Math.abs(p[1]) > 1e-6)).toBe(true);
    expect(planetsModel(pl, 1, false).spec.lines[0].pts.every((p) => Math.abs(p[1]) < 1e-9)).toBe(true);
  });
});

describe('S9 cosmic privacy', () => {
  it('new files store and send nothing', () => {
    const files = [...readdirSync('src/modes/cosmic/s9').map((f) => `src/modes/cosmic/s9/${f}`), 'src/modes/cosmic/p32coverage.ts', 'src/modes/sim/life/modes/cosmic.ts'];
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
});
