/**
 * Evidence desk model (Phase 32, Stage 5). Pure functions over the knowledge registry: for one concept of the
 * Traditions hub, the statements this collection holds, one "card" per statement, split by what kind of statement
 * each is. No React, nothing stored or sent.
 *
 * Every card text is taken VERBATIM from the registry (a glossary definition, an evidence item, a history note, an
 * open question, a misconception with its correction) or from the generated timeline (a record summary). This file
 * writes no sentence about the world of its own. It only sorts, filters and counts what is already there.
 *
 * A timeline record is attached to a concept ONLY when the data already ties them: the record and the concept cite
 * the same source id. That is all the tie says ("cites the same source"). It is not a statement that the record
 * supports, explains or belongs to the concept. Likewise `compareCards` reports shared sources and nothing more:
 * two statements that cite the same source are not thereby in agreement.
 */
import { getConcept, getTerm, GLOSSARY } from '@/shared/knowledge';
import type { Concept, KnowledgeStatus, Slug } from '@/shared/knowledge/schema';
import { SPEC } from '../traditions';
import { TIMELINE, type TimelineRecord } from './timelineData';

export type CardKind = 'term' | 'finding' | 'history' | 'open' | 'misconception' | 'record';

/** Order on the page. This is a reading order only; it does not rank the kinds of statement. */
export const KIND_ORDER: CardKind[] = ['term', 'finding', 'history', 'open', 'misconception', 'record'];

export const KIND_LABEL: Record<CardKind, string> = {
  term: 'Terms',
  finding: 'Status-labelled statements',
  history: 'History notes',
  open: 'Open questions',
  misconception: 'Misconceptions',
  record: 'Timeline records',
};

/** What each layer holds, in words about the collection (not about the world). */
export const KIND_HINT: Record<CardKind, string> = {
  term: 'Glossary terms tied to this subject, each with its definition.',
  finding: 'Statements the collection gives a status label. Each carries that label and, where given, its stated limits.',
  history: 'Historical notes held for this subject, each with the one source it rests on.',
  open: 'Questions the collection lists as unresolved for this subject.',
  misconception: 'A common claim, followed by the correction the collection gives.',
  record: 'Timeline entries that cite the same source as this subject. That shared citation is the only tie shown.',
};

export interface EvidenceCard {
  /** stable within one concept, safe in an address: "term.animism", "finding.0", "record.<timeline id>" */
  id: string;
  kind: CardKind;
  /** term: the term · misconception: the claim · record: the record label · otherwise absent */
  title?: string;
  /** the statement itself, verbatim: definition, evidence text, history text, question, correction, record summary */
  text: string;
  /** findings only: the registry's own status */
  status?: KnowledgeStatus;
  /** findings only: the registry's caveat, verbatim ("stated limits"); absent when the registry gives none */
  limits?: string;
  /** Source-index ids attached to this one statement in the data; [] when the data attaches none */
  sources: string[];
  /** term: glossary slug */
  termSlug?: Slug;
  /** record: the generated record, and the source ids it shares with the concept (never empty for a record card) */
  record?: TimelineRecord;
  sharedWithConcept?: string[];
}

/** Concepts listed by the Traditions hub, in hub order, each once. */
export function hubConceptSlugs(): Slug[] {
  return [...new Set(SPEC.sections.flatMap((s) => s.concepts))];
}

export function hubConcepts(): Concept[] {
  return hubConceptSlugs().map((s) => getConcept(s)).filter((c): c is Concept => !!c);
}

/** The concept for `slug` when the hub lists it; otherwise the first hub concept. */
export function resolveConcept(slug: string | null | undefined): Concept {
  const list = hubConcepts();
  return list.find((c) => c.slug === slug) ?? list[0];
}

/** Every source id the concept itself cites: its page sources, its evidence items and its history notes. */
export function conceptSourceIds(c: Concept): string[] {
  return [...new Set([...c.sources, ...(c.evidence ?? []).flatMap((e) => e.sources), ...(c.history ?? []).map((h) => h.source)])];
}

/** Glossary slugs tied to the concept: the ones its page lists, then any term that names it as its concept. */
function termSlugs(c: Concept): Slug[] {
  return [...new Set([...c.terms, ...GLOSSARY.filter((t) => t.concept === c.slug).map((t) => t.slug)])];
}

export function buildCards(c: Concept): EvidenceCard[] {
  const cards: EvidenceCard[] = [];
  for (const slug of termSlugs(c)) {
    const t = getTerm(slug);
    if (t) cards.push({ id: `term.${slug}`, kind: 'term', title: t.term, text: t.definition, sources: [...(t.sources ?? [])], termSlug: slug });
  }
  (c.evidence ?? []).forEach((e, i) => cards.push({ id: `finding.${i}`, kind: 'finding', text: e.text, status: e.status, ...(e.caveat ? { limits: e.caveat } : {}), sources: [...e.sources] }));
  (c.history ?? []).forEach((h, i) => cards.push({ id: `history.${i}`, kind: 'history', text: h.text, sources: [h.source] }));
  (c.openQuestions ?? []).forEach((q, i) => cards.push({ id: `open.${i}`, kind: 'open', text: q, sources: [] }));
  (c.misconceptions ?? []).forEach((m, i) => cards.push({ id: `misconception.${i}`, kind: 'misconception', title: m.claim, text: m.correction, sources: [] }));
  const own = new Set(conceptSourceIds(c));
  for (const r of TIMELINE) {
    const shared = r.sources.filter((s) => own.has(s));
    if (shared.length) cards.push({ id: `record.${r.id}`, kind: 'record', title: r.label, text: r.summary, sources: [...r.sources], record: r, sharedWithConcept: shared });
  }
  return cards;
}

