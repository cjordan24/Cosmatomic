/**
 * Knowledge layer aggregator (manifest D1). The ONE place that merges every discipline file into the
 * catalogues the Index, the Librarian and the relationship explorer read. Content lives in
 * concepts/*.ts, glossary/*.ts and src/modes/sim/registry.ts; this file adds no content of its own.
 */
import { registerEntity, registerRelationship } from '@/shared/scientific-relationships/registry';
import { EDITORIAL_SOURCE_TEXT } from '@/shared/scientific-relationships/graph';
import { SIMULATIONS as SIMS } from '@/modes/sim/registry';
import type { Concept, GlossaryTerm, SimulationSpec, Slug, TaxonomyNode } from './schema';
import { conceptRoute, simulationRoute } from './schema';
import { TAXONOMY } from './taxonomy';

import { CONCEPTS as physicsConcepts } from './concepts/physics';
import { CONCEPTS as astronomyConcepts } from './concepts/astronomy';
import { CONCEPTS as chemistryConcepts } from './concepts/chemistry';
import { CONCEPTS as biologyConcepts } from './concepts/biology';
import { CONCEPTS as earthConcepts } from './concepts/earth';
import { CONCEPTS as atmosphereConcepts } from './concepts/atmosphere';
import { CONCEPTS as mathematicsConcepts } from './concepts/mathematics';
import { CONCEPTS as engineeringConcepts } from './concepts/engineering';
// Phase 31: concepts for the four environments (generated from verified research; see research/phase31)
import { CONCEPTS as p31Time } from './concepts/p31-time';
import { CONCEPTS as p31Dimensions } from './concepts/p31-dimensions';
import { CONCEPTS as p31Perception } from './concepts/p31-perception';
import { CONCEPTS as p31Traditions } from './concepts/p31-traditions';

import { TERMS as physicsTerms } from './glossary/physics';
import { TERMS as astronomyTerms } from './glossary/astronomy';
import { TERMS as chemistryTerms } from './glossary/chemistry';
import { TERMS as biologyTerms } from './glossary/biology';
import { TERMS as earthTerms } from './glossary/earth';
import { TERMS as atmosphereTerms } from './glossary/atmosphere';
import { TERMS as mathematicsTerms } from './glossary/mathematics';
import { TERMS as engineeringTerms } from './glossary/engineering';
import { TERMS as p31Terms } from './glossary/p31';

export { TAXONOMY } from './taxonomy';
export { KNOWLEDGE_SOURCES } from './sources';

export const CONCEPTS: Concept[] = [
  ...physicsConcepts, ...astronomyConcepts, ...chemistryConcepts, ...biologyConcepts,
  ...earthConcepts, ...atmosphereConcepts, ...mathematicsConcepts, ...engineeringConcepts,
  ...p31Time, ...p31Dimensions, ...p31Perception, ...p31Traditions,
];

export const GLOSSARY: GlossaryTerm[] = [
  ...physicsTerms, ...astronomyTerms, ...chemistryTerms, ...biologyTerms,
  ...earthTerms, ...atmosphereTerms, ...mathematicsTerms, ...engineeringTerms,
  ...p31Terms,
];

export const SIMULATIONS: SimulationSpec[] = SIMS;

const CONCEPT_BY_SLUG = new Map(CONCEPTS.map((c) => [c.slug, c]));
const TERM_BY_SLUG = new Map(GLOSSARY.map((t) => [t.slug, t]));
const SIM_BY_SLUG = new Map(SIMULATIONS.map((s) => [s.slug, s]));

export const getConcept = (slug: Slug): Concept | undefined => CONCEPT_BY_SLUG.get(slug);
export const getTerm = (slug: Slug): GlossaryTerm | undefined => TERM_BY_SLUG.get(slug);
export const getSimulation = (slug: Slug): SimulationSpec | undefined => SIM_BY_SLUG.get(slug);

/** Root-to-node chain for every taxonomy node, keyed by node id (ids are unique across the tree). */
const NODE_PATHS = new Map<string, TaxonomyNode[]>();
(function index(nodes: TaxonomyNode[], parents: TaxonomyNode[]) {
  for (const n of nodes) {
    const path = [...parents, n];
    if (!NODE_PATHS.has(n.id)) NODE_PATHS.set(n.id, path);
    if (n.children) index(n.children, path);
  }
})(TAXONOMY, []);

export const getNode = (nodeId: string): TaxonomyNode | undefined => NODE_PATHS.get(nodeId)?.at(-1);

/** Breadcrumb chain from the discipline root to `nodeId` (inclusive); [] when the id is unknown. */
export const nodePath = (nodeId: string): TaxonomyNode[] => NODE_PATHS.get(nodeId) ?? [];

/** True when `path` is a valid root-first chain of node ids (each one a child of the previous). */
export function taxonomyPathResolves(path: string[]): boolean {
  if (path.length === 0) return false;
  const chain = NODE_PATHS.get(path[path.length - 1]);
  return !!chain && chain.length === path.length && chain.every((n, i) => n.id === path[i]);
}

/**
 * Concepts filed under `nodeId`. By default this includes every descendant heading (a discipline root
 * returns the whole discipline); with `{ direct: true }` only concepts whose deepest node is `nodeId`.
 */
export function conceptsUnder(nodeId: string, opts: { direct?: boolean } = {}): Concept[] {
  return CONCEPTS.filter((c) => (opts.direct ? c.taxonomy[c.taxonomy.length - 1] === nodeId : c.taxonomy.includes(nodeId)));
}

let registered = false;
/**
 * Registers every concept (`concept:<slug>`) and simulation (`simulation:<slug>`) in the relationship
 * registry, plus one `explains` edge from each simulation to each concept it demonstrates. The edge's
 * source is the concept's first source; edges are skipped when the concept has none (no unsourced edges).
 * Each concept's `prerequisites` become `builds-on` edges (concept → prerequisite) and its `related` list
 * becomes `related-to` edges, one per unordered pair. These two types are editorial (see EDITORIAL_TYPES in
 * graph.ts): they carry the label EDITORIAL_SOURCE_TEXT, not a Source id, because no cited source makes them.
 * Safe to call more than once.
 */
export function registerKnowledgeEntities(): void {
  if (registered) return;
  registered = true;
  for (const c of CONCEPTS) {
    registerEntity({ id: `concept:${c.slug}`, kind: 'concept', label: c.title, route: conceptRoute(c.slug), status: 'available', note: c.summary });
  }
  for (const s of SIMULATIONS) {
    registerEntity({ id: `simulation:${s.slug}`, kind: 'simulation', label: s.title, route: simulationRoute(s), status: 'available', note: `${s.fidelity} simulation: ${s.summary}` });
    for (const slug of s.concepts) {
      const source = getConcept(slug)?.sources[0];
      if (!source) continue;
      registerRelationship({ from: `simulation:${s.slug}`, to: `concept:${slug}`, type: 'explains', source });
    }
  }
  const relatedPairs = new Set<string>();
  for (const c of CONCEPTS) {
    for (const p of c.prerequisites) {
      if (getConcept(p)) registerRelationship({ from: `concept:${c.slug}`, to: `concept:${p}`, type: 'builds-on', source: EDITORIAL_SOURCE_TEXT });
    }
    for (const r of c.related) {
      const key = [c.slug, r].sort().join('|');
      if (r === c.slug || relatedPairs.has(key) || !getConcept(r)) continue;
      relatedPairs.add(key);
      registerRelationship({ from: `concept:${c.slug}`, to: `concept:${r}`, type: 'related-to', source: EDITORIAL_SOURCE_TEXT });
    }
  }
}
