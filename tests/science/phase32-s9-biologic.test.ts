/** Phase 32, Stage 9 — biologic: coverage rows, 3D view maths, and every Life experiment's stated outcome. */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { CONWAY, HIGHLIFE, PATTERNS, liveCount, liveIn, makeGrid, place, runHistory, sameGrid, seededGrid, type Boundary, type LifeGrid, type LifeRule } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import { PRESETS_BIOLOGIC, S9B_EATER } from '@/modes/sim/life/modes/biologic';
import { PRESETS } from '@/modes/sim/life/presets';
import { COVERAGE_BIOLOGIC } from '@/modes/biologic/p32coverage';
import { S9_SPECS, entryOf } from '@/modes/biologic/s9/specs';
import { bounds2D, defaults, readVals, type Built } from '@/modes/biologic/s9/scene';
import * as A from '@/modes/biologic/s9/routesA';
import * as B from '@/modes/biologic/s9/routesB';
import { getSource } from '@/shared/sources/sources';
import type { PdbStructure } from '@/core/biology/pdb';
import type { LifePreset } from '@/modes/sim/life/presets';

const P = (id: string) => { const p = PRESETS_BIOLOGIC.find((x) => x.id === id); if (!p) throw new Error(id); return p; };
const seed = (p: LifePreset) => seedFromString(p.seed);
function histA(p: LifePreset, n: number, rule: LifeRule = p.rule): LifeGrid[] {
  const bl = p.compare?.blocked?.[0]?.(p.w, p.h) ?? undefined;
  return runHistory(p.start(p.w, p.h, seed(p)), n, rule, p.boundary, bl);
}
function histB(p: LifePreset, n: number): LifeGrid[] {
  const c = p.compare!;
  const bl = c.blocked?.[1]?.(p.w, p.h) ?? undefined;
  return runHistory((c.second ?? p.start)(p.w, p.h, seed(p)), n, p.rule, (c.boundaryB ?? p.boundary) as Boundary, bl);
}
const outside = (g: LifeGrid, r: { x0: number; y0: number; x1: number; y1: number }) => liveCount(g) - liveIn(g, r);
const shifted = (g: LifeGrid, dx: number, dy: number): LifeGrid => { const o = makeGrid(g.w, g.h); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < g.w && Y < g.h) o.cells[Y * g.w + X] = 1; } return o; };
const groupsOccupied = (g: LifeGrid, k: number) => { const s = new Set<string>(); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) s.add(`${Math.floor(x / k)},${Math.floor(y / k)}`); return s.size; };
const xSpan = (g: LifeGrid) => { let a = Infinity, b = -Infinity; for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.cells[y * g.w + x]) { a = Math.min(a, x); b = Math.max(b, x); } return b - a + 1; };
const allSame = (h: LifeGrid[]) => h.every((g) => sameGrid(g, h[0]));

