/**
 * Expansion T-C2 — cell-biology simulations. Stage sequences and c/n counts, crossing over and assortment,
 * cell-cycle checkpoints and asynchronous-population fractions, replication forks and Meselson–Stahl, respiration
 * bookkeeping; plus the spec list (slugs, fidelity, sources resolve, loaders present).
 */
import { describe, expect, it } from 'vitest';
import {
  afterMeiosisI, assortmentCombinations, bivalents, gametes, isRecombinant, maternalFraction, meiosisStages, mitosisStages, planMeiosis, splitSegments,
} from '@/modes/sim/biology/divisionModel';
import {
  ageFraction, asynchronousFractions, checkpointAges, cycleLength, DEFAULT_DURATIONS, dnaContent, initialCell, phaseAt, stepCell, timeShares,
} from '@/modes/sim/biology/cellCycleModel';
import {
  bubbles, completionTimeEven, evenOrigins, fractionReplicated, meselsonStahl, okazakiFragments, primers, simulateSemiconservative,
} from '@/modes/sim/biology/replicationModel';
import { carbonAtoms, carriersMade, NET_PRODUCTS, NET_REACTANTS, sideAtoms, STAGES, tallyThrough } from '@/modes/sim/biology/respirationModel';
import { SPECS } from '@/modes/sim/biology/specs';
import { SOURCES } from '@/shared/sources/sources';

describe('mitosis stages and counts', () => {
  const st = mitosisStages(3);
  it('follows interphase → prophase → prometaphase → metaphase → anaphase → telophase → cytokinesis', () => {
    expect(st.map((s) => s.id)).toEqual(['interphase', 'prophase', 'prometaphase', 'metaphase', 'anaphase', 'telophase', 'cytokinesis']);
  });
  it('2n = 6: 6 chromosomes / 12 chromatids / 4C until anaphase, 12 chromosomes in anaphase, two 2n 2C daughters', () => {
    const by = Object.fromEntries(st.map((s) => [s.id, s.counts]));
    for (const id of ['interphase', 'prophase', 'prometaphase', 'metaphase']) {
      expect(by[id]).toMatchObject({ cells: 1, chromosomesPerCell: 6, chromatidsPerCell: 12, dnaC: 4, setsPerGroup: 2 });
    }
    expect(by.anaphase).toMatchObject({ cells: 1, chromosomesPerCell: 12, chromatidsPerCell: 12, dnaC: 4 });
    expect(by.telophase).toMatchObject({ cells: 1, nucleiPerCell: 2 });
    expect(by.cytokinesis).toMatchObject({ cells: 2, chromosomesPerCell: 6, chromatidsPerCell: 6, dnaC: 2, setsPerGroup: 2 });
  });
  it('total DNA is conserved (cells × C = 4C throughout)', () => {
    for (const s of st) expect(s.counts.cells * s.counts.dnaC).toBe(4);
  });
  it('human numbers: daughters have 46 chromosomes (23 pairs)', () => {
    expect(mitosisStages(23).at(-1)!.counts.chromosomesPerCell).toBe(46);
  });
});

describe('meiosis stages and counts', () => {
  const n = 3;
  const st = meiosisStages(n);
  const by = Object.fromEntries(st.map((s) => [s.id, s.counts]));
  it('meiosis I then meiosis II in order', () => {
    expect(st.map((s) => s.id)).toEqual(['interphase', 'prophase-1', 'prometaphase-1', 'metaphase-1', 'anaphase-1', 'telophase-1',
      'prophase-2', 'prometaphase-2', 'metaphase-2', 'anaphase-2', 'telophase-2']);
  });
  it('ploidy halves at meiosis I; sister chromatids separate only at anaphase II', () => {
    expect(by['metaphase-1']).toMatchObject({ cells: 1, chromosomesPerCell: 6, chromatidsPerCell: 12, dnaC: 4, setsPerGroup: 2 });
    expect(by['anaphase-1']).toMatchObject({ chromosomesPerCell: 6, chromatidsPerCell: 12 });
    expect(by['telophase-1']).toMatchObject({ cells: 2, chromosomesPerCell: 3, chromatidsPerCell: 6, dnaC: 2, setsPerGroup: 1 });
    expect(by['metaphase-2']).toMatchObject({ cells: 2, chromosomesPerCell: 3, chromatidsPerCell: 6 });
    expect(by['anaphase-2']).toMatchObject({ cells: 2, chromosomesPerCell: 6, chromatidsPerCell: 6 });
    expect(by['telophase-2']).toMatchObject({ cells: 4, chromosomesPerCell: 3, chromatidsPerCell: 3, dnaC: 1, setsPerGroup: 1 });
  });
  it('total DNA conserved: cells × C = 4C at every stage', () => {
    for (const s of st) expect(s.counts.cells * s.counts.dnaC).toBe(4);
  });
  it('human gametes have 23 chromosomes; 2^23 = 8,388,608 assortment combinations', () => {
    expect(meiosisStages(23).at(-1)!.counts.chromosomesPerCell).toBe(23);
    expect(assortmentCombinations(23)).toBe(8_388_608);
  });
});

