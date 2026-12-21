/** Phase 32, Stage 7 (dimensions: interpretations, extra, multiverse): measurement-chain, compact-dimension, testability-map. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { getConcept, KNOWLEDGE_SOURCES } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import { SPECS } from '@/modes/sim/frontier/specs';
import { conceptSentences, countIn, findStatement, sentences, wordNumber } from '@/modes/sim/frontier/registryText';
import {
  BOX_PARTS, FRIEND_RECORDS, INTERPS, LAST_STAGE, accessCount, assignment, branchCount, branchRecords, branchWeight, canAccess, catRun,
  decayProbability, drawOutcome, pathPrefixes, splitAmplitudes,
} from '@/modes/sim/frontier/measurementModel';
import { THEORY_IDS, apparentDiameter, looksLike, scaleRatio, searchesFrom, theoryCount, walk, windowLength } from '@/modes/sim/frontier/compactModel';
import { CLAIMS, OBSERVATIONS, counts, nucleate, poisson, radius } from '@/modes/sim/frontier/testabilityModel';
import { mulberry32 } from '@/core/simulation/random';

const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);

describe('registry text helpers', () => {
  it('split sentences without breaking decimals, and read number words', () => {
    expect(sentences('A is 0.8 cm. B follows! C?')).toEqual(['A is 0.8 cm.', 'B follows!', 'C?']);
    expect(wordNumber('Eleven')).toBe(11);
    expect(countIn('into one five-dimensional space-time', /one (\w+)-dimensional/)).toBe(5);
    expect(countIn(undefined, /x/)).toBeUndefined();
    const c = getConcept('quantum-measurement-problem')!;
    expect(conceptSentences(c).length).toBeGreaterThan(5);
    expect(findStatement(c, /no such words here zz/)).toBeUndefined();
  });
});

describe('measurement-chain model', () => {
  it('splitter amplitudes square to R and 1 − R', () => {
    for (const R of [0, 0.2, 0.5, 0.8, 1]) {
      const { a, b } = splitAmplitudes(R);
      expect(a * a + b * b).toBeCloseTo(1, 12);
      expect(a * a).toBeCloseTo(R, 12);
    }
    expect(splitAmplitudes(0.5).a).toBeCloseTo(Math.SQRT1_2, 12);
  });
  it('the formalism keeps both terms to the end; only the last stage is unresolved', () => {
    expect(assignment(0, 0.5).components).toHaveLength(1);
    for (let s = 1; s <= LAST_STAGE; s++) {
      const a = assignment(s, 0.5);
      expect(a.components).toHaveLength(2);
      expect(a.components.reduce((x, c) => x + c.prob, 0)).toBeCloseTo(1, 12);
      expect(a.unresolved).toBe(s === LAST_STAGE);
      expect(a.macroscopic).toBe(s >= 3);
    }
    expect(assignment(4, 1).components).toHaveLength(1); // R = 1: path B carries nothing
  });
  it('seeded draws are reproducible and follow R', () => {
    expect(drawOutcome(42, 0.5)).toBe(drawOutcome(42, 0.5));
    expect(drawOutcome(42, 1)).toBe('A');
    expect(drawOutcome(42, 0)).toBe('B');
    let a = 0; for (let s = 0; s < 4000; s++) if (drawOutcome(s * 7919 + 1, 0.3) === 'A') a++;
    expect(a / 4000).toBeGreaterThan(0.27); expect(a / 4000).toBeLessThan(0.33);
  });
  it('branching: 2ⁿ records, weights sum to 1, paths are prefixes', () => {
    for (let n = 1; n <= 4; n++) {
      const recs = branchRecords(n);
      expect(recs).toHaveLength(branchCount(n));
      expect(new Set(recs).size).toBe(2 ** n);
      expect(recs.reduce((s, r) => s + branchWeight(r, 0.3), 0)).toBeCloseTo(1, 12);
    }
    expect(branchRecords(2)).toEqual(['AA', 'AB', 'BA', 'BB']);
    expect(branchWeight('AB', 0.8)).toBeCloseTo(0.16, 12);
    expect(pathPrefixes('ABA')).toEqual(['', 'A', 'AB', 'ABA']);
  });
  it('decay probability: ½ at one half-life, limits 0 and 1; the cat run is seeded', () => {
    expect(decayProbability(60, 60)).toBeCloseTo(0.5, 12);
    expect(decayProbability(0, 60)).toBe(0);
    expect(decayProbability(120, 60)).toBeCloseTo(0.75, 12);
    expect(catRun(5, 60, 60)).toEqual(catRun(5, 60, 60));
    expect(catRun(5, 0, 60).decayed).toBe(false);
    expect(BOX_PARTS.map((p) => p.id)).toEqual(['box', 'flask', 'hammer', 'detector', 'atom']);
  });
  it("Wigner's friend: who can read which record", () => {
    expect(accessCount('friend', false)).toBe(3);
    expect(accessCount('wigner', false)).toBe(1);
    expect(accessCount('wigner', true)).toBe(2);
    expect(canAccess('wigner', 'notebook', true)).toBe(false);
    expect(canAccess('friend', 'lab-state', true)).toBe(false);
    expect(FRIEND_RECORDS).toHaveLength(5);
  });
  it('every overlay finds its account on its concept page; decoherence is labelled not an interpretation', () => {
    for (const i of INTERPS) expect(findStatement(getConcept(i.concept), i.find), i.id).toBeTruthy();
    expect(INTERPS.filter((i) => !i.interpretation).map((i) => i.id)).toEqual(['decoherence']);
    const tests = (id: string) => INTERPS.find((i) => i.id === id)!.test.flatMap((x) => (findStatement(getConcept(x.concept), x.find) ? [x] : []));
    expect(tests('collapse').length).toBe(2);
    expect(tests('copenhagen').length).toBe(0); // the page states none: the view shows "no claim"
    expect(tests('many-worlds').length).toBe(1);
  });
});

describe('compact-dimension model', () => {
  it('zoom: a line from far away, a tube close up', () => {
    expect(windowLength(0)).toBe(1e6);
    expect(apparentDiameter(6)).toBeCloseTo(1 / Math.PI, 12);
    expect(looksLike(0)).toBe('a line');
    expect(looksLike(6)).toBe('a tube');
    expect(apparentDiameter(3) / apparentDiameter(2)).toBeCloseTo(10, 9);
  });
  it('walking: along at 0°, wraps at 90°', () => {
    expect(walk(3, 0).wraps).toBeCloseTo(0, 12);
    expect(walk(3, 0).along).toBeCloseTo(3, 12);
    expect(walk(2.5, 90).wraps).toBeCloseTo(2.5, 12);
    expect(walk(2.5, 90).angle).toBeCloseTo(Math.PI, 9);
    expect(walk(2, 30).wraps).toBeCloseTo(1, 12);
  });
  it('coordinate counts are read from the concept pages', () => {
    const kk = getConcept('kaluza-klein-and-extra-dimensions'), st = getConcept('string-theory-and-m-theory');
    const by = Object.fromEntries(THEORY_IDS.map((id) => [id, theoryCount(id, kk, st)]));
    expect([by.everyday.total, by.everyday.space, by.everyday.time, by.everyday.compact]).toEqual([4, 3, 1, 0]);
    expect([by['kaluza-klein'].total, by['kaluza-klein'].compact]).toEqual([5, 1]);
    expect([by.superstring.total, by.superstring.space, by.superstring.time, by.superstring.compact]).toEqual([10, 3, 1, 6]);
    expect(by['m-theory'].total).toBe(11);
    expect(by['m-theory'].space).toBeUndefined();
    for (const id of THEORY_IDS) expect(by[id].sentence, id).toBeTruthy();
    expect(theoryCount('m-theory', undefined, undefined).total).toBeUndefined();
  });
  it('searches come from the evidence on the searches page; only stated lengths are drawn', () => {
    const list = searchesFrom(getConcept('searches-for-extra-dimensions'));
    expect(list.length).toBeGreaterThanOrEqual(3);
    const torsion = list.find((s) => /inverse-square/.test(s.text))!;
    expect(torsion.scaleUm).toBe(52);
    expect(torsion.scaleText).toBe('52 μm');
    expect(list.filter((s) => s.scaleUm !== null)).toHaveLength(1);
    expect(list.some((s) => s.energyTeV === 9)).toBe(true);
    expect(scaleRatio(104, 52)).toBe(2);
    expect(searchesFrom(undefined)).toEqual([]);
  });
});

describe('testability-map model', () => {
  it('poisson sampler: mean close to the rate, zero for zero', () => {
    const r = mulberry32(1);
    let s = 0; for (let i = 0; i < 5000; i++) s += poisson(2, r);
    expect(s / 5000).toBeGreaterThan(1.9); expect(s / 5000).toBeLessThan(2.1);
    expect(poisson(0, r)).toBe(0);
  });
  it('bubbles: seeded, ours at the centre, none nucleates inside another', () => {
    const a = nucleate(9, 0.5, 3), b = nucleate(9, 0.5, 3);
    expect(a).toEqual(b);
    expect(a[0]).toMatchObject({ x: 0, y: 0, z: 0, tn: 0 });
    for (const x of a.slice(1)) for (const y of a) if (y.tn < x.tn) expect(Math.hypot(x.x - y.x, x.y - y.y, x.z - y.z)).toBeGreaterThanOrEqual(radius(y, x.tn, 3));
    expect(nucleate(9, 0, 3)).toHaveLength(1);
    expect(nucleate(9, 1.5, 3).length).toBeGreaterThan(a.length);
  });
  it('radius saturates at 1/H; counts are consistent', () => {
    const b = { id: 0, x: 0, y: 0, z: 0, tn: 0 };
    expect(radius(b, 0, 2)).toBe(0);
    expect(radius(b, 100, 2)).toBeCloseTo(0.5, 9);
    const bs = nucleate(3, 1, 3);
    const c = counts(bs, 10, 3, 0.3);
    expect(c.inObservable).toBeLessThanOrEqual(c.collidingWithOurs);
    expect(c.collidingWithOurs).toBeLessThan(c.total);
    expect(counts(bs, 10, 3, 1).inObservable).toBe(c.collidingWithOurs);
    expect(c.observableRadius).toBeCloseTo(0.3 * c.ourRadius, 12);
  });
  it('every observation rests on a concept-page sentence; two tell nothing apart', () => {
    for (const o of OBSERVATIONS) {
      expect(findStatement(getConcept(o.concept), o.find), o.id).toBeTruthy();
      for (const id of o.bearsOn) expect(CLAIMS.some((c) => c.id === id)).toBe(true);
    }
    expect(OBSERVATIONS.filter((o) => o.bearsOn.length === 0).map((o) => o.id)).toEqual(['ordinary', 'measure']);
    for (const c of CLAIMS) expect(getConcept(c.concept), c.id).toBeTruthy();
  });
});

describe('frontier specs and views', () => {
  const views: Record<string, { file: string; dos: string[] }> = {
    'measurement-chain': { file: 'MeasurementChainView.tsx', dos: ['chain', 'overlay', 'branch', 'box', 'friend'] },
    'compact-dimension': { file: 'CompactDimensionView.tsx', dos: ['zoom', 'count', 'search'] },
    'testability-map': { file: 'TestabilityMapView.tsx', dos: ['bubbles', 'test'] },
  };
  it('three specs with loaders, real concepts and resolvable sources', () => {
    expect(SPECS.map((s) => s.slug)).toEqual(Object.keys(views));
    for (const s of SPECS) {
      expect(s.load, s.slug).toBeDefined();
      expect(s.limitations.length).toBeGreaterThan(0);
      for (const c of s.concepts) expect(getConcept(c), `${s.slug} → ${c}`).toBeTruthy();
      for (const id of s.sources) expect(SOURCE_IDS.has(id), `${s.slug} → ${id}`).toBe(true);
    }
  });
  it('each view holds its do values, a scene test id and no storage or network calls', () => {
    for (const [slug, v] of Object.entries(views)) {
      const code = readFileSync(`src/modes/sim/frontier/${v.file}`, 'utf8');
      for (const d of v.dos) expect(code, `${slug} do=${d}`).toContain(`'${d}'`);
      expect(code).toContain(`data-testid="${slug}-scene"`);
      expect(code).toContain("q.str('do'");
      expect(code).toMatch(/lazy\(\(\) => import\('\.\/\w+3D'\)\)/);
    }
    for (const f of ['MeasurementChainView.tsx', 'MeasurementChain3D.tsx', 'CompactDimensionView.tsx', 'CompactDimension3D.tsx', 'TestabilityMapView.tsx', 'TestabilityMap3D.tsx', 'FromConcept.tsx', 'registryText.ts', 'measurementModel.ts', 'compactModel.ts', 'testabilityModel.ts']) {
      const code = readFileSync(`src/modes/sim/frontier/${f}`, 'utf8');
      expect(code, f).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|console\./);
    }
  });
});