describe('biologic coverage rows', () => {
  it('every row has an entry under #/biologic/ and an honest status', () => {
    for (const r of COVERAGE_BIOLOGIC) {
      expect(r.entry.startsWith('#/biologic/'), r.entry).toBe(true);
      expect(r.mode).toBe('biologic');
      if (r.status === 'covered') { expect(r.scene).toBe('3d'); expect(r.life).toBeTruthy(); } else expect((r.note ?? '').length).toBeGreaterThan(10);
    }
  });
  it('every Life id exists among PRESETS_BIOLOGIC with a biologic/ key, and is registered in the lab', () => {
    for (const r of COVERAGE_BIOLOGIC) if (r.life) {
      const p = PRESETS_BIOLOGIC.find((x) => x.id === r.life);
      expect(p, r.life).toBeDefined();
      expect(p!.key.startsWith('biologic/'), p!.key).toBe(true);
      expect(PRESETS.some((x) => x.id === r.life), r.life).toBe(true);
    }
  });
  it('every route of the biologic block in App.tsx and every tab has a row', () => {
    const routes = ['molecules', 'proteins', 'cells', 'membranes', 'transport', 'plants', 'body', 'movement', 'circulation', 'nerves', 'systems', 'zoom', 'senses', 'imaging'];
    const have = new Set(COVERAGE_BIOLOGIC.map((r) => r.route.split('?')[0]));
    for (const r of routes) expect(have.has(r), r).toBe(true);
    const tabs: Record<string, string[]> = { molecules: ['amino', 'nucleic', 'carbs', 'lipids', 'code'], cells: ['compare', 'scaling'], membranes: ['potential', 'bilayer'], transport: ['diffusion', 'osmosis', 'enzymes'], plants: ['photosynthesis', 'microbes'], movement: ['bones', 'muscle'], circulation: ['heart', 'flow', 'blood', 'lungs'], nerves: ['spike', 'conduction'], systems: ['urinary', 'digestive', 'endocrine', 'blood', 'skin', 'reproductive'], senses: ['eye', 'colour', 'hearing', 'ecg'], imaging: ['tissue', 'microscope', 'xray', 'ultrasound', 'mri', 'compare'] };
    for (const [r, ts] of Object.entries(tabs)) for (const t of ts) expect(COVERAGE_BIOLOGIC.some((x) => x.route === `${r}?tab=${t}`), `${r}?tab=${t}`).toBe(true);
  });
  it('every 3D view has a covered row with the same entry and Life id (and vice versa for do=3d rows)', () => {
    for (const s of S9_SPECS) {
      const row = COVERAGE_BIOLOGIC.find((r) => r.entry.split('&')[0] === entryOf(s).split('&')[0] && r.entry.includes('do=3d') && (s.tab ? r.route === `${s.route}?tab=${s.tab}` : r.route === s.route));
      expect(row, s.slug).toBeDefined();
      expect(row!.life).toBe(s.life);
      expect(row!.status).toBe('covered');
    }
    expect(COVERAGE_BIOLOGIC.filter((r) => r.entry.includes('do=3d')).length).toBe(S9_SPECS.length);
  });
  it('Life ids are unique, questions end with ?, limits are stated', () => {
    const ids = PRESETS_BIOLOGIC.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const seeds = PRESETS_BIOLOGIC.map((p) => p.seed);
    expect(new Set(seeds).size).toBe(seeds.length);
    for (const p of PRESETS_BIOLOGIC) {
      expect(p.id.startsWith('biologic-')).toBe(true);
      expect(p.question.trim().endsWith('?'), p.id).toBe(true);
      expect(p.breaks.length, p.id).toBeGreaterThan(40);
      expect(p.expect.length, p.id).toBeGreaterThan(20);
    }
  });
});

