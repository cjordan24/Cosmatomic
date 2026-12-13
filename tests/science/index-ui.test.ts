/**
 * T-D2 — Index UI pure helpers (src/modes/index/helpers.ts): route parsing, level fallback,
 * A–Z bucketing, tree keyboard model, simulation grouping. Plus: every Index link the UI would
 * build from the knowledge layer resolves.
 */
import { describe, expect, it } from 'vitest';
import {
  ALPHABET, ancestorsOf, azBuckets, groupByDiscipline, letterOf, matchesQuery, parseIndexPath, parseLevel,
  resolveLevel, treeKey, visibleRows, type TreeNodeLike,
} from '@/modes/index/helpers';
import { CONCEPTS, TAXONOMY, nodePath } from '@/shared/knowledge/index';
import type { SimulationSpec } from '@/shared/knowledge/schema';

describe('parseIndexPath', () => {
  it('maps D6 routes with or without the leading segment', () => {
    expect(parseIndexPath(['index'])).toEqual({ tab: 'toc', slug: null });
    expect(parseIndexPath([])).toEqual({ tab: 'toc', slug: null });
    expect(parseIndexPath(['index', 'az'])).toEqual({ tab: 'az', slug: null });
    expect(parseIndexPath(['glossary'])).toEqual({ tab: 'glossary', slug: null });
    expect(parseIndexPath(['index', 'sims'])).toEqual({ tab: 'sims', slug: null });
    expect(parseIndexPath(['index', 'concept', 'mitosis'])).toEqual({ tab: 'concept', slug: 'mitosis' });
    expect(parseIndexPath(['index', 'concept'])).toEqual({ tab: 'toc', slug: null });
    expect(parseIndexPath(['index', 'nonsense'])).toEqual({ tab: 'toc', slug: null });
  });
});

describe('levels', () => {
  it('parses ?level= with a foundational fallback', () => {
    expect(parseLevel('advanced')).toBe('advanced');
    expect(parseLevel('intermediate')).toBe('intermediate');
    expect(parseLevel(null)).toBe('foundational');
    expect(parseLevel('expert')).toBe('foundational');
  });
  it('falls back to the nearest lower written level', () => {
    expect(resolveLevel('advanced', { foundational: 1, intermediate: 1 })).toBe('intermediate');
    expect(resolveLevel('advanced', { foundational: 1 })).toBe('foundational');
    expect(resolveLevel('intermediate', { foundational: 1, advanced: 1 })).toBe('foundational');
    expect(resolveLevel('advanced', { foundational: 1, intermediate: 1, advanced: 1 })).toBe('advanced');
  });
});

describe('A–Z', () => {
  it('buckets by folded first letter, symbols under #', () => {
    expect(letterOf('Évolution')).toBe('E');
    expect(letterOf('  ohm')).toBe('O');
    expect(letterOf('3D printing')).toBe('#');
    expect(letterOf('α decay')).toBe('#');
    const b = azBuckets(['beta', 'Alpha', 'apple', '2nd law', 'zeta'], (s) => s);
    expect(b.map((x) => x.letter)).toEqual(['A', 'B', 'Z', '#']);
    expect(b[0].items).toEqual(['Alpha', 'apple']);
    expect(ALPHABET).toHaveLength(27);
  });
  it('handles empty input', () => {
    expect(azBuckets([], (s: string) => s)).toEqual([]);
  });
  it('matchesQuery is case-insensitive over strings and arrays', () => {
    expect(matchesQuery('', 'x')).toBe(true);
    expect(matchesQuery('MITO', 'Mitosis')).toBe(true);
    expect(matchesQuery('karyo', 'x', ['karyokinesis'])).toBe(true);
    expect(matchesQuery('zzz', 'x', undefined, ['y'])).toBe(false);
  });
});

describe('tree keyboard model', () => {
  const T: TreeNodeLike[] = [
    { id: 'a', children: [{ id: 'a1' }, { id: 'a2', children: [{ id: 'a2x' }] }] },
    { id: 'b' },
  ];
  it('lists only visible rows', () => {
    expect(visibleRows(T, new Set()).map((r) => r.id)).toEqual(['a', 'b']);
    expect(visibleRows(T, new Set(['a'])).map((r) => r.id)).toEqual(['a', 'a1', 'a2', 'b']);
    expect(visibleRows(T, new Set(['a', 'a2'])).map((r) => [r.id, r.depth])).toEqual([['a', 0], ['a1', 1], ['a2', 1], ['a2x', 2], ['b', 0]]);
  });
  it('follows the WAI-ARIA tree pattern', () => {
    const closed = new Set<string>();
    let rows = visibleRows(T, closed);
    expect(treeKey(rows, 'a', 'ArrowRight', closed)).toEqual({ focus: 'a', toggle: { id: 'a', open: true } });
    const open = new Set(['a']);
    rows = visibleRows(T, open);
    expect(treeKey(rows, 'a', 'ArrowRight', open)).toEqual({ focus: 'a1' });
    expect(treeKey(rows, 'a1', 'ArrowLeft', open)).toEqual({ focus: 'a' });
    expect(treeKey(rows, 'a', 'ArrowLeft', open)).toEqual({ focus: 'a', toggle: { id: 'a', open: false } });
    expect(treeKey(rows, 'a2', 'ArrowDown', open)).toEqual({ focus: 'b' });
    expect(treeKey(rows, 'b', 'ArrowDown', open)).toEqual({ focus: 'b' });
    expect(treeKey(rows, 'a', 'ArrowUp', open)).toEqual({ focus: 'a' });
    expect(treeKey(rows, 'a1', 'Home', open)).toEqual({ focus: 'a' });
    expect(treeKey(rows, 'a1', 'End', open)).toEqual({ focus: 'b' });
    expect(treeKey(rows, 'b', 'ArrowRight', open)).toEqual({ focus: 'b' });
  });
  it('finds ancestors for ?node= deep links', () => {
    expect(ancestorsOf(T, 'a2x')).toEqual(['a', 'a2']);
    expect(ancestorsOf(T, 'b')).toEqual([]);
    expect(ancestorsOf(T, 'missing')).toBeNull();
  });
});

describe('simulation grouping', () => {
  it('groups in discipline order and sorts by title', () => {
    const s = (slug: string, discipline: SimulationSpec['discipline'], title: string) =>
      ({ slug, discipline, title, summary: '', fidelity: 'conceptual', limitations: [], concepts: [], sources: [] }) as SimulationSpec;
    const g = groupByDiscipline([s('x', 'biology', 'Zeta'), s('y', 'physics', 'P'), s('z', 'biology', 'Alpha')]);
    expect(g.map((x) => x.discipline)).toEqual(['physics', 'biology']);
    expect(g[1].sims.map((x) => x.title)).toEqual(['Alpha', 'Zeta']);
  });
});

describe('knowledge links the Index renders', () => {
  it('every concept taxonomy parent resolves to a breadcrumb', () => {
    for (const c of CONCEPTS) {
      const parent = c.taxonomy[c.taxonomy.length - 1];
      expect(nodePath(parent).length, `${c.slug} → ${parent}`).toBeGreaterThan(0);
    }
  });
  it('every taxonomy id is reachable by the tree helpers', () => {
    const ids: string[] = [];
    const walk = (ns: TreeNodeLike[]) => ns.forEach((n) => { ids.push(n.id); if (n.children) walk(n.children); });
    walk(TAXONOMY);
    for (const id of ids) expect(ancestorsOf(TAXONOMY, id)).not.toBeNull();
  });
});