describe('chromatid genetics', () => {
  it('splitSegments cuts a segment at x', () => {
    expect(splitSegments([{ from: 0, to: 1, origin: 'M' }], 0.4)).toEqual([[{ from: 0, to: 0.4, origin: 'M' }], [{ from: 0.4, to: 1, origin: 'M' }]]);
  });
  it('no crossing over: every gamete chromatid is wholly maternal or wholly paternal, one per pair', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const g = gametes(planMeiosis(4, seed, false));
      expect(g).toHaveLength(4);
      for (const cell of g) {
        expect(cell.map((c) => c.pair).sort()).toEqual([0, 1, 2, 3]);
        for (const c of cell) expect(isRecombinant(c)).toBe(false);
      }
    }
  });
  it('one crossover per pair: exactly 2 of the 4 chromatids of each bivalent are recombinant, and parental material is conserved', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const plan = planMeiosis(3, seed, true);
      for (const b of bivalents(plan)) {
        const all = [...b.maternal.sisters, ...b.paternal.sisters];
        expect(all.filter(isRecombinant)).toHaveLength(2);
        expect(all.reduce((a, c) => a + maternalFraction(c), 0)).toBeCloseTo(2, 12);
      }
      // the four gametes together still hold every chromatid of each pair once
      const g = gametes(plan);
      for (let k = 0; k < 3; k++) expect(g.reduce((a, cell) => a + maternalFraction(cell[k]), 0)).toBeCloseTo(2, 12);
    }
  });
  it('meiosis I sends one homologue of each pair to each cell', () => {
    const [A, B] = afterMeiosisI(planMeiosis(5, 7, false));
    for (let k = 0; k < 5; k++) expect(new Set([A[k].homolog, B[k].homolog])).toEqual(new Set(['M', 'P']));
  });
  it('random orientation reaches all 2^n combinations (n = 3, seeded)', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) seen.add(planMeiosis(3, seed, false).orientI.map((b) => (b ? 'M' : 'P')).join(''));
    expect(seen.size).toBe(assortmentCombinations(3));
  });
});

describe('cell cycle', () => {
  const d = DEFAULT_DURATIONS;
  it('DNA content: 2C in G1, 3C mid-S, 4C in G2 and M', () => {
    expect(dnaContent(0, d)).toBe(2);
    expect(dnaContent(d.G1 + d.S / 2, d)).toBeCloseTo(3, 12);
    expect(dnaContent(d.G1 + d.S + 0.1, d)).toBe(4);
    expect(phaseAt(cycleLength(d) - 0.01, d).phase).toBe('M');
  });
  it('no blocks: a cell divides once per cycle length', () => {
    let s = initialCell();
    for (let i = 0; i < 24 * 10; i++) s = stepCell(s, 0.25, d, { dnaDamage: false, unattachedChromosome: false });
    expect(s.divisions).toBe(Math.floor((24 * 10 * 0.25) / cycleLength(d)));
  });
  it('DNA damage arrests at the G1 checkpoint; damage found after S arrests at G2; unattached chromosome arrests in M', () => {
    const cp = checkpointAges(d);
    expect(stepCell(initialCell(), 100, d, { dnaDamage: true, unattachedChromosome: false })).toMatchObject({ age: cp.G1, arrestedAt: 'G1', divisions: 0 });
    expect(stepCell({ age: d.G1 + 1, divisions: 0, arrestedAt: null }, 100, d, { dnaDamage: true, unattachedChromosome: false })).toMatchObject({ age: cp.G2, arrestedAt: 'G2' });
    const m = stepCell(initialCell(), 100, d, { dnaDamage: false, unattachedChromosome: true });
    expect(m).toMatchObject({ age: cp.M, arrestedAt: 'M' });
    expect(phaseAt(m.age, d).phase).toBe('M');
    // releasing the block lets the cell finish and divide
    expect(stepCell(m, d.M, d, { dnaDamage: false, unattachedChromosome: false }).divisions).toBe(1);
  });
  it('asynchronous population: fractions sum to 1 and match numerical integration of f(a) = (2 ln2/T)·2^(−a/T)', () => {
    const f = asynchronousFractions(d);
    expect(f.G1 + f.S + f.G2 + f.M).toBeCloseTo(1, 12);
    const T = cycleLength(d);
    const N = 200_000;
    let acc = 0;
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * d.G1; acc += ((2 * Math.LN2) / T) * 2 ** (-a / T) * (d.G1 / N); }
    expect(f.G1).toBeCloseTo(acc, 8);
    // young cells are over-represented relative to the naive time share, old ones under-represented
    expect(f.G1).toBeGreaterThan(timeShares(d).G1);
    expect(f.M).toBeLessThan(timeShares(d).M);
    expect(ageFraction(0, T, T)).toBeCloseTo(1, 12);
  });
});

