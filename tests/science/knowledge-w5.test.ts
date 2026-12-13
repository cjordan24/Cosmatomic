/**
 * Expansion Wave 5 — user decisions of 2026-12-13:
 *  1. every concept has all three levels (the 32 missing advanced levels written to their sources);
 *  2. knowledge entities in Relationships get their own environment ("Index & simulations"), not "Spectral";
 *  3. source judgement calls: johnson-fundamentals-ee kept, mccarty-2025-cell-size accepted.
 */
import { describe, expect, it } from 'vitest';
import { CONCEPTS, registerKnowledgeEntities } from '@/shared/knowledge/index';
import { SOURCES } from '@/shared/sources/sources';
import { allEntities } from '@/shared/scientific-relationships/registry';
import { entityMode } from '@/shared/scientific-relationships/graph';

describe('W5: levels', () => {
  it('every concept has an advanced level with body text', () => {
    expect(CONCEPTS.filter((c) => !c.levels.advanced?.body.length).map((c) => c.slug)).toEqual([]);
  });
  it('every equation defines each variable', () => {
    const bad = CONCEPTS.flatMap((c) => (c.equations ?? []).filter((e) => !e.variables.length).map((e) => `${c.slug}: ${e.expr}`));
    expect(bad).toEqual([]);
  });
});

describe('W5: Relationships environment', () => {
  it('concepts and simulations are in the index environment', () => {
    registerKnowledgeEntities();
    const ks = allEntities().filter((e) => e.kind === 'concept' || e.kind === 'simulation');
    expect(ks.length).toBeGreaterThan(CONCEPTS.length);
    for (const e of ks) {
      // Directory entries for existing views (existingRoute, e.g. wave-lab → #/spectral/lab) keep that view's environment.
      const own = e.route?.startsWith('#/index') || e.route?.startsWith('#/sim');
      if (own) expect(entityMode(e), e.id).toBe('index');
      else expect(entityMode(e), e.id).not.toBe('index');
    }
    expect(entityMode(ks.find((e) => e.id === 'simulation:wave-lab')!)).toBe('spectral');
  });
});

describe('W5: source judgement calls', () => {
  it.each(['johnson-fundamentals-ee', 'mccarty-2025-cell-size'])('%s is kept in the Source index', (id) => {
    expect(SOURCES.some((s) => s.id === id)).toBe(true);
  });
});
