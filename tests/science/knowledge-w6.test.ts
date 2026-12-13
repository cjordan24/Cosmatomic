/**
 * Expansion Wave 6 — user decision of 2026-12-13: register each concept's `prerequisites` and `related`
 * lists as Relationships edges, so concepts with no simulation (e.g. photosynthesis) are no longer isolated.
 * The edges are editorial (types builds-on / related-to): they cite no Source and say so.
 */
import { describe, expect, it } from 'vitest';
import { CONCEPTS, SIMULATIONS, registerKnowledgeEntities } from '@/shared/knowledge/index';
import { allRelationships, relationshipsFrom, relationshipsTo } from '@/shared/scientific-relationships/registry';
import { EDITORIAL_SOURCE_TEXT, VERBS, degree, edgeSource, isEditorial } from '@/shared/scientific-relationships/graph';

registerKnowledgeEntities();
const editorial = () => allRelationships().filter(isEditorial);

describe('W6: concept links as graph edges', () => {
  it('one builds-on edge per prerequisite, from the concept to its prerequisite', () => {
    const expected = CONCEPTS.flatMap((c) => c.prerequisites.map((p) => `concept:${c.slug}>concept:${p}`)).sort();
    const got = editorial().filter((r) => r.type === 'builds-on').map((r) => `${r.from}>${r.to}`).sort();
    expect(got).toEqual(expected);
  });

  it('one related-to edge per unordered related pair, never a self-link', () => {
    const pairs = new Set(CONCEPTS.flatMap((c) => c.related.filter((r) => r !== c.slug).map((r) => [c.slug, r].sort().join('|'))));
    const rel = editorial().filter((r) => r.type === 'related-to');
    expect(rel.length).toBe(pairs.size);
    expect(new Set(rel.map((r) => [r.from, r.to].map((x) => x.replace('concept:', '')).sort().join('|')))).toEqual(pairs);
    expect(rel.every((r) => r.from !== r.to)).toBe(true);
  });

  it('editorial edges cite no Source and are labelled as editorial', () => {
    for (const r of editorial()) {
      expect(r.source).toBe(EDITORIAL_SOURCE_TEXT);
      expect(edgeSource(r)).toEqual({ id: null, text: EDITORIAL_SOURCE_TEXT });
      expect(r.from.startsWith('concept:') && r.to.startsWith('concept:')).toBe(true);
    }
    expect(VERBS['builds-on']).toEqual(['builds on', 'needed for']);
  });

  it('every concept now has at least one relationship; photosynthesis is no longer isolated', () => {
    expect(CONCEPTS.filter((c) => degree(`concept:${c.slug}`) === 0).map((c) => c.slug)).toEqual([]);
    const id = 'concept:photosynthesis';
    expect(SIMULATIONS.some((s) => s.concepts.includes('photosynthesis'))).toBe(false);
    expect(relationshipsFrom(id).length + relationshipsTo(id).length).toBeGreaterThan(0);
  });

  it('registration stays idempotent', () => {
    const n = allRelationships().length;
    registerKnowledgeEntities();
    expect(allRelationships().length).toBe(n);
  });
});