describe('DNA replication forks', () => {
  it('evenly spaced origins finish at T = L/(2kv)', () => {
    for (const [L, k, v] of [[100, 1, 2], [300, 5, 0.1], [50, 3, 1]] as const) {
      const T = completionTimeEven(L, k, v);
      const o = evenOrigins(L, k);
      expect(fractionReplicated(L, o, v, T)).toBeCloseTo(1, 12);
      expect(fractionReplicated(L, o, v, T * 0.5)).toBeCloseTo(0.5, 12);
      expect(fractionReplicated(L, o, v, T * 0.999)).toBeLessThan(1);
    }
  });
  it('forks stop where they meet (no double counting)', () => {
    const b = bubbles(100, [25, 75], 1, 1000);
    expect(b[0].right).toBe(50);
    expect(b[1].left).toBe(50);
    expect(fractionReplicated(100, [25, 75], 1, 1000)).toBe(1);
  });
  it('Okazaki fragment and primer counts', () => {
    expect(okazakiFragments(0, 1)).toBe(0);
    expect(okazakiFragments(1, 1)).toBe(1);
    expect(okazakiFragments(2.5, 1)).toBe(3);
    // one origin in the middle of 10 units, F = 1, forks moved 3 each: 2 leading primers + 3 + 3 lagging
    expect(primers(10, [5], 1, 3, 1)).toEqual({ leading: 2, lagging: 6, total: 8 });
  });
  it('Meselson–Stahl: semiconservative gives all hybrid at g = 1 and ½ hybrid + ½ light at g = 2; explicit strand bookkeeping agrees', () => {
    expect(meselsonStahl('semiconservative', 0)).toEqual({ heavy: 1, hybrid: 0, light: 0 });
    expect(meselsonStahl('semiconservative', 1)).toEqual({ heavy: 0, hybrid: 1, light: 0 });
    expect(meselsonStahl('semiconservative', 2)).toEqual({ heavy: 0, hybrid: 0.5, light: 0.5 });
    for (let g = 0; g <= 6; g++) {
      const sim = simulateSemiconservative(g);
      const pred = meselsonStahl('semiconservative', g);
      expect(sim.molecules).toBe(2 ** g);
      expect(sim.hybrid / sim.molecules).toBeCloseTo(pred.hybrid, 12);
      expect(sim.light / sim.molecules).toBeCloseTo(pred.light, 12);
    }
    expect(meselsonStahl('conservative', 1)).toEqual({ heavy: 0.5, hybrid: 0, light: 0.5 });
    expect(meselsonStahl('dispersive', 1).dispersiveDensity).toBe(0.5);
  });
});

describe('cellular respiration bookkeeping', () => {
  it('net equation is atom-balanced', () => {
    expect(sideAtoms(NET_REACTANTS)).toEqual(sideAtoms(NET_PRODUCTS));
  });
  it('carbon is conserved through every stage: 6 C per glucose, all leaving as 6 CO₂', () => {
    for (let i = 0; i < STAGES.length; i++) expect(carbonAtoms(tallyThrough(i))).toBe(6);
    expect(tallyThrough(STAGES.length - 1).co2).toBe(6);
  });
  it('per glucose: 10 NADH, 2 FADH₂, 4 ATP by substrate-level phosphorylation; chain consumes 6 O₂ and returns 6 H₂O', () => {
    expect(carriersMade()).toEqual({ nadh: 10, fadh2: 2, co2: 6, atpSubstrate: 4 });
    const end = tallyThrough(STAGES.length - 1);
    expect(end).toMatchObject({ nadh: 0, fadh2: 0, o2: -6, h2o: 6, glucose: 0, pyruvate: 0, acetylCoA: 0 });
  });
  it('without O₂ only glycolysis runs', () => {
    expect(tallyThrough(STAGES.length - 1, false)).toMatchObject({ pyruvate: 2, nadh: 2, atpSubstrate: 2, co2: 0 });
  });
});

describe('biology simulation specs', () => {
  const known = new Set(SOURCES.map((s) => s.id));
  it('has exactly the five slugs, each with a loader and limitations', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(['cell-cycle', 'cellular-respiration', 'dna-replication', 'meiosis', 'mitosis']);
    for (const s of SPECS) {
      expect(s.discipline).toBe('biology');
      expect(typeof s.load).toBe('function');
      expect(s.existingRoute).toBeUndefined();
      expect(s.limitations.length).toBeGreaterThan(0);
      expect(s.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });
  it('fidelity is stated honestly', () => {
    const f = Object.fromEntries(SPECS.map((s) => [s.slug, s.fidelity]));
    expect(f).toEqual({ mitosis: 'conceptual', meiosis: 'conceptual', 'cell-cycle': 'qualitative', 'dna-replication': 'qualitative', 'cellular-respiration': 'conceptual' });
  });
  it('every cited source id resolves in the Source index; no OpenStax', () => {
    for (const s of SPECS) for (const id of s.sources) {
      expect(known.has(id), `${s.slug}: ${id}`).toBe(true);
      expect(SOURCES.find((x) => x.id === id)!.url).not.toMatch(/openstax/i);
    }
  });
});
