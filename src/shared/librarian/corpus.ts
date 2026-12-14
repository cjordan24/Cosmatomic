/**
 * Librarian — corpus builder. Reads ONLY existing catalogues (contract.ts): the knowledge layer
 * (concepts, glossary, simulations, taxonomy), the relationship registry (entities with a route),
 * the navigation items and the eagerly loaded encyclopedia entries. It adds no titles or routes of
 * its own except the four Index sections fixed by manifest D6.
 */
import type { LibDoc } from './contract';
import { ENVIRONMENTS } from '@/shared/environments';
import { CONCEPTS, GLOSSARY, SIMULATIONS, TAXONOMY } from '@/shared/knowledge';
import type { Concept, GlossaryTerm, SimulationSpec, TaxonomyNode } from '@/shared/knowledge/schema';
import { conceptRoute, glossaryRoute, simulationRoute } from '@/shared/knowledge/schema';
import { allEntities, getEntity, type Entity } from '@/shared/scientific-relationships/registry';
import { ENTRIES, type EncyclopediaEntry } from '@/shared/encyclopedia/encyclopedia';
import { METEOROLOGY_CHIPS, METEOROLOGY_GROUPS, SPECTRAL_GROUPS, type NavItem } from '@/ui/navItems';

const LEVEL_ORDER = ['foundational', 'intermediate', 'advanced'] as const;

export function conceptDoc(c: Concept): LibDoc {
  const levels = LEVEL_ORDER.filter((l) => !!c.levels[l]);
  const eq = c.equations ?? [];
  const text = [c.summary, ...c.levels.foundational.body, ...eq.map((e) => [e.name, e.expr].filter(Boolean).join(': '))].join(' ');
  const keywords = [...(c.keywords ?? []), ...c.terms.map((t) => t.replace(/-/g, ' ')), ...eq.flatMap((e) => (e.name ? [e.name] : [])), ...(eq.length ? ['equation'] : [])];
  return {
    id: `concept:${c.slug}`, type: 'concept', title: c.title, aliases: [...c.aliases], category: c.discipline, text, keywords,
    route: conceptRoute(c.slug), levels, prerequisites: [...c.prerequisites], related: [...c.related],
  };
}

export function glossaryDoc(t: GlossaryTerm): LibDoc {
  return {
    id: `glossary:${t.slug}`, type: 'glossary', title: t.term, aliases: [...(t.aliases ?? [])], category: t.discipline, text: t.definition,
    keywords: [], route: glossaryRoute(t.slug), related: t.concept ? [t.concept] : [],
  };
}

export function simulationDoc(s: SimulationSpec): LibDoc {
  return {
    id: `simulation:${s.slug}`, type: 'simulation', title: s.title, aliases: [], category: s.discipline,
    text: `${s.summary} Fidelity: ${s.fidelity}.`,
    keywords: [...(s.keywords ?? []), ...s.concepts.map((c) => c.replace(/-/g, ' ')), ...(s.equations?.length ? ['equation'] : []), 'simulation'],
    route: simulationRoute(s), related: [...s.concepts], fidelity: s.fidelity,
  };
}

/** Taxonomy headings → index-section docs (route `#/index?node=<id>`), plus the views filed under them. */
function taxonomyDocs(nodes: TaxonomyNode[], parents: TaxonomyNode[], out: LibDoc[], views: Map<string, LibDoc>) {
  for (const n of nodes) {
    const path = [...parents, n];
    out.push({
      id: `index:${n.id}`, type: 'index-section', title: n.label, aliases: [], category: path[0].id,
      text: [n.blurb ?? '', ...(n.children ?? []).map((c) => c.label)].filter(Boolean).join(' · '),
      keywords: parents.map((p) => p.label), route: `#/index?node=${n.id}`,
    });
    for (const v of n.views ?? []) addView(views, v.label, v.route, path[0].id, path.map((p) => p.label));
    if (n.children) taxonomyDocs(n.children, path, out, views);
  }
}

