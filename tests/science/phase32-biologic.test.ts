/** Phase 32, Stage 8 — biologic: anatomy coverage, heart → vessel → blood cell journey, cell division in 3D. */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ANIMALS, LIFE_STRUCTURES } from '@/modes/biologic/zoom/lifeZoom';
import { SYSTEMS, SYSTEM_OF, anatomyCoverage, countStatus, coverageGrid, resolutionLimits } from '@/modes/biologic/p32/coverage';
import {
  HEART_PARTS, JOURNEY, LOOPS, NHLBI_PATH, Z_RANGE, cellsAcrossVessel, lengthLabel, loopOf, partState, pathIndex, scaleBar, stepAtZ, transition, viewWidth, zOf,
} from '@/modes/biologic/p32/journey';
import { SHAPES } from '@/modes/biologic/p32/journeyShapes';
import { STAGE_IDS, cellGeometry, checkpointOutcome, drawnChromosomeCount, maxStageIndex, stagesFor, tissueStrip } from '@/modes/biologic/p32/divisionGeometry';
import { mitosisStages } from '@/modes/sim/biology/divisionModel';

describe('anatomy coverage', () => {
  const items = anatomyCoverage();
  it('files every life-zoom structure under a system (no silent "Other" fallback)', () => {
    for (const s of LIFE_STRUCTURES) if (s.level !== 'body') expect(SYSTEM_OF[s.structure], s.structure).toBeDefined();
  });
  it('covers every named structure of the 8 animals once, plus the human skeleton mesh', () => {
    expect(items.length).toBe(LIFE_STRUCTURES.filter((s) => s.level !== 'body').length + 1);
    expect(new Set(items.map((i) => `${i.animal}:${i.structure}`)).size).toBe(items.length);
  });
  it('3D "present" only for human BodyParts3D organs; never for another species', () => {
    const present = items.filter((i) => i.status === 'present');
    expect(present.every((i) => i.animal === 'human')).toBe(true);
    expect(present.map((i) => i.structure).sort()).toEqual(['brain', 'heart', 'kidney', 'large-intestine', 'liver', 'lungs', 'skeleton', 'small-intestine', 'stomach']);
    for (const a of ANIMALS.filter((x) => x.id !== 'human')) expect(countStatus(items.filter((i) => i.animal === a.id)).present).toBe(0);
  });
  it('schematic = drawn at a quoted size; missing = no drawable size', () => {
    for (const i of items) {
      const s = LIFE_STRUCTURES.find((x) => x.id === i.zoomId);
      if (i.status === 'schematic') expect(s?.draw).toBeTruthy();
      if (i.status === 'missing') expect(s?.draw).toBeNull();
    }
    const human = countStatus(items.filter((i) => i.animal === 'human'));
    expect(human.missing).toBeGreaterThan(0);
  });
  it('grid totals add up and empty systems are listed', () => {
    const g = coverageGrid(items);
    expect(g).toHaveLength(8);
    const sum = g.reduce((t, r) => t + r.totals.present + r.totals.schematic + r.totals.missing, 0);
    expect(sum).toBe(items.length);
    for (const r of g) for (const s of r.none) expect(r.cells[s]).toHaveLength(0);
    expect(SYSTEMS).toHaveLength(12);
    expect(g.find((r) => r.animal === 'celegans')!.none).toContain('Lymphatic');
  });
  it('states resolution limits with computed triangle counts', () => {
    const l = resolutionLimits();
    expect(l.length).toBeGreaterThanOrEqual(4);
    expect(l.join(' ')).toMatch(/one species only/);
    expect(l[1]).toMatch(/\d[\d,]* to \d[\d,]* triangles/);
  });
});

