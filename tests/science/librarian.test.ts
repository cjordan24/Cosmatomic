/**
 * Librarian engine (T-E1). Two layers:
 *  1. Pure stages (normalise, fuzzy, synonyms) and the engine against a FIXTURE corpus, so these
 *     tests do not depend on how much knowledge content has landed.
 *  2. The REAL corpus (buildCorpus): invariants that must hold for an empty, partial or full corpus.
 *
 * The 15 "directive §8" commands: the directive text is not in the repository, so COMMANDS below is a
 * stand-in list written by the orchestrator to cover every Intent in contract.ts.
 */
import { describe, expect, it } from 'vitest';
import type { Intent, LibDoc, LibResult } from '@/shared/librarian/contract';
import { interpret } from '@/shared/librarian/engine';
import { buildCorpus } from '@/shared/librarian/corpus';
import { normalizeText, stem } from '@/shared/librarian/normalize';
import { damerauLevenshtein, fuzzyCandidates, maxEdits } from '@/shared/librarian/fuzzy';
import { expandSynonyms } from '@/shared/librarian/synonyms';

// ───────────────────────────────────────────── fixture (test-only data; not shown in the app)
const doc = (d: Partial<LibDoc> & Pick<LibDoc, 'id' | 'type' | 'title' | 'route'>): LibDoc =>
  ({ aliases: [], category: 'test', text: '', keywords: [], ...d });
const FIXTURE: LibDoc[] = [
  doc({ id: 'concept:cell-cycle', type: 'concept', title: 'Cell cycle', route: '#/index/concept/cell-cycle', text: 'The ordered stages a cell passes through between divisions.', levels: ['foundational'], prerequisites: [], related: ['mitosis'] }),
  doc({ id: 'concept:mitosis', type: 'concept', title: 'Mitosis', route: '#/index/concept/mitosis', text: 'Division of a nucleus into two genetically identical nuclei.', keywords: ['cell division'], levels: ['foundational', 'intermediate', 'advanced'], prerequisites: ['cell-cycle'], related: ['meiosis'] }),
  doc({ id: 'concept:meiosis', type: 'concept', title: 'Meiosis', route: '#/index/concept/meiosis', text: 'Division that halves the chromosome number and produces gametes.', keywords: ['cell division'], levels: ['foundational', 'advanced'], prerequisites: ['mitosis', 'cell-cycle'], related: ['mitosis'] }),
  doc({ id: 'glossary:osmosis', type: 'glossary', title: 'Osmosis', route: '#/index/glossary?term=osmosis', text: 'Net movement of water across a partially permeable membrane.' }),
  doc({ id: 'concept:photosynthesis', type: 'concept', title: 'Photosynthesis', route: '#/index/concept/photosynthesis', text: 'Plants use light energy to make sugar from carbon dioxide and water.', levels: ['foundational', 'intermediate'], prerequisites: [], related: [] }),
  doc({ id: 'concept:thermodynamics', type: 'concept', title: 'Laws of thermodynamics', aliases: ['thermodynamics'], route: '#/index/concept/thermodynamics', text: 'Energy is conserved; entropy of an isolated system does not decrease.', levels: ['foundational', 'advanced'], prerequisites: [], related: [] }),
  doc({ id: 'concept:ohms-law', type: 'concept', title: "Ohm's law", route: '#/index/concept/ohms-law', text: 'Current through a resistor is proportional to voltage. V = I·R', keywords: ['equation', 'resistance'], levels: ['foundational'], prerequisites: [], related: [] }),
  doc({ id: 'concept:tropical-cyclone', type: 'concept', title: 'Tropical cyclone', route: '#/index/concept/tropical-cyclone', text: 'A rotating low-pressure storm that forms over warm ocean.', levels: ['foundational'], prerequisites: [], related: [] }),
  doc({ id: 'simulation:tropical-cyclone', type: 'simulation', title: 'Tropical cyclone structure', route: '#/sim/tropical-cyclone', text: 'Conceptual model of a mature storm.', keywords: ['simulation'] }),
  doc({ id: 'simulation:plate-tectonics', type: 'simulation', title: 'Plate tectonics', route: '#/sim/plate-tectonics', text: 'Plates move apart, collide and slide past each other.', keywords: ['simulation'] }),
  doc({ id: 'concept:plate-tectonics', type: 'concept', title: 'Plate tectonics', route: '#/index/concept/plate-tectonics', text: 'Earth’s lithosphere is broken into moving plates.', levels: ['foundational'], prerequisites: [], related: [] }),
  doc({ id: 'view:#/spectral/lab', type: 'view', title: 'Wave lab', route: '#/spectral/lab', text: 'Wave lab' }),
  doc({ id: 'view:#/meteorology/motion?tab=coriolis', type: 'view', title: 'Coriolis effect', route: '#/meteorology/motion?tab=coriolis', text: 'Deflection of moving air on a rotating Earth.' }),
  doc({ id: 'concept:cellular-respiration', type: 'concept', title: 'Cellular respiration', route: '#/index/concept/cellular-respiration', text: 'Cells release energy from glucose and make ATP.', levels: ['foundational'], prerequisites: [], related: [] }),
  doc({ id: 'simulation:wire-field', type: 'simulation', title: 'Magnetic field of a wire', route: '#/sim/wire-field', text: 'Field circles a straight current-carrying wire.', keywords: ['solenoid'] }),
  doc({ id: 'concept:jet-stream', type: 'concept', title: 'Jet stream', route: '#/index/concept/jet-stream', text: 'A narrow band of fast wind near the tropopause.', levels: ['foundational'], prerequisites: [], related: [] }),
  doc({ id: 'index:biology', type: 'index-section', title: 'Biology', route: '#/index?node=biology', text: 'Living things.' }),
  doc({ id: 'index:sims', type: 'index-section', title: 'Simulation directory', route: '#/index/sims', text: 'Every simulation.' }),
  doc({ id: 'entity:white-dwarf', type: 'entity', title: 'White dwarf', route: '#/cosmic/stars', text: 'A compact stellar remnant.' }),
];

