/**
 * Phase 32 Stage 5: the evidence desk model and page (#/traditions/evidence). The desk may only show what the
 * registry already holds, word for word. Do not weaken: fix the model.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GLOSSARY, KNOWLEDGE_SOURCES, getConcept, getTerm } from '@/shared/knowledge';
import { KNOWLEDGE_STATUS_LABEL, type KnowledgeStatus } from '@/shared/knowledge/schema';
import { SOURCES } from '@/shared/sources/sources';
import { SPEC as TRADITIONS } from '@/modes/environments/traditions';
import { TIMELINE } from '@/modes/environments/traditions/timelineData';
import {
  KIND_HINT, KIND_LABEL, KIND_ORDER, NO_FILTER, SHOW_STATES, buildCards, cardsFor, compareCards, conceptSourceIds, countByKind, decodeKinds, encodeKinds,
  entryState, filterByKinds, filterByLimits, filterBySource, filterByStatus, filterCards, hasLimits, hubConceptSlugs, hubConcepts, resolveConcept, sourcesIn,
  statusesIn, type CardKind, type EvidenceCard,
} from '@/modes/environments/traditions/evidenceModel';

const HUB = [...new Set(TRADITIONS.sections.flatMap((s) => s.concepts))];
const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
const STATUSES = Object.keys(KNOWLEDGE_STATUS_LABEL) as KnowledgeStatus[];
const TARGETS = ['animism-and-shamanism', 'ritual-and-social-cohesion', 'mysticism-and-mystical-experience'];
const all = () => HUB.map((slug) => ({ slug, concept: getConcept(slug)!, cards: cardsFor(slug) }));

describe('evidence desk: cards come from the registry', () => {
  it('covers every Traditions hub concept, in hub order, each once', () => {
    expect(hubConceptSlugs()).toEqual(HUB);
    expect(hubConcepts().map((c) => c.slug)).toEqual(HUB);
    expect(HUB.length).toBeGreaterThan(0);
    for (const t of TARGETS) expect(HUB, t).toContain(t);
  });

  it('builds for every hub concept without throwing; ids are unique and address-safe', () => {
    for (const slug of HUB) {
      const cards = cardsFor(slug);
      expect(cards.length, slug).toBeGreaterThan(0);
      expect(new Set(cards.map((c) => c.id)).size, slug).toBe(cards.length);
      for (const c of cards) {
        expect(c.id, slug).toMatch(/^[a-z]+\.[a-z0-9-]+$/);
        expect(c.id.startsWith(`${c.kind}.`), c.id).toBe(true);
        expect(KIND_ORDER, c.id).toContain(c.kind);
        expect(c.id).not.toBe('none');
      }
    }
  });

  it('every card text (and title, status, limits, sources) is a verbatim field of the registry', () => {
    const bad: string[] = [];
    for (const { slug, concept, cards } of all()) {
      const fail = (c: EvidenceCard, why: string) => bad.push(`${slug} ${c.id}: ${why}`);
      for (const c of cards) {
        const key = c.id.slice(c.kind.length + 1);
        if (c.kind === 'term') {
          const t = getTerm(key);
          if (!t) { fail(c, 'no such glossary term'); continue; }
          if (!(concept.terms.includes(key) || t.concept === slug)) fail(c, 'term is not tied to the concept');
          if (c.title !== t.term || c.text !== t.definition || c.termSlug !== key) fail(c, 'term or definition differs');
          expect(c.sources).toEqual(t.sources ?? []);
        } else if (c.kind === 'finding') {
          const e = concept.evidence?.[Number(key)];
          if (!e) { fail(c, 'no such evidence item'); continue; }
          if (c.text !== e.text || c.status !== e.status || (c.limits ?? '') !== (e.caveat ?? '')) fail(c, 'text, status or caveat differs');
          expect(c.sources).toEqual(e.sources);
        } else if (c.kind === 'history') {
          const h = concept.history?.[Number(key)];
          if (!h) { fail(c, 'no such history item'); continue; }
          if (c.text !== h.text) fail(c, 'text differs');
          expect(c.sources).toEqual([h.source]);
        } else if (c.kind === 'open') {
          if (c.text !== concept.openQuestions?.[Number(key)]) fail(c, 'question differs');
          expect(c.sources).toEqual([]);
        } else if (c.kind === 'misconception') {
          const m = concept.misconceptions?.[Number(key)];
          if (!m || c.title !== m.claim || c.text !== m.correction) fail(c, 'claim or correction differs');
          expect(c.sources).toEqual([]);
        } else {
          const r = TIMELINE.find((x) => x.id === key);
          if (!r) { fail(c, 'no such timeline record'); continue; }
          if (c.record !== r || c.title !== r.label || c.text !== r.summary) fail(c, 'label or summary differs');
          expect(c.sources).toEqual(r.sources);
        }
        if (c.kind !== 'finding' && (c.status !== undefined || c.limits !== undefined)) fail(c, 'only findings carry a status or limits');
        if (c.text.trim() === '') fail(c, 'empty text');
      }
    }
    expect(bad).toEqual([]);
  });

  it('nothing the registry holds for a concept is left out', () => {
    for (const { slug, concept, cards } of all()) {
      const n = countByKind(cards);
      const termSlugs = new Set([...concept.terms.filter((t) => getTerm(t)), ...GLOSSARY.filter((t) => t.concept === slug).map((t) => t.slug)]);
      expect(n.term, slug).toBe(termSlugs.size);
      expect(n.finding, slug).toBe(concept.evidence?.length ?? 0);
      expect(n.history, slug).toBe(concept.history?.length ?? 0);
      expect(n.open, slug).toBe(concept.openQuestions?.length ?? 0);
      expect(n.misconception, slug).toBe(concept.misconceptions?.length ?? 0);
    }
  });

  it('every source id on every card resolves in the source index', () => {
    const bad: string[] = [];
    for (const { slug, cards } of all()) for (const c of cards) for (const s of [...c.sources, ...(c.sharedWithConcept ?? [])]) if (!SOURCE_IDS.has(s)) bad.push(`${slug} ${c.id}: ${s}`);
    expect(bad).toEqual([]);
  });

  it('a timeline record appears only when it and the concept cite the same source id, and every such record appears', () => {
    for (const { slug, concept, cards } of all()) {
      const own = new Set(conceptSourceIds(concept));
      const expected = TIMELINE.filter((r) => r.sources.some((s) => own.has(s))).map((r) => r.id);
      const records = cards.filter((c) => c.kind === 'record');
      expect(records.map((c) => c.record!.id), slug).toEqual(expected);
      for (const c of records) {
        expect(c.sharedWithConcept!.length, c.id).toBeGreaterThan(0);
        expect(c.sharedWithConcept, c.id).toEqual(c.record!.sources.filter((s) => own.has(s)));
      }
    }
    // the tie is by citation only: theme, region and label are never read
    const model = readFileSync('src/modes/environments/traditions/evidenceModel.ts', 'utf8');
    expect(model).not.toMatch(/\.theme|\.region|\.place/);
  });

  it('an unknown or missing slug falls back to the first hub concept', () => {
    expect(resolveConcept('no-such-concept').slug).toBe(HUB[0]);
    expect(resolveConcept(null).slug).toBe(HUB[0]);
    expect(resolveConcept(undefined).slug).toBe(HUB[0]);
    expect(resolveConcept('entropy').slug).toBe(HUB[0]); // a real concept, but not one of this hub's
    expect(cardsFor('no-such-concept')).toEqual(cardsFor(HUB[0]));
    for (const slug of HUB) expect(cardsFor(slug)).toEqual(buildCards(getConcept(slug)!));
  });
});

describe('evidence desk: filters and counts', () => {
  it('layer counts add up to the number of cards, and every kind has a count', () => {
    for (const { slug, cards } of all()) {
      const n = countByKind(cards);
      expect(Object.keys(n).sort(), slug).toEqual([...KIND_ORDER].sort());
      expect(KIND_ORDER.reduce((sum, k) => sum + n[k], 0), slug).toBe(cards.length);
      for (const k of KIND_ORDER) expect(filterByKinds(cards, [k]).length, `${slug} ${k}`).toBe(n[k]);
      expect(filterByKinds(cards, KIND_ORDER)).toEqual(cards);
      expect(filterByKinds(cards, [])).toEqual([]);
    }
  });

  it('status filter: the statuses partition the cards that carry one', () => {
    for (const { slug, cards } of all()) {
      const withStatus = cards.filter((c) => c.status);
      expect(STATUSES.reduce((sum, s) => sum + filterByStatus(cards, s).length, 0), slug).toBe(withStatus.length);
      expect(filterByStatus(cards, 'all')).toEqual(cards);
      for (const s of statusesIn(cards)) { expect(STATUSES).toContain(s); expect(filterByStatus(cards, s).length).toBeGreaterThan(0); }
      for (const s of STATUSES) for (const c of filterByStatus(cards, s)) { expect(c.status).toBe(s); expect(c.kind).toBe('finding'); }
    }
  });

  it('limits filter keeps exactly the cards with a non-empty registry caveat', () => {
    for (const { slug, concept, cards } of all()) {
      const kept = filterByLimits(cards, true);
      expect(kept.length, slug).toBe((concept.evidence ?? []).filter((e) => e.caveat).length);
      for (const c of kept) { expect(hasLimits(c)).toBe(true); expect(c.limits!.length).toBeGreaterThan(0); }
      expect(filterByLimits(cards, false)).toEqual(cards);
    }
  });

  it('source filter keeps exactly the cards that cite the source', () => {
    for (const { slug, cards } of all()) {
      expect(filterBySource(cards, 'all')).toEqual(cards);
      for (const s of sourcesIn(cards)) {
        const kept = filterBySource(cards, s);
        expect(kept.length, `${slug} ${s}`).toBe(cards.filter((c) => c.sources.includes(s)).length);
        expect(kept.length).toBeGreaterThan(0);
      }
      expect(filterBySource(cards, 'no-such-source')).toEqual([]);
    }
  });

  it('the combined filter equals the single filters applied one after another, and NO_FILTER keeps everything', () => {
    for (const { cards } of all()) {
      expect(filterCards(cards, NO_FILTER)).toEqual(cards);
      for (const status of ['all', ...statusesIn(cards)] as const) for (const limitsOnly of [false, true]) for (const source of ['all', ...sourcesIn(cards)]) {
        const kinds: CardKind[] = ['finding', 'term'];
        const got = filterCards(cards, { kinds, status, limitsOnly, source });
        expect(got).toEqual(cards.filter((c) => kinds.includes(c.kind) && (status === 'all' || c.status === status) && (!limitsOnly || !!c.limits) && (source === 'all' || c.sources.includes(source))));
      }
    }
  });

  it('layers survive a trip through the address form', () => {
    expect(encodeKinds(KIND_ORDER)).toBe(KIND_ORDER.join('.'));
    expect(encodeKinds(['finding', 'term'])).toBe('term.finding'); // page order, not click order
    expect(encodeKinds([])).toBe('none');
    expect(decodeKinds(null)).toBeNull();
    expect(decodeKinds('')).toBeNull();
    expect(decodeKinds('none')).toEqual([]);
    expect(decodeKinds('finding.bogus.term.<b>')).toEqual(['term', 'finding']);
    for (const kinds of [[], ['term'], ['finding', 'record'], [...KIND_ORDER]] as CardKind[][]) expect(decodeKinds(encodeKinds(kinds))).toEqual(kinds);
  });
});

describe('evidence desk: entry states', () => {
  it('the three target concepts open on real content', () => {
    // animism-and-shamanism, ?show=terms: the term layer, with two terms ready to compare
    const animism = cardsFor('animism-and-shamanism');
    const terms = entryState('terms', animism);
    expect(terms.kinds).toEqual(['term']);
    const shownTerms = filterCards(animism, { ...NO_FILTER, kinds: terms.kinds, limitsOnly: terms.limitsOnly });
    expect(shownTerms.length).toBeGreaterThanOrEqual(2);
    expect([terms.a, terms.b]).toEqual([shownTerms[0].id, shownTerms[1].id]);
    for (const c of shownTerms) expect(c.sources.length, c.id).toBeGreaterThan(0); // the context behind each term can be opened

    // ritual-and-social-cohesion, ?show=limits: findings with stated limits, from more than one source to filter by
    const ritual = cardsFor('ritual-and-social-cohesion');
    const limits = entryState('limits', ritual);
    expect(limits).toEqual({ kinds: ['finding'], limitsOnly: true, a: null, b: null });
    const shownLimits = filterCards(ritual, { ...NO_FILTER, kinds: limits.kinds, limitsOnly: limits.limitsOnly });
    expect(shownLimits.length).toBeGreaterThanOrEqual(2);
    for (const c of shownLimits) { expect(c.kind).toBe('finding'); expect(c.limits).toBeTruthy(); }
    expect(sourcesIn(shownLimits).length).toBeGreaterThanOrEqual(2);

    // mysticism-and-mystical-experience, ?show=layers: every layer on; at least three of them hold entries
    const mysticism = cardsFor('mysticism-and-mystical-experience');
    const layers = entryState('layers', mysticism);
    expect(layers.kinds).toEqual(KIND_ORDER);
    expect(layers.limitsOnly).toBe(false);
    const n = countByKind(filterCards(mysticism, { ...NO_FILTER, kinds: layers.kinds }));
    expect(n.term).toBeGreaterThan(0);
    expect(n.finding).toBeGreaterThanOrEqual(2);
    expect(n.history).toBeGreaterThan(0);
    expect(n.misconception).toBeGreaterThan(0);
    expect(statusesIn(mysticism).length).toBeGreaterThanOrEqual(2); // competing readings carry different status labels
  });

  it('every entry state is defined for every hub concept, and its compare slots name real cards', () => {
    expect(SHOW_STATES).toEqual(['terms', 'limits', 'layers', 'compare']);
    for (const { slug, cards } of all()) {
      const ids = new Set(cards.map((c) => c.id));
      for (const show of ['', ...SHOW_STATES] as const) {
        const st = entryState(show, cards);
        for (const k of st.kinds) expect(KIND_ORDER).toContain(k);
        for (const id of [st.a, st.b]) if (id !== null) expect(ids.has(id), `${slug} ${show} ${id}`).toBe(true);
        if (st.a !== null && st.b !== null) expect(st.a).not.toBe(st.b);
      }
      expect(entryState('', cards)).toEqual(entryState('layers', cards));
    }
  });
});

describe('evidence desk: comparing two cards', () => {
  it('a card compared with itself is defined: same kind, and all of its sources shared', () => {
    for (const { cards } of all()) for (const c of cards) {
      const r = compareCards(c, c);
      expect(r.sameKind).toBe(true);
      expect(r.sameStatus).toBe(c.status ? true : null);
      expect(r.sharedSources).toEqual(c.sources);
    }
  });

  it('is symmetric and reports only kind, status and shared sources', () => {
    for (const { cards } of all()) for (const a of cards) for (const b of cards) {
      const ab = compareCards(a, b), ba = compareCards(b, a);
      expect(Object.keys(ab).sort()).toEqual(['sameKind', 'sameStatus', 'sharedSources']);
      expect(ab.sameKind).toBe(ba.sameKind);
      expect(ab.sameStatus).toBe(ba.sameStatus);
      expect([...ab.sharedSources].sort()).toEqual([...ba.sharedSources].sort());
      expect(ab.sameKind).toBe(a.kind === b.kind);
      expect(ab.sameStatus).toBe(a.status && b.status ? a.status === b.status : null);
      for (const s of ab.sharedSources) { expect(a.sources).toContain(s); expect(b.sources).toContain(s); }
    }
  });

  it('two findings from the target concepts: different sources give no shared source', () => {
    const [x, y] = filterByKinds(cardsFor('ritual-and-social-cohesion'), ['finding']);
    // literal values, read from the data: both carry the same status and they cite different sources
    expect(x.status).toBe('supported-unresolved'); expect(y.status).toBe('supported-unresolved');
    expect(x.sources).toEqual(['rennung-goritz-2016-synchrony-meta']); expect(y.sources).toEqual(['pizarro-2022-collective-effervescence-meta']);
    expect(compareCards(x, y)).toEqual({ sameKind: true, sameStatus: true, sharedSources: [] });
  });

  it('hand-built pair: one shared source, different statuses, different kinds', () => {
    const p = { id: 'finding.0', kind: 'finding' as const, text: 'Fixture one.', status: 'established' as const, sources: ['s1', 's2'] };
    const r = { id: 'finding.1', kind: 'finding' as const, text: 'Fixture two.', status: 'theoretical' as const, sources: ['s2', 's3'] };
    const t = { id: 'term.x', kind: 'term' as const, title: 'Fixture term', text: 'Fixture three.', sources: ['s4'] };
    expect(compareCards(p, r)).toEqual({ sameKind: true, sameStatus: false, sharedSources: ['s2'] });
    expect(compareCards(p, t)).toEqual({ sameKind: false, sameStatus: null, sharedSources: [] });
  });

  it('the visible layer name does not call every status-labelled statement a finding', () => {
    expect(KIND_LABEL.finding).toBe('Status-labelled statements');
    expect(`${KIND_LABEL.finding} ${KIND_HINT.finding}`).not.toMatch(/\bfindings?\b|ledger/i);
  });
});

describe('evidence desk: the page', () => {
  const page = readFileSync('src/modes/environments/traditions/EvidencePage.tsx', 'utf8');
  const model = readFileSync('src/modes/environments/traditions/evidenceModel.ts', 'utf8');

  it('neither stores nor sends anything, and logs nothing', () => {
    for (const code of [page, model]) expect(code).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket|console\./);
  });

  it('writes only c, show, layers, status, limits, a, b to the address', () => {
    expect(page.match(/q\.write\(/g)).toHaveLength(1);
    const call = page.slice(page.indexOf('q.write('), page.indexOf('// eslint-disable-next-line'));
    const patch = call.slice(call.indexOf('{'), call.indexOf('}') + 1);
    expect([...patch.matchAll(/[{,]\s*([a-z]+)\s*(?=[:,}])/g)].map((m) => m[1])).toEqual(['c', 'show', 'layers', 'status', 'limits', 'a', 'b']);
    const reads = [...page.matchAll(/q\.(?:str|num|flag|map)\('([a-z]+)'/g)].map((m) => m[1]);
    expect([...new Set(reads)].sort()).toEqual(['c', 'layers', 'limits', 'show', 'status']); // a and b are read through readSlot(key)
    expect(page).toContain('const raw = q.str(key,');
    expect(page).toMatch(/readSlot\('a'/); expect(page).toMatch(/readSlot\('b'/);
  });

  it('has the stable hooks, shows sources and status through the shared components, and links to the concept page', () => {
    for (const hook of ['evidence-concept', 'evidence-layer-${k}', 'evidence-status', 'evidence-limits', 'evidence-card', 'evidence-compare', 'evidence-reset']) expect(page, hook).toContain(hook);
    expect(page).toContain('data-kind={card.kind}');
    expect(page).toContain("import { SourceLinks } from '@/ui/SourcesView'");
    expect(page).toContain("import { StatusBadge } from '@/ui/KnowledgeStatus'");
    expect(page).toContain('conceptRoute(concept.slug)');
    expect(page).toContain('<h1 id="ev-h">Evidence desk</h1>');
    expect(page).toContain('No entries of this kind yet.');
    expect(page).toContain('Two statements that cite the same source are not thereby in agreement.');
    expect(page).toMatch(/export default function EvidencePage/);
  });

  it('is 2D: no canvas, no three, no images', () => {
    expect(page).not.toMatch(/Scene3D|from 'three'|<canvas|<img|\.png|\.jpg|\.glb/);
  });

  it('layer names and hints exist for every kind and use no em dash', () => {
    for (const k of KIND_ORDER) { expect(KIND_LABEL[k]).toBeTruthy(); expect(KIND_HINT[k]).toBeTruthy(); expect(`${KIND_LABEL[k]}${KIND_HINT[k]}`).not.toContain('—'); }
    // UI strings in the page: everything after the header comment
    expect(page.slice(page.indexOf('import '))).not.toContain('—');
  });
});
