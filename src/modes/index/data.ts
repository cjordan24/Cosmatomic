/**
 * Index tab — the single import point for the knowledge layer (T-K1). Every Index component reads
 * through here, so an API change in src/shared/knowledge/index.ts is absorbed in one file.
 */
import {
  CONCEPTS, GLOSSARY, SIMULATIONS, TAXONOMY, getConcept, getTerm, getSimulation, getNode, conceptsUnder, nodePath,
} from '@/shared/knowledge/index';
import type { Concept, TaxonomyNode } from '@/shared/knowledge/schema';

export { CONCEPTS, GLOSSARY, SIMULATIONS, TAXONOMY, getConcept, getTerm, getSimulation, getNode };

/** Breadcrumb trail (root first, including the node itself) for a taxonomy node id. */
export const trailFor = (nodeId: string): { id: string; label: string }[] =>
  nodePath(nodeId).map((n) => ({ id: n.id, label: n.label }));

/** Concepts attached directly to a taxonomy node (the last id of their `taxonomy`), sorted by title. */
export const conceptsAt = (nodeId: string): Concept[] =>
  conceptsUnder(nodeId, { direct: true }).sort((a, b) => a.title.localeCompare(b.title));

/** Every existing view named anywhere in the knowledge layer (taxonomy nodes and concepts), de-duplicated by route. */
export function allViews(): { label: string; route: string }[] {
  const seen = new Map<string, { label: string; route: string }>();
  const add = (v: { label: string; route: string }) => { if (!seen.has(v.route)) seen.set(v.route, v); };
  const walk = (ns: TaxonomyNode[]) => ns.forEach((n) => { n.views?.forEach(add); if (n.children) walk(n.children); });
  walk(TAXONOMY);
  for (const c of CONCEPTS) c.views.forEach(add);
  return [...seen.values()];
}
