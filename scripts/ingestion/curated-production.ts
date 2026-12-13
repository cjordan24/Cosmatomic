/**
 * Production science (Phase 27) → datasets/encyclopedia/production.json + datasets/engineering/production.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-production.ts
 *
 * Input: the four research files in research/phase27/ (imaging, wireless, internet, storage), collected 2026-12-12 under
 * research/phase27/RULES.md. Every excerpt and fact quote in them was compared by script with the downloaded page or PDF
 * text (see research/SOURCE_NOTES_PHASE27.md for the exceptions: removed footnote markers, retyped superscripts).
 * Excerpts come only from U.S. Government works, U.S. patents and CC BY articles; ITU, IETF and other copyrighted sources
 * supply short numeric quotes ("facts") only.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, writeDataset } from './lib/ingest.ts';

interface Section { heading: string | null; paragraphs: string[] }
interface RawEntry { id: string; title: string; pageTitle: string; url: string; source: string; license: string; citation: string; sections: Section[]; omittedSentences: number; topic: string }
interface RawFact { id: string; value: unknown; unit: string | null; quote: string; where: string; source: string; note?: string }
interface RawSource { id: string; license?: string; institution: string; url: string }

const FILES = ['imaging', 'wireless', 'internet', 'storage'];
const TAB: Record<string, string> = { camera: 'light', film: 'light', wireless: 'wireless', broadcast: 'wireless', internet: 'internet', 'video-format': 'internet', storage: 'storage', compute: 'compute' };
/** Excerpts not used: the LLNL tutorial states no licence (LLNL is contractor-operated), so only its short formula quotes are kept as facts. */
const EXCLUDED_ENTRIES = new Set(['prod-parallel-computing-amdahl']);

const entries: (RawEntry & { tab: string })[] = [];
const facts: Record<string, RawFact> = {};
const sources: RawSource[] = [];
for (const f of FILES) {
  const d = JSON.parse(readFileSync(join(ROOT, 'research', 'phase27', `${f}.json`), 'utf8')) as { sources: RawSource[]; entries: RawEntry[]; facts: RawFact[] };
  sources.push(...d.sources);
  for (const e of d.entries) {
    if (EXCLUDED_ENTRIES.has(e.id)) continue;
    const tab = TAB[e.topic];
    if (!tab) throw new Error(`${e.id}: unknown topic ${e.topic}`);
    entries.push({ ...e, tab });
  }
  for (const x of d.facts) {
    if (facts[x.id]) throw new Error(`duplicate fact id ${x.id}`);
    facts[x.id] = { id: x.id, value: x.value, unit: x.unit, quote: x.quote, where: x.where, source: x.source, ...(x.note ? { note: x.note } : {}) };
  }
}

const out = entries.map((e) => {
  const sameTab = entries.filter((o) => o.tab === e.tab && o.id !== e.id).map((o) => o.id);
  return {
    id: e.id, entity: `instrument:production-${e.tab}`, category: 'production', title: e.title, pageTitle: e.pageTitle, url: e.url, source: e.source,
    license: e.license, citation: e.citation, match: [], seeAlso: sameTab.slice(0, 4), exampleWavelengthM: null,
    sections: e.sections.map((s) => ({ heading: s.heading, paragraphs: s.paragraphs })), omittedSentences: e.omittedSentences,
  };
});

const manifestSources = [...new Map(sources.map((s) => [s.id, s])).values()].map((s) => ({ institution: s.institution, url: s.url, license: s.license ?? 'see Source index', notes: s.id }));

writeDataset('datasets/encyclopedia/production.json', {
  version: '1.0.0',
  note: 'Phase 27: video, film and broadcast science. Verbatim excerpts from U.S. Government works, U.S. patents and CC BY articles; omitted sentences marked […].',
  entries: out,
}, {
  dataset: 'encyclopedia-production', version: '1.0.0', records: out.length,
  sources: manifestSources.filter((m) => out.some((e) => e.source === m.notes)),
  adapter: 'scripts/ingestion/curated-production.ts',
  warnings: ['Text is quoted as published; footnote reference numbers were removed from FCC PDF excerpts and PDF word breaks repaired (research/SOURCE_NOTES_PHASE27.md).'],
});

writeDataset('datasets/engineering/production.json', { version: '1.0.0', facts }, {
  dataset: 'production', version: '1.0.0', records: Object.keys(facts).length,
  sources: manifestSources,
  adapter: 'scripts/ingestion/curated-production.ts',
  warnings: [
    'ITU-R, IETF and other copyrighted sources are used for short numeric quotes only.',
    'Where a formula is set with superscripts or stacked fractions, the quote is retyped with ^ and / and its "where" field says so.',
    'Simulation results (e.g. HAMR areal density) are labelled as such in the source quote; they are not product specifications.',
  ],
});
console.log(`production: ${out.length} entries, ${Object.keys(facts).length} facts, ${manifestSources.length} sources`);