function addView(views: Map<string, LibDoc>, label: string, route: string, category: string, keywords: string[]) {
  const old = views.get(route);
  if (old) {
    if (old.title !== label && !old.aliases.includes(label)) old.aliases.push(label);
    for (const k of keywords) if (!old.keywords.includes(k)) old.keywords.push(k);
    return;
  }
  views.set(route, { id: `view:${route}`, type: 'view', title: label, aliases: [], category, text: label, keywords: [...keywords], route });
}

function navViews(views: Map<string, LibDoc>) {
  const add = (items: NavItem[], category: string, group: string) => { for (const [label, path] of items) addView(views, label, `#${path}`, category, [group]); };
  for (const g of SPECTRAL_GROUPS) add(g.items, 'spectral', g.label);
  for (const g of METEOROLOGY_GROUPS) add(g.items, 'meteorology', g.label);
  add(METEOROLOGY_CHIPS, 'meteorology', 'Meteorology');
  // Phase 31: the four environment hubs (their simulations come in through the simulation registry)
  for (const e of ENVIRONMENTS) addView(views, e.title, `#/${e.id}`, e.id, [e.label.toLowerCase(), e.tagline]);
}

export function entityDoc(e: Entity): LibDoc | null {
  if (!e.route) return null;
  return { id: e.id, type: 'entity', title: e.label, aliases: [], category: e.kind, text: e.note ?? '', keywords: [e.kind], route: e.route };
}

/** Encyclopedia entries have no page of their own; they are reachable through their entity's route. */
export function encyclopediaDoc(x: EncyclopediaEntry): LibDoc | null {
  const route = getEntity(x.entity)?.route;
  if (!route) return null;
  const text = x.sections.flatMap((s) => s.paragraphs).join(' ').slice(0, 1200);
  return { id: `encyclopedia:${x.id}`, type: 'encyclopedia', title: x.title, aliases: [], category: x.category, text, keywords: [x.pageTitle], route };
}

/** The four Index sections fixed by manifest D6. */
const INDEX_SECTIONS: LibDoc[] = [
  { id: 'index:toc', type: 'index-section', title: 'Index: table of contents', aliases: ['index', 'contents'], category: 'index', text: 'Every discipline, heading and concept in Voyager.', keywords: ['browse', 'topics'], route: '#/index' },
  { id: 'index:az', type: 'index-section', title: 'A–Z index', aliases: ['a to z', 'alphabetical index'], category: 'index', text: 'Every concept in alphabetical order.', keywords: ['alphabetical'], route: '#/index/az' },
  { id: 'index:glossary', type: 'index-section', title: 'Glossary', aliases: ['terms', 'definitions'], category: 'index', text: 'Short definitions of scientific terms.', keywords: ['define'], route: '#/index/glossary' },
  { id: 'index:sims', type: 'index-section', title: 'Simulation directory', aliases: ['simulations', 'models'], category: 'index', text: 'Every simulation and interactive model, with its fidelity.', keywords: ['simulation'], route: '#/index/sims' },
];

export function buildCorpus(): LibDoc[] {
  const docs: LibDoc[] = [...INDEX_SECTIONS.map((d) => ({ ...d, aliases: [...d.aliases], keywords: [...d.keywords] }))];
  docs.push(...CONCEPTS.map(conceptDoc), ...GLOSSARY.map(glossaryDoc), ...SIMULATIONS.map(simulationDoc));
  const views = new Map<string, LibDoc>();
  taxonomyDocs(TAXONOMY, [], docs, views);
  navViews(views);
  docs.push(...views.values());
  for (const e of allEntities()) {
    if (e.id.startsWith('concept:') || e.id.startsWith('simulation:')) continue; // already present from the knowledge layer
    const d = entityDoc(e);
    if (d) docs.push(d);
  }
  for (const x of ENTRIES) {
    const d = encyclopediaDoc(x);
    if (d) docs.push(d);
  }
  const seen = new Set<string>();
  return docs.filter((d) => (seen.has(d.id) ? false : (seen.add(d.id), true)));
}