// Stand-in for the directive §8 list (see file header). [query, expected intent, expected top id in the fixture]
const COMMANDS: [string, Intent, string][] = [
  ['explain mitosis', 'explain', 'concept:mitosis'],
  ['define osmosis', 'define', 'glossary:osmosis'],
  ['show me a simulation of plate tectonics', 'show', 'simulation:plate-tectonics'],
  ['open the wave lab', 'open', 'view:#/spectral/lab'],
  ['what should I learn before meiosis', 'learn-before', 'concept:mitosis'],
  ["equation for Ohm's law", 'equation', 'concept:ohms-law'],
  ['difference between mitosis and meiosis', 'compare', 'concept:mitosis'],
  ['simple explanation of photosynthesis', 'explain', 'concept:photosynthesis'],
  ['advanced thermodynamics', 'unknown', 'concept:thermodynamics'],
  ['simulate a hurricane', 'simulate', 'simulation:tropical-cyclone'],
  ['browse the index of biology', 'browse-index', 'index:biology'],
  ['find coriolis', 'find', 'view:#/meteorology/motion?tab=coriolis'],
  ['research cellular respiration', 'research', 'concept:cellular-respiration'],
  ['visualise magnetic field of a wire', 'show', 'simulation:wire-field'],
  ['learn about the jet stream', 'explain', 'concept:jet-stream'],
];
const UNSUPPORTED = ['write my essay', 'stock price of NVDA'];

function routeInvariant(r: LibResult, corpus: LibDoc[]) {
  const ids = new Set(corpus.map((d) => d.id));
  const routes = new Set(corpus.map((d) => d.route));
  for (const h of [...r.hits, ...r.related, ...(r.direct ? [r.direct] : []), ...(r.compare ?? [])]) {
    expect(corpus.includes(h.doc), `${h.doc.id} is a corpus object`).toBe(true);
    expect(ids.has(h.doc.id)).toBe(true);
    expect(routes.has(h.doc.route)).toBe(true);
    expect(h.route === h.doc.route || h.route.startsWith(h.doc.route + (h.doc.route.includes('?') ? '&' : '?') + 'level=')).toBe(true);
  }
}
function vocabulary(corpus: LibDoc[]): Set<string> {
  return new Set(corpus.flatMap((d) => normalizeText([d.title, ...d.aliases, ...d.keywords, d.text].join(' ')).split(' ')));
}

