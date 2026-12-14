/**
 * Index tab — pure helpers (no React, no knowledge-data imports) so they can be unit-tested in node.
 * Tested by tests/science/index-ui.test.ts.
 */
import type { Discipline, Fidelity, Level, SimulationSpec } from '@/shared/knowledge/schema';

/** Minimal tree shape; TaxonomyNode satisfies it. */
export interface TreeNodeLike { id: string; children?: TreeNodeLike[] }

export type IndexTab = 'toc' | 'az' | 'glossary' | 'sims' | 'concept';

export const LEVELS: Level[] = ['foundational', 'intermediate', 'advanced'];

export const DISCIPLINES: Discipline[] = ['physics', 'astronomy', 'chemistry', 'biology', 'earth', 'atmosphere', 'mathematics', 'engineering', 'psychology', 'philosophy', 'anthropology', 'history'];

export const DISCIPLINE_LABEL: Record<Discipline, string> = {
  physics: 'Physics', astronomy: 'Astronomy', chemistry: 'Chemistry', biology: 'Biology',
  earth: 'Earth science', atmosphere: 'Atmosphere and weather', mathematics: 'Mathematics', engineering: 'Engineering',
  psychology: 'Psychology and neuroscience', philosophy: 'Philosophy', anthropology: 'Anthropology and religious studies', history: 'History and chronology',
};

export const FIDELITY_LABEL: Record<Fidelity, string> = {
  quantitative: 'Quantitative', qualitative: 'Qualitative', conceptual: 'Conceptual',
};

export const FIDELITY_HINT: Record<Fidelity, string> = {
  quantitative: 'Solves stated equations; numbers on screen follow from the inputs.',
  qualitative: 'Real relationships (signs, trends, ratios), but simplified and not to scale.',
  conceptual: 'A labelled illustration of a sequence or mechanism; not a predictive model.',
};

/**
 * Parse the route path into an Index tab. Accepts the path with or without the leading 'index'
 * segment (['index','concept','x'] and ['concept','x'] are equivalent).
 */
export function parseIndexPath(path: string[]): { tab: IndexTab; slug: string | null } {
  const p = path[0] === 'index' ? path.slice(1) : path;
  switch (p[0]) {
    case 'az': return { tab: 'az', slug: null };
    case 'glossary': return { tab: 'glossary', slug: null };
    case 'sims': return { tab: 'sims', slug: null };
    case 'concept': return p[1] ? { tab: 'concept', slug: p[1] } : { tab: 'toc', slug: null };
    default: return { tab: 'toc', slug: null };
  }
}

/** `?level=` → Level; anything unknown falls back to foundational. */
export function parseLevel(raw: string | null | undefined): Level {
  return (LEVELS as string[]).includes(raw ?? '') ? (raw as Level) : 'foundational';
}

/**
 * Pick the level to show: the requested one if the concept has it, otherwise the nearest lower one
 * that exists (foundational always exists per the schema).
 */
export function resolveLevel(requested: Level, available: Partial<Record<Level, unknown>>): Level {
  for (let i = LEVELS.indexOf(requested); i >= 0; i--) if (available[LEVELS[i]]) return LEVELS[i];
  return 'foundational';
}

/** First-letter bucket key: A–Z, or '#' for anything else (digits, symbols, Greek…). Accents are folded. */
export function letterOf(label: string): string {
  const c = label.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().charAt(0).toUpperCase();
  return c >= 'A' && c <= 'Z' ? c : '#';
}

export const ALPHABET: string[] = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];

/** Group items alphabetically by label. Returns buckets in ALPHABET order (empty letters omitted), items sorted. */
export function azBuckets<T>(items: T[], label: (t: T) => string): { letter: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const it of items) {
    const k = letterOf(label(it));
    const arr = map.get(k);
    if (arr) arr.push(it); else map.set(k, [it]);
  }
  return ALPHABET.filter((l) => map.has(l)).map((letter) => ({
    letter,
    items: map.get(letter)!.sort((a, b) => label(a).localeCompare(label(b), 'en', { sensitivity: 'base' })),
  }));
}

/** A row of the visible tree (for roving-tabindex keyboard navigation). */
export interface TreeRow { id: string; depth: number; parent: string | null; hasChildren: boolean }

/** Depth-first list of rows visible given the expanded set. */
export function visibleRows(roots: TreeNodeLike[], expanded: ReadonlySet<string>): TreeRow[] {
  const out: TreeRow[] = [];
  const walk = (nodes: TreeNodeLike[], depth: number, parent: string | null) => {
    for (const n of nodes) {
      const kids = n.children ?? [];
      out.push({ id: n.id, depth, parent, hasChildren: kids.length > 0 });
      if (expanded.has(n.id) && kids.length) walk(kids, depth + 1, n.id);
    }
  };
  walk(roots, 0, null);
  return out;
}

/** Ids of the ancestors of `id` (root first, excluding `id`), or null if not found. */
export function ancestorsOf(roots: TreeNodeLike[], id: string): string[] | null {
  const walk = (nodes: TreeNodeLike[], trail: string[]): string[] | null => {
    for (const n of nodes) {
      if (n.id === id) return trail;
      const r = n.children ? walk(n.children, [...trail, n.id]) : null;
      if (r) return r;
    }
    return null;
  };
  return walk(roots, []);
}

export type TreeKey = 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

/**
 * WAI-ARIA tree keyboard model. Given the focused row and a key, return the next focused id and
 * an optional expand/collapse action.
 */
export function treeKey(rows: TreeRow[], focused: string, key: TreeKey, expanded: ReadonlySet<string>):
  { focus: string; toggle?: { id: string; open: boolean } } {
  const i = Math.max(0, rows.findIndex((r) => r.id === focused));
  const row = rows[i];
  if (!row) return { focus: focused };
  switch (key) {
    case 'ArrowDown': return { focus: rows[Math.min(rows.length - 1, i + 1)].id };
    case 'ArrowUp': return { focus: rows[Math.max(0, i - 1)].id };
    case 'Home': return { focus: rows[0].id };
    case 'End': return { focus: rows[rows.length - 1].id };
    case 'ArrowRight':
      if (row.hasChildren && !expanded.has(row.id)) return { focus: row.id, toggle: { id: row.id, open: true } };
      if (row.hasChildren && rows[i + 1]?.parent === row.id) return { focus: rows[i + 1].id };
      return { focus: row.id };
    case 'ArrowLeft':
      if (row.hasChildren && expanded.has(row.id)) return { focus: row.id, toggle: { id: row.id, open: false } };
      return { focus: row.parent ?? row.id };
  }
}

/** Group simulations by discipline (DISCIPLINES order, empty groups omitted), each group sorted by title. */
export function groupByDiscipline(sims: SimulationSpec[]): { discipline: Discipline; sims: SimulationSpec[] }[] {
  return DISCIPLINES
    .map((d) => ({ discipline: d, sims: sims.filter((s) => s.discipline === d).sort((a, b) => a.title.localeCompare(b.title)) }))
    .filter((g) => g.sims.length > 0);
}

/** Case-insensitive substring filter over several fields. Empty query keeps everything. */
export function matchesQuery(q: string, ...fields: (string | undefined | string[])[]): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return fields.some((f) => (Array.isArray(f) ? f.join(' ') : f ?? '').toLowerCase().includes(s));
}