describe('heart → vessel → blood cell journey', () => {
  it('uses the sizes held in the app, largest first', () => {
    expect(JOURNEY.map((s) => s.id)).toEqual(['heart', 'vessel', 'cell']);
    expect(JOURNEY[0].sizeM).toBeCloseTo(0.1157, 4);         // BodyParts3D heart, largest extent
    expect(JOURNEY[1].sizeM).toBeCloseTo(0.0309, 6);         // Hager 2002 ascending aorta
    expect(JOURNEY[2].sizeM).toBeCloseTo(Math.sqrt(7e-6 * 8e-6), 12); // DOE 7–8 µm, geometric middle
    expect(JOURNEY[1].source).toBe('hager-2002-aorta');
    expect(JOURNEY[2].source).toBe('doe-scale-of-things-2006');
  });
  it('honest scale transitions', () => {
    const a = transition(JOURNEY[0], JOURNEY[1]), b = transition(JOURNEY[1], JOURNEY[2]);
    expect(a.ratio).toBeCloseTo(0.1157 / 0.0309, 3);
    expect(b.decades).toBeCloseTo(Math.log10(0.0309 / 7.483e-6), 2);
    expect(b.decades).toBeGreaterThan(3.5);
    expect(Math.round(cellsAcrossVessel())).toBe(Math.round(0.0309 / Math.sqrt(56e-12)));
  });
  it('scale bar is 1, 2 or 5 × 10^k metres and at most 30 % of the view', () => {
    for (const s of JOURNEY) {
      const w = viewWidth(s.sizeM), b = scaleBar(w);
      const mant = b.metres / 10 ** Math.floor(Math.log10(b.metres) + 1e-9);
      expect([1, 2, 5].some((m) => Math.abs(mant - m) < 1e-6)).toBe(true);
      expect(b.frac).toBeLessThanOrEqual(0.3 + 1e-9);
      expect(b.frac).toBeGreaterThan(0.06);
    }
    expect(scaleBar(viewWidth(JOURNEY[0].sizeM)).label).toBe('5 cm');
    expect(scaleBar(viewWidth(JOURNEY[2].sizeM)).label).toBe('2 µm');
    expect(lengthLabel(0.05)).toBe('5 cm');
  });
  it('the continuous zoom picks the nearest step; ends are the heart and the cell', () => {
    expect(stepAtZ(Z_RANGE[1]).id).toBe('heart');
    expect(stepAtZ(Z_RANGE[0]).id).toBe('cell');
    expect(stepAtZ(zOf(JOURNEY[1])).id).toBe('vessel');
    expect(Z_RANGE[0]).toBeLessThan(Z_RANGE[1]);
  });
  it('parts follow NHLBI’s path; loops split it without overlap', () => {
    expect(NHLBI_PATH[0]).toBe('vena cava');
    expect(NHLBI_PATH[NHLBI_PATH.length - 1]).toBe('aorta');
    for (const p of HEART_PARTS) expect(SHAPES[p.id], p.id).toBeDefined();
    for (const p of HEART_PARTS) if (p.pathName) expect(NHLBI_PATH).toContain(p.pathName);
    const both = LOOPS.pulmonary.filter((x) => LOOPS.systemic.includes(x));
    expect(both).toEqual([]);
    expect(loopOf('rv')).toBe('pulmonary');
    expect(loopOf('lv')).toBe('systemic');
    expect(loopOf('mitral')).toBeNull();
    expect(pathIndex('ra')).toBe(2);
    expect(pathIndex('aorta')).toBe(9);
    expect(pathIndex('tricuspid')).toBeNull();
  });
  it('select / isolate / ghost / hide', () => {
    const none = new Set<string>();
    expect(partState('ra', null, 'isolate', none)).toBe('solid');
    expect(partState('ra', 'lv', 'all', none)).toBe('solid');
    expect(partState('ra', 'lv', 'isolate', none)).toBe('hidden');
    expect(partState('ra', 'lv', 'ghost', none)).toBe('ghost');
    expect(partState('lv', 'lv', 'ghost', none)).toBe('solid');
    expect(partState('lv', 'lv', 'all', new Set(['lv']))).toBe('hidden');
  });
});