describe('normalise', () => {
  it('folds case, diacritics, punctuation and British/US spelling', () => {
    expect(normalizeText('  Visualise the CENTRE of Mass!! ')).toBe('visualize the center of mass');
    expect(normalizeText('Ohm’s law')).toBe('ohm law');
    expect(normalizeText('Schrödinger — équation')).toBe('schrodinger equation');
    expect(normalizeText('ionisation of sulphur')).toBe('ionization of sulfur');
    expect(normalizeText('colour')).toBe(normalizeText('color'));
  });
  it('strips plurals conservatively', () => {
    expect(stem('cells')).toBe('cell');
    expect(stem('mitosis')).toBe('mitosis');
    expect(stem('species')).toBe('species');
    expect(stem('theories')).toBe('theory');
    expect(stem('gas')).toBe('gas');
  });
});

describe('fuzzy (Damerau–Levenshtein)', () => {
  it('counts insertions, deletions, substitutions and adjacent swaps', () => {
    expect(damerauLevenshtein('mitosys', 'mitosis')).toBe(1);
    expect(damerauLevenshtein('thermodinamics', 'thermodynamics')).toBe(1);
    expect(damerauLevenshtein('hurricaine', 'hurricane')).toBe(1);
    expect(damerauLevenshtein('teh', 'the')).toBe(1);
    expect(damerauLevenshtein('kitten', 'sitting')).toBe(3);
    expect(damerauLevenshtein('abc', 'abc')).toBe(0);
  });
  it('allows ≤ 1 edit for ≤ 5 letters and ≤ 2 otherwise', () => {
    expect(maxEdits('abc')).toBe(0);
    expect(maxEdits('celll')).toBe(1);
    expect(maxEdits('mitosys')).toBe(2);
    expect(fuzzyCandidates('mitosys', ['mitosis', 'meiosis', 'osmosis'])[0].word).toBe('mitosis');
    expect(fuzzyCandidates('cwll', ['cell', 'call'])).toHaveLength(2);
    expect(fuzzyCandidates('xyzzy', ['cell'])).toEqual([]);
  });
});

describe('synonyms', () => {
  it('expands equivalent names and narrower topics', () => {
    expect(expandSynonyms('hurricane').map((e) => e.to)).toEqual(expect.arrayContaining(['tropical cyclone', 'typhoon']));
    expect(expandSynonyms('cell division').map((e) => e.to)).toEqual(expect.arrayContaining(['mitosis', 'meiosis']));
    expect(expandSynonyms('osmosis')).toEqual([]);
  });
});

