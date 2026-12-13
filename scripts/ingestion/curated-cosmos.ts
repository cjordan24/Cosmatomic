/**
 * Universe map, Phase 28 → datasets/encyclopedia/cosmos.json + datasets/astronomical/universe-map-facts.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-cosmos.ts
 *
 * Input: research/phase28/{milkyway,structure,deep}.json, collected 2026-12-13 under research/phase28/RULES.md. Every
 * excerpt paragraph and fact quote was compared by script with the fetched page, arXiv HTML/LaTeX or VizieR ReadMe
 * (research/SOURCE_NOTES_PHASE28.md lists the exceptions). Excerpts come only from NASA (public domain) and CC BY 4.0
 * pages (ESA/Hubble, ESA/Webb, NOIRLab); journal papers without an open licence give short numeric quotes only.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, writeDataset } from './lib/ingest.ts';

interface Section { heading: string | null; paragraphs: string[] }
interface RawEntry { id: string; title: string; pageTitle: string; url: string; source: string; license: string; citation: string; sections: Section[]; omittedSentences: number; topic: string }
interface RawFact { id: string; value: unknown; unit: string | null; uncertainty?: string | null; quote: string; where: string; source: string; object?: string | null; note?: string }
interface RawSource { id: string; kind: string; citation: string; title: string; authors: string; year: number | string; institution: string; url: string; doi?: string; license?: string; usedFor: string[] }

const FILES = ['milkyway', 'structure', 'deep'];
/** Research topic → the map scale the excerpt belongs to (one registry entity per scale). */
export const GROUP: Record<string, string> = {
  heliosphere: 'outer-solar-system', 'oort-cloud': 'outer-solar-system',
  'milky-way': 'milky-way', 'globular-clusters': 'milky-way', 'sun-orbit': 'milky-way',
  'groups-clusters': 'clusters', superclusters: 'clusters',
  'cosmic-web': 'cosmic-web', surveys: 'cosmic-web',
  'distant-galaxies': 'deep-universe', quasars: 'deep-universe', 'observable-universe': 'deep-universe',
};

const entries: (RawEntry & { group: string })[] = [];
const facts: Record<string, RawFact> = {};
const sources = new Map<string, RawSource>();
for (const f of FILES) {
  const d = JSON.parse(readFileSync(join(ROOT, 'research', 'phase28', `${f}.json`), 'utf8')) as { sources: RawSource[]; entries: RawEntry[]; facts: RawFact[] };
  for (const s of d.sources) if (!sources.has(s.id)) sources.set(s.id, s);
  for (const e of d.entries) {
    const group = GROUP[e.topic];
    if (!group) throw new Error(`${e.id}: unknown topic ${e.topic}`);
    entries.push({ ...e, group });
  }
  for (const x of d.facts) {
    if (facts[x.id]) throw new Error(`duplicate fact id ${x.id}`);
    facts[x.id] = { id: x.id, value: x.value, unit: x.unit, ...(x.uncertainty ? { uncertainty: x.uncertainty } : {}), quote: x.quote, where: x.where, source: x.source, ...(x.object ? { object: x.object } : {}), ...(x.note ? { note: x.note } : {}) };
  }
}

const out = entries.map((e) => ({
  id: e.id, entity: `structure:cosmos-${e.group}`, category: 'cosmos', title: e.title, pageTitle: e.pageTitle, url: e.url, source: e.source,
  license: e.license, citation: e.citation, match: [], seeAlso: entries.filter((o) => o.group === e.group && o.id !== e.id).map((o) => o.id).slice(0, 4), exampleWavelengthM: null,
  sections: e.sections.map((s) => ({ heading: s.heading, paragraphs: s.paragraphs })), omittedSentences: e.omittedSentences,
}));
const manifestSources = [...sources.values()].map((s) => ({ institution: s.institution, url: s.url, license: s.license ?? 'see Source index', notes: s.id }));

writeDataset('datasets/encyclopedia/cosmos.json', {
  version: '1.0.0',
  note: 'Phase 28: from the heliosphere to the deep universe. Verbatim excerpts from NASA (public domain) and CC BY 4.0 releases (ESA/Hubble, ESA/Webb, NOIRLab); omitted sentences marked […].',
  entries: out,
}, {
  dataset: 'encyclopedia-cosmos', version: '1.0.0', records: out.length,
  sources: manifestSources.filter((m) => out.some((e) => e.source === m.notes)),
  adapter: 'scripts/ingestion/curated-cosmos.ts', warnings: [],
});
writeDataset('datasets/astronomical/universe-map-facts.json', { version: '1.0.0', facts }, {
  dataset: 'universe-map-facts', version: '1.0.0', records: Object.keys(facts).length, sources: manifestSources,
  adapter: 'scripts/ingestion/curated-cosmos.ts',
  warnings: ['Journal papers without an open licence (and arXiv preprints) are used for short numeric quotes only.', 'Planck 2018 Table 2 quotes match the PDF text only after dot leaders are removed.'],
});

// Source-index entries (printed as JSON lines for sources.ts; existing ids are skipped)
const existing = new Set(readFileSync(join(ROOT, 'research/phase28/existing-source-ids.txt'), 'utf8').split('\n').filter(Boolean));
const usedByEntries = new Set(out.map((e) => e.source));
const lines = [...sources.values()].filter((s) => !existing.has(s.id)).map((s) => {
  const kind = ['journal-article', 'book', 'database', 'standard', 'software', 'report'].includes(s.kind) ? s.kind : 'report';
  return '  ' + JSON.stringify({ id: s.id, kind, citation: s.citation, title: s.title, authors: s.authors, year: s.year, institution: s.institution, url: s.url, ...(s.doi ? { doi: s.doi } : {}), license: s.license, authorBio: null, usedFor: s.usedFor, datasets: usedByEntries.has(s.id) ? ['universe-map-facts', 'encyclopedia-cosmos'] : ['universe-map-facts'] }).replace(/^\{"/, '{"').replace(/","/g, '", "').replace(/":/g, '": ') + ',';
});
writeFileSync(join(ROOT, 'research/phase28/sources-new.txt'), lines.join('\n') + '\n');
console.log(`cosmos: ${out.length} entries, ${Object.keys(facts).length} facts, ${sources.size} sources (${lines.length} new → research/phase28/sources-new.txt)`);