describe('cell division in 3D', () => {
  it('uses the existing mitosis model’s stages', () => {
    expect(STAGE_IDS).toEqual(mitosisStages(2).map((s) => s.id));
    expect(stagesFor(23)[4].counts.chromosomesPerCell).toBe(92);
  });
  it('drawn chromosome count matches the model at every stage', () => {
    for (const pairs of [1, 2, 4]) STAGE_IDS.forEach((id, i) => {
      const g = cellGeometry(id, pairs), c = mitosisStages(pairs)[i].counts;
      expect(g.chromatids).toHaveLength(4 * pairs);
      const perCell = drawnChromosomeCount(g) / (id === 'cytokinesis' ? 2 : 1);
      expect(perCell, `${id} pairs ${pairs}`).toBe(c.chromosomesPerCell);
      expect(g.cells.length).toBe(c.cells);
      if (c.nucleiPerCell === 0) expect(g.nuclei).toHaveLength(0);
    });
  });
  it('stages change the geometry: condensation, the plate, separation', () => {
    const inter = cellGeometry('interphase', 2), pro = cellGeometry('prophase', 2), meta = cellGeometry('metaphase', 2), ana = cellGeometry('anaphase', 2);
    expect(Math.max(...inter.chromatids.map((c) => c.radius))).toBeLessThan(Math.min(...pro.chromatids.map((c) => c.radius)));
    expect(Math.min(...inter.chromatids.map((c) => c.length))).toBeGreaterThan(Math.max(...pro.chromatids.map((c) => c.length)) * 0.9);
    expect(meta.plate).toBe(true);
    for (const c of meta.chromatids) expect(Math.abs(c.x)).toBeLessThan(0.1);
    for (let i = 0; i < 4; i++) {
      const [a, b] = ana.chromatids.filter((c) => c.chrom === i);
      expect(Math.sign(a.x)).toBe(-Math.sign(b.x));
      expect(a.side).toBe(-b.side);
    }
    expect(cellGeometry('metaphase', 2)).toEqual(meta);   // deterministic
  });
  it('checkpoint illustration follows the concept text and predicts nothing', () => {
    expect(checkpointOutcome('healthy', false).halted).toBe(false);
    const h = checkpointOutcome('healthy', true), a = checkpointOutcome('affected', true);
    expect(h.halted).toBe(true);
    expect(h.outcome).toMatch(/apoptosis/);
    expect(maxStageIndex('healthy', true)).toBe(0);
    expect(maxStageIndex('affected', true)).toBe(STAGE_IDS.length - 1);
    expect(a.damagedDaughters).toBe(2);
    expect(tissueStrip('healthy', true)).toContain('removed');
    expect(tissueStrip('affected', true).filter((x) => x === 'damaged')).toHaveLength(2);
    expect(tissueStrip('affected', false).every((x) => x === 'ok')).toBe(true);
    expect(`${h.outcome} ${a.outcome}`).not.toMatch(/%|risk|probab|patient|diagnos/i);
  });
});

describe('new biologic Phase 32 files', () => {
  const dir = join(__dirname, '../../src/modes/biologic/p32');
  const files = readdirSync(dir).filter((f) => /\.tsx?$/.test(f));
  it('store and send nothing', () => {
    for (const f of files) expect(readFileSync(join(dir, f), 'utf8'), f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
  });
  it('load no model files (procedural geometry only) and link the Game of Life experiment', () => {
    const all = files.map((f) => readFileSync(join(dir, f), 'utf8')).join('\n');
    expect(all).not.toMatch(/useGLTF|useLoader|GLTFLoader/);
    expect(all).toMatch(/#\/sim\/game-of-life\?p=biologic/);
    expect(all).toMatch(/data-testid="biologic-p32-scene"/);
  });
});