describe('engine on a fixture corpus', () => {
  it.each(COMMANDS)('%s', (q, intent, topId) => {
    const r = interpret(q, FIXTURE);
    expect(r.intent).toBe(intent);
    expect(r.hits.length).toBeGreaterThan(0);
    expect(r.hits[0].doc.id).toBe(topId);
    expect(r.notice).toBeUndefined();
    routeInvariant(r, FIXTURE);
  });

  it('detects levels and applies them only to concept routes that have that level', () => {
    const simple = interpret('simple explanation of photosynthesis', FIXTURE);
    expect(simple.level).toBe('foundational');
    expect(simple.hits[0].route).toBe('#/index/concept/photosynthesis?level=foundational');
    const adv = interpret('advanced thermodynamics', FIXTURE);
    expect(adv.level).toBe('advanced');
    expect(adv.hits[0].route).toBe('#/index/concept/thermodynamics?level=advanced');
    expect(interpret('advanced photosynthesis', FIXTURE).hits[0].route).toBe('#/index/concept/photosynthesis');
  });

  it('detects type words', () => {
    expect(interpret('show me a simulation of plate tectonics', FIXTURE).typeFilter).toBe('simulation');
    expect(interpret('browse the index of biology', FIXTURE).typeFilter).toBe('index-section');
  });

  it('resolves comparisons to two concept docs', () => {
    const r = interpret('difference between mitosis and meiosis', FIXTURE);
    expect(r.compare?.map((h) => h.doc.id)).toEqual(['concept:mitosis', 'concept:meiosis']);
  });

  it('lists prerequisites for "what should I learn before"', () => {
    const r = interpret('what should I learn before meiosis', FIXTURE);
    expect(r.hits.map((h) => h.doc.id)).toEqual(['concept:mitosis', 'concept:cell-cycle', 'concept:meiosis']);
  });

  it('sets direct only for a clear navigational winner', () => {
    expect(interpret('open the wave lab', FIXTURE).direct?.doc.id).toBe('view:#/spectral/lab');
    expect(interpret('explain mitosis', FIXTURE).direct).toBeUndefined(); // not navigational
    const r = interpret('find cell division', FIXTURE); // mitosis and meiosis tie
    expect(r.direct).toBeUndefined();
  });

  it('expands "cell division" to mitosis and meiosis', () => {
    const ids = interpret('cell division', FIXTURE).hits.map((h) => h.doc.id);
    expect(ids).toEqual(expect.arrayContaining(['concept:mitosis', 'concept:meiosis']));
  });

  it.each([
    ['mitosys', 'concept:mitosis', 'mitosis'],
    ['thermodinamics', 'concept:thermodynamics', 'thermodynamics'],
    ['hurricaine', 'concept:tropical-cyclone', null],
  ] as const)('corrects the misspelling %s', (q, topId, suggestion) => {
    const r = interpret(q, FIXTURE);
    expect(r.hits[0].doc.id).toBe(topId);
    expect(r.hits[0].why).toBeDefined();
    if (suggestion) expect(r.suggestions).toContain(suggestion);
    const vocab = vocabulary(FIXTURE);
    for (const s of r.suggestions) expect(vocab.has(s), `suggestion "${s}" comes from the corpus`).toBe(true);
    routeInvariant(r, FIXTURE);
  });

  it('handles an empty query', () => {
    for (const q of ['', '   ', '?!']) {
      const r = interpret(q, FIXTURE);
      expect(r.hits).toEqual([]);
      expect(r.notice).toBeTruthy();
      expect(r.direct).toBeUndefined();
    }
  });

  it.each(UNSUPPORTED)('refuses the unsupported request "%s" with a notice and no hits', (q) => {
    const r = interpret(q, FIXTURE);
    expect(r.hits).toEqual([]);
    expect(r.related).toEqual([]);
    expect(r.direct).toBeUndefined();
    expect(r.notice).toBeTruthy();
  });

  it('gives a notice and no invented hits for nonsense', () => {
    const r = interpret('qwxzv plorft', FIXTURE);
    expect(r.hits).toEqual([]);
    expect(r.notice).toMatch(/Nothing in Voyager/);
  });

  it('is deterministic', () => {
    expect(interpret('explain mitosis', FIXTURE)).toEqual(interpret('explain mitosis', FIXTURE));
  });
});

describe('engine on the real corpus (holds for an empty, partial or full corpus)', () => {
  const corpus = buildCorpus();
  const all = [...COMMANDS.map((c) => c[0]), 'mitosys', 'thermodinamics', 'hurricaine', '', ...UNSUPPORTED];

  it('builds docs with unique ids and non-empty routes', () => {
    const ids = corpus.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const d of corpus) { expect(d.route.startsWith('#/')).toBe(true); expect(d.title).toBeTruthy(); }
    // The four D6 Index sections are always present.
    for (const r of ['#/index', '#/index/az', '#/index/glossary', '#/index/sims']) expect(corpus.some((d) => d.route === r)).toBe(true);
  });

  it.each(all)('"%s" does not crash and only returns corpus routes', (q) => {
    const r = interpret(q, corpus);
    routeInvariant(r, corpus);
    const vocab = vocabulary(corpus);
    for (const s of r.suggestions) expect(vocab.has(s)).toBe(true);
  });

  it.each(UNSUPPORTED)('unsupported "%s" → notice, no hits', (q) => {
    const r = interpret(q, corpus);
    expect(r.hits).toEqual([]);
    expect(r.notice).toBeTruthy();
  });

  it('finds the wave lab from the navigation items', () => {
    expect(interpret('open the wave lab', corpus).hits[0]?.doc.route).toBe('#/spectral/lab');
  });
});
