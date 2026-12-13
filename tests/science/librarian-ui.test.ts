/**
 * T-E4: pure helpers behind the Librarian overlay — match highlighting, result grouping and keyboard order,
 * empty-state detection, the open shortcut and level/fidelity chips. Synthetic LibResult fixtures only.
 */
import { describe, expect, it } from 'vitest';
import { chipsFor, groupResult, highlightSegments, isEmptyResult, isOpenShortcut, TYPE_LABEL, TYPE_ORDER } from '@/ui/Librarian';
import type { LibDoc, LibDocType, LibHit, LibResult } from '@/shared/librarian/contract';

const doc = (id: string, type: LibDocType, extra: Partial<LibDoc> = {}): LibDoc => ({
  id, type, title: id, aliases: [], category: 'x', text: '', keywords: [], route: `#/${id}`, ...extra,
});
const hit = (d: LibDoc, matched: string[] = []): LibHit => ({ doc: d, score: 1, matched, excerpt: '', route: d.route });
const res = (p: Partial<LibResult>): LibResult => ({ query: 'q', normalized: 'q', intent: 'find', hits: [], suggestions: [], related: [], ...p });

describe('highlightSegments', () => {
  it('marks every case-insensitive occurrence and keeps the text intact', () => {
    const s = highlightSegments('Mitosis and mitosis', ['mitosis']);
    expect(s).toEqual([{ text: 'Mitosis', hit: true }, { text: ' and ', hit: false }, { text: 'mitosis', hit: true }]);
    expect(s.map((x) => x.text).join('')).toBe('Mitosis and mitosis');
  });
  it('merges overlapping terms and ignores 1-char terms', () => {
    expect(highlightSegments('photosynthesis', ['photo', 'tosyn', 'a'])).toEqual([{ text: 'photosyn', hit: true }, { text: 'thesis', hit: false }]);
  });
  it('handles no match, no terms and empty text', () => {
    expect(highlightSegments('cell', ['dna'])).toEqual([{ text: 'cell', hit: false }]);
    expect(highlightSegments('cell', [])).toEqual([{ text: 'cell', hit: false }]);
    expect(highlightSegments('', ['x'])).toEqual([]);
  });
  it('treats regex metacharacters literally', () => {
    expect(highlightSegments('a (b) c', ['(b)'])).toEqual([{ text: 'a ', hit: false }, { text: '(b)', hit: true }, { text: ' c', hit: false }]);
  });
});

describe('groupResult', () => {
  const mit = doc('concept:mitosis', 'concept');
  const mei = doc('concept:meiosis', 'concept');
  const sim = doc('simulation:mitosis', 'simulation');
  const gl = doc('glossary:chromatid', 'glossary');
  const rel = doc('concept:cell-cycle', 'concept');

  it('orders direct, compare, type groups (TYPE_ORDER), related; flat follows display order', () => {
    const r = res({ direct: hit(mit), compare: [hit(mit), hit(mei)], hits: [hit(gl), hit(sim), hit(mit), hit(mei)], related: [hit(rel)] });
    const { groups, flat } = groupResult(r);
    expect(groups.map((g) => g.section)).toEqual(['direct', 'compare', 'simulation', 'glossary', 'related']);
    expect(flat.map((f) => f.hit.doc.id)).toEqual(['concept:mitosis', 'concept:meiosis', 'simulation:mitosis', 'glossary:chromatid', 'concept:cell-cycle']);
    expect(new Set(flat.map((f) => f.key)).size).toBe(flat.length);
  });
  it('null result gives nothing', () => {
    expect(groupResult(null)).toEqual({ groups: [], flat: [] });
  });
  it('every LibDocType has a label and a place in the order', () => {
    const all: LibDocType[] = ['concept', 'simulation', 'glossary', 'view', 'entity', 'encyclopedia', 'index-section'];
    for (const t of all) { expect(TYPE_ORDER).toContain(t); expect(TYPE_LABEL[t]).toBeTruthy(); }
  });
});

describe('isEmptyResult', () => {
  it('only true when no direct, compare, hits or related', () => {
    expect(isEmptyResult(null)).toBe(false);
    expect(isEmptyResult(res({ notice: 'n', suggestions: ['mitosis'] }))).toBe(true);
    expect(isEmptyResult(res({ related: [hit(doc('a', 'concept'))] }))).toBe(false);
  });
});

describe('isOpenShortcut', () => {
  const k = (p: Partial<KeyboardEvent>) => ({ key: 'k', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...p });
  it('Ctrl+K and ⌘+K open; plain k, / and shifted/alt variants do not', () => {
    expect(isOpenShortcut(k({ ctrlKey: true }))).toBe(true);
    expect(isOpenShortcut(k({ metaKey: true, key: 'K' }))).toBe(true);
    expect(isOpenShortcut(k({}))).toBe(false);
    expect(isOpenShortcut(k({ key: '/', ctrlKey: true }))).toBe(false);
    expect(isOpenShortcut(k({ ctrlKey: true, shiftKey: true }))).toBe(false);
    expect(isOpenShortcut(k({ metaKey: true, altKey: true }))).toBe(false);
  });
});

describe('chipsFor', () => {
  it('shows the requested level when the doc has it, else all levels; fidelity only if present', () => {
    const d = doc('concept:gravity', 'concept', { levels: ['foundational', 'advanced'] });
    expect(chipsFor(hit(d), 'advanced')).toEqual(['advanced']);
    expect(chipsFor(hit(d), 'intermediate')).toEqual(['foundational', 'advanced']);
    expect(chipsFor(hit(doc('v', 'view')))).toEqual([]);
    expect(chipsFor(hit({ ...doc('simulation:x', 'simulation'), fidelity: 'qualitative' } as LibDoc))).toEqual(['qualitative']);
  });
});