describe('3D views: the scene and the readout follow the controls', () => {
  const pdb = JSON.parse(readFileSync('datasets/biology/pdb/4HHB.json', 'utf8')) as PdbStructure;
  const run = (s: (typeof S9_SPECS)[number], v = defaults(s.controls)): Built => s.build(v, s.load ? pdb : undefined);
  it('every spec builds a non-empty scene and readout at its defaults, with cited sources that exist', () => {
    for (const s of S9_SPECS) {
      const b = run(s);
      expect(b.prims.length, s.slug).toBeGreaterThan(0);
      expect(b.readout.length, s.slug).toBeGreaterThan(0);
      expect(b.description.length, s.slug).toBeGreaterThan(20);
      const bb = bounds2D(b.prims);
      expect(Number.isFinite(bb.x0) && Number.isFinite(bb.y1), s.slug).toBe(true);
      for (const id of s.sources) expect(getSource(id), `${s.slug}: ${id}`).toBeDefined();
      expect(s.controls.length, s.slug).toBeGreaterThan(0);
    }
  });
  it('changing the first control changes both the primitives and the first readout', () => {
    for (const s of S9_SPECS) {
      const c = s.controls[0], d = defaults(s.controls);
      const other = c.kind === 'select' ? c.options.map(([o]) => o).find((o) => o !== d[c.key])! : (Number(d[c.key]) === c.max ? c.min : c.max);
      if (s.load) { expect(s.load({ ...d, [c.key]: other }), s.slug).not.toBe(s.load(d)); continue; }
      const b0 = run(s, d), b1 = run(s, { ...d, [c.key]: other });
      expect(JSON.stringify(b1.prims) !== JSON.stringify(b0.prims) || b1.description !== b0.description, `${s.slug} scene`).toBe(true);
      expect(JSON.stringify(b1.readout) !== JSON.stringify(b0.readout), `${s.slug} readout`).toBe(true);
    }
  });
  it('reads values from the address with the 2D page’s clamping, and ignores junk', () => {
    const v = readVals(B.circulationHeart.controls, new URLSearchParams('hr=999'));
    expect(v.hr).toBe(180);
    expect(readVals(B.circulationHeart.controls, new URLSearchParams('hr=abc')).hr).toBe(75);
    expect(readVals(A.atlas.controls, new URLSearchParams('sel=nonsense')).sel).toBe(A.atlas.controls[0].kind === 'select' ? A.atlas.controls[0].def : '');
    expect(readVals(A.membranesPotential.controls, new URLSearchParams('pna=20'), A.membranesPotential.extra).pna).toBe(20);
  });
  it('model checks', () => {
    // genetic code cube: 64 codons; leucine has 6 codons in the standard code; 3 stops standard, 4 in vertebrate mitochondria
    expect(A.codonCube('1', 'L').cells.length).toBe(64);
    expect(A.codonCube('1', 'L').hits.length).toBe(6);
    expect(A.codonCube('1', '*').hits.length).toBe(3);
    expect(A.codonCube('2', '*').hits.length).toBe(4);
    expect(A.codonCube('1', 'W').differ.length).toBe(A.codonCube('2', 'W').differ.length);
    // cells: (30/√10)³ volume ratio; osmotic height; enzymes half bound at [S] = k
    expect(A.cellsCompare.build({ de: 30, dp: 3 }).readout[0][1]).toBe('1,000 ×');
    expect(A.osmoticHeight(300, 25)).toBeCloseTo((0.3 * 1000 * 8.314462618 * 298.15) / 9806.65, 1);
    expect(A.boundCount(1e-2, 1e-2)).toBe(50);
    // membrane: resting V_m negative, active positive (Hodgkin & Katz states)
    expect(A.membraneState({ state: 'rest', out: 'sea', t: 18 }).vm).toBeLessThan(-40);
    expect(A.membraneState({ state: 'active', out: 'sea', t: 18 }).vm).toBeGreaterThan(20);
    // diffusion walkers: deterministic, rms ≈ √(6Dt)
    const D = A.diffusionD('glucose'), w = A.walkers3D(D, 1);
    expect(A.walkers3D(D, 1)).toEqual(w);
    const ms = w.reduce((s, p) => s + p[0] ** 2 + p[1] ** 2 + p[2] ** 2, 0) / w.length;
    expect(Math.sqrt(ms) / Math.sqrt(6 * D)).toBeGreaterThan(0.85);
    expect(Math.sqrt(ms) / Math.sqrt(6 * D)).toBeLessThan(1.15);
    // body boxes: the skeleton box is centred and ~3.4 units tall (1.7 m at 2 units per metre)
    const sk = (A.bodyBoxes.build({ sel: 'skeleton', iso: '1' }).prims[0]) as { s: number[]; p: number[] };
    expect(sk.p.every((x) => Math.abs(x) < 1e-9)).toBe(true);
    expect(sk.s[1]).toBeGreaterThan(3); expect(sk.s[1]).toBeLessThan(3.8);
    // zoom: the body is visible at the widest view, the water molecule only at the narrowest
    expect(A.zoomVisible(2.4).map((x) => x.id)).toContain('body');
    expect(A.zoomVisible(4e-10).map((x) => x.id)).toContain('water');
    expect(A.zoomVisible(2.4).map((x) => x.id)).not.toContain('water');
    // proteins: haemoglobin trace, helix share as the file's records
    const hb = A.proteinBuild(pdb, 'H');
    expect(hb.readout[0][1]).toMatch(/^\d+ of \d+$/);
    expect(A.proteinBuild(null, 'all').readout[0][1]).toBe('loading…');
    expect(A.proteins.build({ id: '4HHB', ssf: 'E' }, pdb).readout).not.toEqual(hb.readout);
    expect(JSON.stringify(A.proteins.build({ id: '4HHB', ssf: 'E' }, pdb).prims)).not.toBe(JSON.stringify(hb.prims));
    // molecules: hiding hydrogens drops atoms
    const gly = A.moleculeBuild(A.moleculesAmino.controls[0].kind === 'select' ? A.moleculesAmino.controls[0].def : '', true);
    expect(gly.readout[0][1]).toMatch(/^\d+ of \d+$/);
    const [drawn, total] = gly.readout[0][1].split(' of ').map(Number);
    expect(drawn).toBeLessThan(total);
    // urinary: 150 quarts a day, 1–2 quarts of urine
    const k = B.kidneyLitres(24);
    expect(k.filtered).toBeCloseTo(150 * 0.9463529, 6);
    expect(k.urine[1] / k.filtered).toBeCloseTo(2 / 150, 9);
    // spike: fires at 15 mV, not at 5 mV (Hodgkin–Huxley threshold)
    expect(B.spike(15, 6.3).fired).toBe(true);
    expect(B.spike(5, 6.3).fired).toBe(false);
    // ECG: II = I + III for any axis
    const e = B.sensesEcg.build({ a: 37 }).readout[1][1];
    expect(Math.abs(Number(e))).toBeLessThan(1e-9);
    // microscope: at 550 nm, 70°, straight light d ≈ 585 nm → only the 600 nm pair is separated
    expect(B.imagingMicroscope.build({ l: 550, u: 70, ob: '0' }).readout[1][1]).toBe('1 of 7');
    expect(B.imagingMicroscope.build({ l: 550, u: 70, ob: '1' }).readout[1][1]).toBe('3 of 7');
    // compare: five wavelengths increasing electron < X-ray < light < ultrasound < MRI
    const m = B.COMPARE_METHODS().map((x) => x.m);
    expect([...m].sort((a, b) => a - b)).toEqual(m);
  });
  it('new files store and send nothing', () => {
    const dir = 'src/modes/biologic/s9';
    const files = [...readdirSync(dir).map((f) => join(dir, f)), 'src/modes/biologic/p32coverage.ts', 'src/modes/sim/life/modes/biologic.ts'];
    for (const f of files) expect(readFileSync(f, 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
  it('the Life file imports only the engine, the seed utility and the preset type', () => {
    const src = readFileSync('src/modes/sim/life/modes/biologic.ts', 'utf8');
    const imports = [...src.matchAll(/^import (type )?.* from '([^']+)';$/gm)].map((m) => [m[1] ?? '', m[2]]);
    for (const [t, from] of imports) expect(from === '@/core/simulation/life' || from === '@/core/simulation/random' || (from === '../presets' && t === 'type '), from).toBe(true);
  });
});

describe('Life experiments: every stated outcome holds for the engine', () => {
  it('atlas: block stays 4; 4×4 square → 4 corners + 8 births, never a square again', () => {
    const p = P('biologic-atlas'), a = histA(p, 60), b = histB(p, 100);
    expect(a.every((g) => liveCount(g) === 4) && allSame(a)).toBe(true);
    expect(liveCount(b[1])).toBe(12);
    for (const [x, y] of [[8, 8], [11, 8], [8, 11], [11, 11]]) expect(b[1].cells[y * p.w + x]).toBe(1);
    expect(liveIn(b[1], { x0: 9, y0: 9, x1: 10, y1: 10 })).toBe(0);
    expect(b.slice(1).some((g) => sameGrid(g, b[0]))).toBe(false);
  });
  it('zoom: 5 cells, 3 coarse pixels at generation 0', () => {
    const g = histA(P('biologic-zoom'), 0)[0];
    expect(liveCount(g)).toBe(5);
    expect(groupsOccupied(g, 4)).toBe(3);
  });
  it('body: for 30 generations each region evolves exactly as it would alone', () => {
    const p = P('biologic-body'), s = seed(p), both = histA(p, 30);
    const left = runHistory(seedPatch(p, s, 'left'), 30), right = runHistory(seedPatch(p, s, 'right'), 30);
    for (let t = 0; t <= 30; t++) {
      const comb = makeGrid(p.w, p.h); for (let i = 0; i < comb.cells.length; i++) comb.cells[i] = left[t].cells[i] | right[t].cells[i];
      expect(sameGrid(comb, both[t]), `gen ${t}`).toBe(true);
    }
  });
  it('amino: four still lifes, 22 cells, never change', () => { const h = histA(P('biologic-molecules-amino'), 50); expect(allSame(h)).toBe(true); expect(liveCount(h[0])).toBe(22); });
  it('nucleic: two blinkers flip in step, 6 cells, period 2', () => {
    const h = histA(P('biologic-molecules-nucleic'), 20);
    expect(h.every((g) => liveCount(g) === 6)).toBe(true);
    expect(sameGrid(h[2], h[0]) && !sameGrid(h[1], h[0])).toBe(true);
  });
  it('carbs: the pond is unchanged one generation later', () => { const h = histA(P('biologic-molecules-carbs'), 1); expect(sameGrid(h[1], h[0])).toBe(true); });
  it('lipids: two rows of 5 blocks, 40 cells, never change', () => { const h = histA(P('biologic-molecules-lipids'), 50); expect(allSame(h)).toBe(true); expect(liveCount(h[0])).toBe(40); });
  it('code: under HighLife the centre (6 neighbours) is born; under Conway it is not', () => {
    const p = P('biologic-molecules-code');
    expect(p.rule.id).toBe(HIGHLIFE.id);
    expect(histA(p, 1)[1].cells[7 * p.w + 7]).toBe(1);
    expect(histA(p, 1, CONWAY)[1].cells[7 * p.w + 7]).toBe(0);
  });
  it('proteins: a row of 10 is a pentadecathlon (period exactly 15)', () => {
    const h = histA(P('biologic-proteins'), 47);
    expect(liveCount(h[2])).toBe(18);
    expect(sameGrid(h[17], h[2]) && sameGrid(h[32], h[2]) && sameGrid(h[47], h[2])).toBe(true);
    for (let k = 1; k < 15; k++) expect(sameGrid(h[2 + k], h[2])).toBe(false);
    expect(h.every((g) => liveCount(g) > 0)).toBe(true);
  });
  it('cells-compare: the small patch dies within 40, the large one lives at 200', () => {
    const p = P('biologic-cells-compare');
    expect(liveCount(histA(p, 40)[40])).toBe(0);
    expect(liveCount(histB(p, 200)[200])).toBeGreaterThan(0);
  });
  it('cells-scaling: generation 1 = 4 corners + 16 births = 20, nothing else inside', () => {
    const p = P('biologic-cells-scaling'), g = histA(p, 1)[1];
    expect(liveCount(g)).toBe(20);
    expect(liveIn(g, { x0: 7, y0: 7, x1: 12, y1: 12 })).toBe(4);
  });
  it('membranes-potential: closed wall stops everything; through the gap cells appear beyond', () => {
    const p = P('biologic-membranes-potential'), beyond = { x0: 17, y0: 0, x1: p.w - 1, y1: p.h - 1 };
    expect(histB(p, 200).every((g) => liveIn(g, beyond) === 0)).toBe(true);
    expect(histA(p, 200).some((g) => liveIn(g, beyond) > 0)).toBe(true);
  });
  it('membranes-bilayer: the masked part keeps its 4 blocks (16 cells) unchanged', () => {
    const p = P('biologic-membranes-bilayer'), h = histA(p, 40);
    expect(h.every((g) => liveIn(g, p.mask!) === 16)).toBe(true);
    expect(allSame(h)).toBe(true);
  });
  it('transport-diffusion: by generation 100 the R-pentomino spans > 20 columns and has > 5 cells', () => {
    const g = histA(P('biologic-transport-diffusion'), 100)[100];
    expect(xSpan(g)).toBeGreaterThan(20);
    expect(liveCount(g)).toBeGreaterThan(5);
  });
  it('transport-osmosis: right compartment empty for 20 generations, then reached through the opening; never without it', () => {
    const p = P('biologic-transport-osmosis'), right = p.regions![1].rect, a = histA(p, 300), b = histB(p, 300);
    expect(a.slice(0, 21).every((g) => liveIn(g, right) === 0)).toBe(true);
    expect(a.some((g) => liveIn(g, right) > 0)).toBe(true);
    expect(b.every((g) => liveIn(g, right) === 0)).toBe(true);
  });
  it('transport-enzymes: from generation 22 only the eater’s 7 cells remain', () => {
    const p = P('biologic-transport-enzymes'), h = histA(p, 60), eater = place(makeGrid(p.w, p.h), S9B_EATER, 12, 12);
    for (let t = 22; t <= 60; t++) expect(sameGrid(h[t], eater), `gen ${t}`).toBe(true);
  });
  it('plants-photosynthesis: classic and HighLife runs differ in live count at 100', () => {
    const p = P('biologic-plants-photosynthesis');
    expect(p.rules?.map((r) => r.id)).toEqual([CONWAY.id, HIGHLIFE.id]);
    expect(liveCount(histA(p, 100, CONWAY)[100])).not.toBe(liveCount(histA(p, 100, HIGHLIFE)[100]));
  });
  it('plants-microbes: nine L-trominoes become nine blocks (36 cells) and stay', () => {
    const h = histA(P('biologic-plants-microbes'), 30);
    expect(liveCount(h[0])).toBe(27);
    expect(h.slice(1).every((g) => liveCount(g) === 36 && sameGrid(g, h[1]))).toBe(true);
  });
  it('movement-bones: nine blocks, 36 cells, unchanged', () => { const h = histA(P('biologic-movement-bones'), 30); expect(allSame(h) && liveCount(h[0]) === 36).toBe(true); });
  it('movement-muscle: 9 cells at every step, period 2', () => {
    const h = histA(P('biologic-movement-muscle'), 20);
    expect(h.every((g) => liveCount(g) === 9)).toBe(true);
    expect(sameGrid(h[2], h[0]) && !sameGrid(h[1], h[0])).toBe(true);
  });
  it('circulation-heart: pulsar counts 48, 56, 72, period 3', () => {
    const h = histA(P('biologic-circulation-heart'), 9);
    expect(h.slice(0, 4).map(liveCount)).toEqual([48, 56, 72, 48]);
    expect(sameGrid(h[3], h[0]) && sameGrid(h[9], h[0]) && !sameGrid(h[1], h[0])).toBe(true);
  });
  it('circulation-flow: nothing leaves either box; the boards differ', () => {
    const p = P('biologic-circulation-flow'), a = histA(p, 150), b = histB(p, 150);
    expect(a.every((g) => outside(g, { x0: 3, y0: 3, x1: 12, y1: 12 }) === 0)).toBe(true);
    expect(b.every((g) => outside(g, { x0: 3, y0: 3, x1: 24, y1: 24 }) === 0)).toBe(true);
    const first = a.findIndex((g, t) => !sameGrid(g, b[t]));
    expect(first).toBeGreaterThan(0);
  });
  it('circulation-blood: the spaceship moves 2 columns right every 4 generations, 9 cells', () => {
    const h = histA(P('biologic-circulation-blood'), 16);
    for (const t of [4, 8, 12, 16]) expect(sameGrid(h[t], shifted(h[0], t / 2, 0)), `gen ${t}`).toBe(true);
    expect(liveCount(h[0])).toBe(9);
  });
  it('circulation-lungs: beacon 8, 6, 8, 6, period 2', () => {
    const h = histA(P('biologic-circulation-lungs'), 6);
    expect(h.map(liveCount)).toEqual([8, 6, 8, 6, 8, 6, 8]);
    expect(sameGrid(h[2], h[0])).toBe(true);
  });
  it('nerves-spike: the domino dies at step 1; the blinker keeps 3 cells', () => {
    const p = P('biologic-nerves-spike');
    expect(histB(p, 20).slice(1).every((g) => liveCount(g) === 0)).toBe(true);
    expect(histA(p, 20).every((g) => liveCount(g) === 3)).toBe(true);
  });
  it('nerves-conduction: after 40 generations the glider is 10 down and 10 right', () => {
    const h = histA(P('biologic-nerves-conduction'), 40);
    expect(sameGrid(h[40], shifted(h[0], 10, 10))).toBe(true);
  });
  it('systems-urinary: nothing leaves the box; the open board spreads past it', () => {
    const p = P('biologic-systems-urinary'), box = { x0: 10, y0: 10, x1: 21, y1: 21 };
    expect(histA(p, 200).every((g) => outside(g, box) === 0)).toBe(true);
    expect(sameGrid(histA(p, 0)[0], histB(p, 0)[0])).toBe(true);
    expect(histB(p, 200).some((g) => outside(g, { x0: 9, y0: 9, x1: 22, y1: 22 }) > 0)).toBe(true);
  });
  it('systems-digestive: by generation 300 the board repeats every 2 generations', () => {
    const h = histA(P('biologic-systems-digestive'), 420);
    for (let t = 305; t <= 418; t++) expect(sameGrid(h[t], h[t + 2]), `gen ${t}`).toBe(true);
    expect(sameGrid(h[304], h[306])).toBe(false);
    expect(liveCount(h[305])).toBe(36);
  });
  it('systems-endocrine: the block is untouched until the glider arrives, then changed; without it the block stays', () => {
    const p = P('biologic-systems-endocrine'), a = histA(p, 120), b = histB(p, 120), blk = { x0: 13, y0: 13, x1: 16, y1: 16 };
    expect(allSame(b) && liveCount(b[0]) === 4).toBe(true);
    const arrive = a.findIndex((g) => liveIn(g, { x0: 12, y0: 12, x1: 17, y1: 17 }) !== 4 || !sameBlock(g));
    expect(arrive).toBeGreaterThan(20);
    for (let t = 0; t < arrive; t++) expect(sameBlock(a[t])).toBe(true);
    expect(a.slice(arrive).some((g) => liveIn(g, blk) !== 4 || !sameBlock(g))).toBe(true);
    function sameBlock(g: LifeGrid) { return [[14, 14], [15, 14], [14, 15], [15, 15]].every(([x, y]) => g.cells[y * p.w + x] === 1) && liveIn(g, blk) === 4; }
  });
  it('systems-blood: on the 16 × 16 torus the glider is back at generation 64', () => {
    const h = histA(P('biologic-systems-blood'), 64);
    expect(sameGrid(h[64], h[0])).toBe(true);
    expect(sameGrid(h[32], h[0])).toBe(false);
  });
  it('systems-skin: dead edge and joined edges differ at generation 1', () => {
    const p = P('biologic-systems-skin');
    expect(sameGrid(histA(p, 0)[0], histB(p, 0)[0])).toBe(true);
    expect(sameGrid(histA(p, 1)[1], histB(p, 1)[1])).toBe(false);
  });
  it('systems-reproductive: one run, group counts differ between 2 × 2 and 4 × 4', () => {
    const g = histA(P('biologic-systems-reproductive'), 0)[0];
    expect(groupsOccupied(g, 2)).not.toBe(groupsOccupied(g, 4));
  });
  it('senses-eye: 3 live cells; 2 coarse pixels in both phases, different pixels', () => {
    const h = histA(P('biologic-senses-eye'), 10);
    expect(h.every((g) => liveCount(g) === 3 && groupsOccupied(g, 2) === 2)).toBe(true);
    const px = (g: LifeGrid) => { const s: string[] = []; for (let i = 0; i < g.cells.length; i++) if (g.cells[i]) s.push(`${Math.floor((i % g.w) / 2)},${Math.floor(i / g.w / 2)}`); return [...new Set(s)].sort().join(';'); };
    expect(px(h[0])).not.toBe(px(h[1]));
  });
  it('senses-colour: at generation 0 the right (densest) band has the most cells', () => {
    const p = P('biologic-senses-colour'), g = histA(p, 0)[0], [l, m, r] = p.regions!.map((x) => liveIn(g, x.rect));
    expect(r).toBeGreaterThan(m); expect(m).toBeGreaterThan(l);
  });
  it('senses-hearing: B starts with more; at 100 still more, but less than proportionally', () => {
    const p = P('biologic-senses-hearing'), a = histA(p, 100), b = histB(p, 100);
    expect(liveCount(b[0])).toBeGreaterThan(liveCount(a[0]));
    expect(liveCount(b[100])).toBeGreaterThan(liveCount(a[100]));
    expect([liveCount(a[0]), liveCount(b[0]), liveCount(a[100]), liveCount(b[100])]).toEqual([37, 122, 0, 6]);
  });
  it('senses-ecg: the glider enters the left window first, the right window later', () => {
    const p = P('biologic-senses-ecg'), h = histA(p, 140), [L, R] = p.compare!.windows!;
    const fl = h.findIndex((g) => liveIn(g, L) > 0), fr = h.findIndex((g) => liveIn(g, R) > 0);
    expect(fl).toBe(0); expect(fr).toBeGreaterThan(fl);
  });
  it('imaging-tissue: open glider unchanged; through blocks the boards differ from contact on', () => {
    const p = P('biologic-imaging-tissue'), a = histA(p, 150), b = histB(p, 150);
    for (let t = 0; t <= 80; t += 4) expect(sameGrid(b[t], shifted(b[0], t / 4, t / 4))).toBe(true);
    const blocks = place(place(place(makeGrid(p.w, p.h), PATTERNS.block, 12, 12), PATTERNS.block, 18, 18), PATTERNS.block, 24, 24);
    const union = (g: LifeGrid) => { const o = makeGrid(p.w, p.h); for (let i = 0; i < o.cells.length; i++) o.cells[i] = g.cells[i] | blocks.cells[i]; return o; };
    const first = a.findIndex((g, t) => !sameGrid(g, union(b[t])));
    expect(first).toBeGreaterThan(0);
    for (let t = first; t <= 150; t++) expect(sameGrid(a[t], union(b[t])), `gen ${t}`).toBe(false);
  });
  it('imaging-microscope: 12 still cells; 12 groups at 1 × 1, 3 at 3 × 3', () => {
    const h = histA(P('biologic-imaging-microscope'), 20);
    expect(allSame(h) && liveCount(h[0]) === 12).toBe(true);
    expect(groupsOccupied(h[0], 1)).toBe(12);
    expect(groupsOccupied(h[0], 3)).toBe(3);
  });
  it('imaging-xray: nothing beyond the wall; without it the glider passes', () => {
    const p = P('biologic-imaging-xray'), beyond = { x0: 15, y0: 0, x1: p.w - 1, y1: p.h - 1 };
    expect(histA(p, 200).every((g) => liveIn(g, beyond) === 0)).toBe(true);
    expect(histB(p, 200).some((g) => liveIn(g, beyond) > 0)).toBe(true);
  });
  it('imaging-ultrasound: by generation 60 the board no longer changes, with a remnant left', () => {
    const h = histA(P('biologic-imaging-ultrasound'), 120);
    for (let t = 60; t < 120; t++) expect(sameGrid(h[t], h[60])).toBe(true);
    expect(liveCount(h[60])).toBe(4);
  });
  it('imaging-mri: every 2nd generation equals the start; generation 1 does not', () => {
    const h = histA(P('biologic-imaging-mri'), 20);
    for (let t = 0; t <= 20; t += 2) expect(sameGrid(h[t], h[0])).toBe(true);
    expect(sameGrid(h[1], h[0])).toBe(false);
    expect(P('biologic-imaging-mri').compare!.sampleEvery).toBe(2);
  });
  it('imaging-compare: board B is the same run (spacing only)', () => {
    const p = P('biologic-imaging-compare');
    expect(p.compare!.sameRun && p.compare!.spreadB === 3).toBe(true);
  });
  it('journey: regions take the glider in order, never all three at once', () => {
    const p = P('biologic-journey'), h = histA(p, 140), R = p.regions!.map((r) => r.rect);
    expect(liveIn(h[0], R[0])).toBe(5);
    const first = R.map((r) => h.findIndex((g) => liveIn(g, r) > 0));
    expect(first[0]).toBe(0); expect(first[1]).toBeGreaterThan(first[0]); expect(first[2]).toBeGreaterThan(first[1]);
    expect(h.every((g) => R.filter((r) => liveIn(g, r) > 0).length <= 2)).toBe(true);
  });
  it('division: T-tetromino → traffic light (12 cells, period 2) from generation 10', () => {
    const h = histA(P('biologic-division'), 20);
    for (let t = 10; t <= 20; t++) expect(liveCount(h[t])).toBe(12);
    expect(sameGrid(h[12], h[10]) && !sameGrid(h[11], h[10])).toBe(true);
  });
  it('coverage: the masked part holds 10 unchanging cells; the visible blinker flips', () => {
    const p = P('biologic-coverage'), h = histA(p, 20);
    expect(h.every((g) => liveIn(g, p.mask!) === 10)).toBe(true);
    expect(h.every((g) => sameGrid(maskOf(g), maskOf(h[0])))).toBe(true);
    expect(sameGrid(h[1], h[0])).toBe(false);
    function maskOf(g: LifeGrid) { const o = makeGrid(g.w, g.h); for (let y = p.mask!.y0; y <= p.mask!.y1; y++) for (let x = p.mask!.x0; x <= p.mask!.x1; x++) o.cells[y * g.w + x] = g.cells[y * g.w + x]; return o; }
  });
});

/** the body preset's two patches, separately (same construction as its start) */
function seedPatch(p: LifePreset, s: number, side: 'left' | 'right'): LifeGrid {
  return side === 'left' ? seededGrid(p.w, p.h, s, 0.4, { x0: 2, y0: 6, x1: 11, y1: 17 }) : seededGrid(p.w, p.h, s + 1, 0.4, { x0: 28, y0: 6, x1: 37, y1: 17 });
}