/** Cards for a hub concept slug (unknown slugs fall back to the first hub concept). */
export function cardsFor(slug: string | null | undefined): EvidenceCard[] {
  return buildCards(resolveConcept(slug));
}

export const hasLimits = (card: EvidenceCard): boolean => !!card.limits;

export interface EvidenceFilter {
  /** layers switched on */
  kinds: readonly CardKind[];
  /** 'all', or one status: then only cards carrying that status label remain (cards without a status are left out) */
  status: KnowledgeStatus | 'all';
  /** only cards with stated limits */
  limitsOnly: boolean;
  /** 'all', or one source id: then only cards citing it remain */
  source: string;
}

export const NO_FILTER: EvidenceFilter = { kinds: KIND_ORDER, status: 'all', limitsOnly: false, source: 'all' };

export const filterByKinds = (cards: EvidenceCard[], kinds: readonly CardKind[]): EvidenceCard[] => cards.filter((c) => kinds.includes(c.kind));
export const filterByStatus = (cards: EvidenceCard[], status: KnowledgeStatus | 'all'): EvidenceCard[] => (status === 'all' ? cards : cards.filter((c) => c.status === status));
export const filterByLimits = (cards: EvidenceCard[], limitsOnly: boolean): EvidenceCard[] => (limitsOnly ? cards.filter(hasLimits) : cards);
export const filterBySource = (cards: EvidenceCard[], source: string): EvidenceCard[] => (source === 'all' ? cards : cards.filter((c) => c.sources.includes(source)));

export function filterCards(cards: EvidenceCard[], f: EvidenceFilter): EvidenceCard[] {
  return filterBySource(filterByLimits(filterByStatus(filterByKinds(cards, f.kinds), f.status), f.limitsOnly), f.source);
}

/** How many cards each layer holds. Every kind is present, with 0 when the concept has none. */
export function countByKind(cards: EvidenceCard[]): Record<CardKind, number> {
  const out = { term: 0, finding: 0, history: 0, open: 0, misconception: 0, record: 0 } as Record<CardKind, number>;
  for (const c of cards) out[c.kind] += 1;
  return out;
}

/** The statuses that occur among the cards, in first-seen order. */
export function statusesIn(cards: EvidenceCard[]): KnowledgeStatus[] {
  return [...new Set(cards.map((c) => c.status).filter((s): s is KnowledgeStatus => !!s))];
}

/** The source ids that occur among the cards, in first-seen order. */
export function sourcesIn(cards: EvidenceCard[]): string[] {
  return [...new Set(cards.flatMap((c) => c.sources))];
}

export interface CardComparison {
  sameKind: boolean;
  /** null when at least one of the two carries no status label, so there is nothing to compare */
  sameStatus: boolean | null;
  /** source ids both cards cite. Sharing a source is not agreement. */
  sharedSources: string[];
}

export function compareCards(a: EvidenceCard, b: EvidenceCard): CardComparison {
  return {
    sameKind: a.kind === b.kind,
    sameStatus: a.status && b.status ? a.status === b.status : null,
    sharedSources: a.sources.filter((s) => b.sources.includes(s)),
  };
}

export const SHOW_STATES = ['terms', 'limits', 'layers', 'compare'] as const;
export type ShowState = (typeof SHOW_STATES)[number];

export interface EntryState { kinds: CardKind[]; limitsOnly: boolean; a: string | null; b: string | null }

/**
 * The state a `show` entry opens with.
 *  - 'terms': the term layer only, with the first two terms in the compare slots.
 *  - 'limits': findings only, restricted to those with stated limits.
 *  - 'layers' (and no `show` at all): every layer on, nothing in the compare slots.
 *  - 'compare': every layer on; the compare slots come from the address (`a`, `b`), and the page opens at the comparison.
 */
export function entryState(show: ShowState | '', cards: EvidenceCard[]): EntryState {
  if (show === 'terms') {
    const terms = filterByKinds(cards, ['term']);
    return { kinds: ['term'], limitsOnly: false, a: terms[0]?.id ?? null, b: terms[1]?.id ?? null };
  }
  if (show === 'limits') return { kinds: ['finding'], limitsOnly: true, a: null, b: null };
  return { kinds: [...KIND_ORDER], limitsOnly: false, a: null, b: null };
}

/** Layers in the address: kinds joined by dots in page order; "none" when every layer is off. */
export function encodeKinds(kinds: readonly CardKind[]): string {
  const on = KIND_ORDER.filter((k) => kinds.includes(k));
  return on.length ? on.join('.') : 'none';
}

/** Reads `encodeKinds` output. Unknown names are dropped; null (no parameter) gives null so the caller can use its default. */
export function decodeKinds(raw: string | null): CardKind[] | null {
  if (raw === null || raw === '') return null;
  const parts = raw.split('.');
  return KIND_ORDER.filter((k) => parts.includes(k));
}
