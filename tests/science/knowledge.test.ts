/**
 * Knowledge layer integrity (T-K1, manifest D1/D3). Content is written by several agents in parallel;
 * this test is the gate that keeps ids, links, sources and routes honest. Do not weaken it to make
 * content pass: fix the content.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CONCEPTS, GLOSSARY, SIMULATIONS, KNOWLEDGE_SOURCES, TAXONOMY,
  conceptsUnder, getConcept, getSimulation, getTerm, nodePath, registerKnowledgeEntities, taxonomyPathResolves,
} from '@/shared/knowledge';
import type { Discipline, TaxonomyNode } from '@/shared/knowledge/schema';
import { SOURCES } from '@/shared/sources/sources';
import { allRelationships, getEntity } from '@/shared/scientific-relationships/registry';

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DISCIPLINES: Discipline[] = ['physics', 'astronomy', 'chemistry', 'biology', 'earth', 'atmosphere', 'mathematics', 'engineering', 'psychology', 'philosophy', 'anthropology', 'history'];
const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);

const allNodes = (nodes: TaxonomyNode[]): TaxonomyNode[] => nodes.flatMap((n) => [n, ...allNodes(n.children ?? [])]);
const depth = (n: TaxonomyNode): number => 1 + Math.max(0, ...(n.children ?? []).map(depth));
const dupes = (xs: string[]) => xs.filter((x, i) => xs.indexOf(x) !== i);

// ---- routes handled by src/App.tsx: `#/<mode>` and, where App switches on path[1], `#/<mode>/<sub>` ----
const APP = readFileSync('src/App.tsx', 'utf8');
const VIEW_CODE = APP.slice(APP.indexOf('let view'));
const MODE_SUBS = new Map<string, Set<string>>();
{
  const marks = [...VIEW_CODE.matchAll(/mode === '([a-z-]+)'/g)];
  marks.forEach((m, i) => {
    const seg = VIEW_CODE.slice(m.index, marks[i + 1]?.index ?? VIEW_CODE.length);
    const subs = MODE_SUBS.get(m[1]) ?? new Set<string>();
    for (const s of seg.matchAll(/path\[1\] === '([a-z0-9-]+)'/g)) subs.add(s[1]);
    MODE_SUBS.set(m[1], subs);
  });
}
function routeProblem(route: string): string | null {
  const m = /^#\/([a-z-]+)(?:\/([a-z0-9-]+))?(?:[/?].*)?$/.exec(route);
  if (!m) return 'not a #/<mode>[/<view>] route';
  const subs = MODE_SUBS.get(m[1]);
  if (!subs) return `mode "${m[1]}" is not handled in src/App.tsx`;
  if (m[2] && subs.size > 0 && !subs.has(m[2])) return `view "${m[1]}/${m[2]}" is not handled in src/App.tsx`;
  return null;
}

describe('App route parser (sanity)', () => {
  it('finds the known modes and rejects unknown views', () => {
    for (const mode of ['atomic', 'cosmic', 'spectral', 'biologic', 'engineering', 'meteorology', 'time', 'dimensions', 'perception', 'traditions']) expect(MODE_SUBS.has(mode), mode).toBe(true);
    expect(routeProblem('#/biologic/cells')).toBeNull();
    expect(routeProblem('#/engineering/machines?tab=circuits')).toBeNull();
    expect(routeProblem('#/biologic/no-such-view')).not.toBeNull();
    expect(routeProblem('#/nowhere')).not.toBeNull();
  });
});

describe('taxonomy', () => {
  const nodes = allNodes(TAXONOMY);
  it('has exactly the 12 schema disciplines as roots, each 2–3 levels below the root', () => {
    expect(TAXONOMY.map((n) => n.id)).toEqual(DISCIPLINES);
    for (const root of TAXONOMY) {
      const d = depth(root) - 1;
      expect(d, root.id).toBeGreaterThanOrEqual(2);
      expect(d, root.id).toBeLessThanOrEqual(3);
    }
  });
  it('node ids are kebab-case and unique across the whole tree', () => {
    for (const n of nodes) expect(n.id, n.id).toMatch(KEBAB);
    expect(dupes(nodes.map((n) => n.id))).toEqual([]);
  });
  it('nodePath gives a root-first breadcrumb for every node', () => {
    for (const n of nodes) {
      const p = nodePath(n.id);
      expect(p.at(-1)?.id, n.id).toBe(n.id);
      expect(DISCIPLINES).toContain(p[0].id);
    }
    expect(nodePath('no-such-node')).toEqual([]);
  });
  it('every view route is handled in src/App.tsx', () => {
    const bad = nodes.flatMap((n) => (n.views ?? []).map((v) => [n.id, v.route, routeProblem(v.route)] as const)).filter((x) => x[2]);
    expect(bad).toEqual([]);
  });
});

describe('concepts', () => {
  it('slugs are kebab-case and unique', () => {
    const bad = CONCEPTS.filter((c) => !KEBAB.test(c.slug)).map((c) => c.slug);
    expect(bad).toEqual([]);
    expect(dupes(CONCEPTS.map((c) => c.slug))).toEqual([]);
  });
  it('every concept has a foundational level with text', () => {
    const bad = CONCEPTS.filter((c) => !c.levels?.foundational?.body?.length || c.levels.foundational.body.some((p) => !p.trim())).map((c) => c.slug);
    expect(bad).toEqual([]);
  });
  it('no concept is orphaned: taxonomy is a valid root-first path starting at its own discipline', () => {
    const bad = CONCEPTS.filter((c) => !taxonomyPathResolves(c.taxonomy) || c.taxonomy[0] !== c.discipline).map((c) => `${c.slug}: [${c.taxonomy.join(', ')}]`);
    expect(bad).toEqual([]);
    for (const c of CONCEPTS) if (taxonomyPathResolves(c.taxonomy)) expect(conceptsUnder(c.taxonomy[0]).includes(c)).toBe(true);
  });
  it('every prerequisite, related, simulation and term slug resolves', () => {
    const bad: string[] = [];
    for (const c of CONCEPTS) {
      for (const s of c.prerequisites) if (!getConcept(s)) bad.push(`${c.slug} prerequisite → ${s}`);
      for (const s of c.related) if (!getConcept(s)) bad.push(`${c.slug} related → ${s}`);
      for (const s of c.simulations) if (!getSimulation(s)) bad.push(`${c.slug} simulation → ${s}`);
      for (const s of c.terms) if (!getTerm(s)) bad.push(`${c.slug} term → ${s}`);
      if (c.prerequisites.includes(c.slug) || c.related.includes(c.slug)) bad.push(`${c.slug} links to itself`);
    }
    expect(bad).toEqual([]);
  });
  it('every view route is handled in src/App.tsx', () => {
    const bad = CONCEPTS.flatMap((c) => c.views.map((v) => [c.slug, v.route, routeProblem(v.route)] as const)).filter((x) => x[2]);
    expect(bad).toEqual([]);
  });
  it('the prerequisite graph is acyclic', () => {
    const state = new Map<string, 1 | 2>(); // 1 = on stack, 2 = done
    const cycles: string[] = [];
    const visit = (slug: string, stack: string[]) => {
      if (state.get(slug) === 2) return;
      if (state.get(slug) === 1) { cycles.push([...stack.slice(stack.indexOf(slug)), slug].join(' → ')); return; }
      state.set(slug, 1);
      for (const p of getConcept(slug)?.prerequisites ?? []) visit(p, [...stack, slug]);
      state.set(slug, 2);
    };
    for (const c of CONCEPTS) visit(c.slug, []);
    expect(cycles).toEqual([]);
  });
  it('summaries are one sentence of at most 160 characters', () => {
    const bad = CONCEPTS.filter((c) => !c.summary.trim() || c.summary.length > 160).map((c) => c.slug);
    expect(bad).toEqual([]);
  });
});

describe('glossary', () => {
  it('slugs are kebab-case and unique; concept links resolve', () => {
    expect(GLOSSARY.filter((t) => !KEBAB.test(t.slug)).map((t) => t.slug)).toEqual([]);
    expect(dupes(GLOSSARY.map((t) => t.slug))).toEqual([]);
    expect(GLOSSARY.filter((t) => t.concept && !getConcept(t.concept)).map((t) => `${t.slug} → ${t.concept}`)).toEqual([]);
  });
});

describe('simulations', () => {
  it('slugs are kebab-case and unique; concept links resolve', () => {
    expect(SIMULATIONS.filter((s) => !KEBAB.test(s.slug)).map((s) => s.slug)).toEqual([]);
    expect(dupes(SIMULATIONS.map((s) => s.slug))).toEqual([]);
    expect(SIMULATIONS.flatMap((s) => s.concepts.filter((c) => !getConcept(c)).map((c) => `${s.slug} → ${c}`))).toEqual([]);
  });
  it('existingRoute is handled in src/App.tsx; new simulations have a loader', () => {
    const bad = SIMULATIONS.flatMap((s) => {
      if (s.existingRoute) { const p = routeProblem(s.existingRoute); return p ? [`${s.slug}: ${s.existingRoute} (${p})`] : []; }
      return s.load ? [] : [`${s.slug}: neither existingRoute nor load`];
    });
    expect(bad).toEqual([]);
  });
});

describe('sources', () => {
  it('knowledge sources have unique ids, a URL and verifiedOn, and do not collide with the Source index', () => {
    // T-INT merges KNOWLEDGE_SOURCES into SOURCES (sources.ts hook), so a collision shows up as a duplicate id there.
    expect(dupes(KNOWLEDGE_SOURCES.map((s) => s.id))).toEqual([]);
    expect(dupes(SOURCES.map((s) => s.id))).toEqual([]);
    expect(KNOWLEDGE_SOURCES.every((k) => SOURCES.includes(k))).toBe(true);
    expect(KNOWLEDGE_SOURCES.filter((s) => !/^https?:\/\//.test(s.url) || !/^\d{4}-\d{2}-\d{2}$/.test(s.verifiedOn)).map((s) => s.id)).toEqual([]);
  });
  it('every source id on a concept, term, simulation or history note exists in SOURCES ∪ KNOWLEDGE_SOURCES', () => {
    const bad: string[] = [];
    const check = (owner: string, ids: string[] | undefined) => { for (const id of ids ?? []) if (!SOURCE_IDS.has(id)) bad.push(`${owner} → ${id}`); };
    for (const c of CONCEPTS) { check(`concept:${c.slug}`, c.sources); check(`concept:${c.slug} history`, c.history?.map((h) => h.source)); }
    for (const t of GLOSSARY) check(`term:${t.slug}`, t.sources);
    for (const s of SIMULATIONS) check(`simulation:${s.slug}`, s.sources);
    expect(bad).toEqual([]);
  });
});

describe('registry hook', () => {
  it('registers every concept and simulation, with sourced explains edges only', () => {
    registerKnowledgeEntities();
    registerKnowledgeEntities(); // idempotent
    for (const c of CONCEPTS) expect(getEntity(`concept:${c.slug}`)?.route, c.slug).toBe(`#/index/concept/${c.slug}`);
    for (const s of SIMULATIONS) expect(getEntity(`simulation:${s.slug}`), s.slug).toBeTruthy();
    const edges = allRelationships().filter((r) => r.type === 'explains' && r.from.startsWith('simulation:'));
    for (const r of edges) expect(SOURCE_IDS.has(r.source), `${r.from} → ${r.to}`).toBe(true);
  });
});
