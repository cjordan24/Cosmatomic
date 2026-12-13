/**
 * Atoms and molecules → the everyday object, Phase 30 → datasets/atomic/scale-chain.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-scale.ts
 *
 * Input: research/phase30/*.json (waves 1 and 2), collected 2026-12-13 under research/phase30/RULES.md and RULES-SIZES.md.
 * Each agent compared its quotes with the fetched text by script; this script re-checks structure, ids and sources only.
 *
 * What it decides: which quoted fact each drawn rung comes from. It never converts a mass, volume or count into a length.
 * Drawn sizes: nucleus = 2 × the quoted rms charge radius (derived); atom = 2 × the dataset van der Waals radius (derived,
 * dataset value without a quotation); molecule = the first quoted bond length; object = a quoted length. A range is drawn
 * at its geometric middle (rangeMid). Items without a sourced size are listed, not drawn.
 * Excluded on purpose: the unreviewed arXiv preprint's bonding radii (sidlauskaite-2026-bonding-radii).
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, writeDataset } from './lib/ingest.ts';

interface RawFact { id: string; item: string; level: string; structure: string; parent?: string | null; quantity: string; value: number | null; range?: [number | null, number | null] | null; unit: string | null; uncertainty?: string | number | null; quote: string | null; where: string; source: string; specimen?: string | null; basis?: string; note?: string | null }
interface RawSource { id: string; kind: string; citation: string; title: string; authors: string; year: number | string; institution?: string; url: string; doi?: string; license?: string; usedFor?: string[] }

const DIR = join(ROOT, 'research/phase30');
const EXCLUDED_SOURCES = new Set(['sidlauskaite-2026-bonding-radii']);
const files = readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'existing-source-ids.json');
const rawFacts = new Map<string, RawFact>(), sources = new Map<string, RawSource>();
for (const f of files) {
  const j = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as { sources: RawSource[]; facts: RawFact[] };
  for (const s of j.sources) { if (sources.has(s.id)) throw new Error(`duplicate source ${s.id} in ${f}`); sources.set(s.id, s); }
  for (const x of j.facts) {
    if (EXCLUDED_SOURCES.has(x.source) || !x.source || !x.quote && x.level === 'use') continue; // placeholders without a source or quote are not facts
    if (rawFacts.has(x.id)) throw new Error(`duplicate fact id ${x.id} in ${f}`);
    rawFacts.set(x.id, x);
  }
}
const existing = new Set(readFileSync(join(DIR, 'existing-source-ids.txt'), 'utf8').split('\n').filter(Boolean));
for (const x of rawFacts.values()) if (!sources.has(x.source) && !existing.has(x.source)) throw new Error(`fact ${x.id}: unknown source ${x.source}`);

const TO_M: Record<string, number> = { fm: 1e-15, nm: 1e-9, 'µm': 1e-6, um: 1e-6, mm: 1e-3, cm: 1e-2, m: 1, in: 0.0254, inch: 0.0254, ft: 0.3048, mil: 2.54e-5, 'Å': 1e-10, angstrom: 1e-10 };
const PREFER = ['length', 'height', 'diameter', 'thickness', 'size', 'width'];
const asM = (x: RawFact): { m: number; rangeMid: boolean } | null => {
  const k = x.unit ? TO_M[x.unit] : undefined;
  if (!k) return null;
  if (x.value != null) return { m: x.value * k, rangeMid: false };
  const r = x.range;
  if (r && r[0] != null && r[1] != null && r[0] > 0) return { m: Math.sqrt(r[0] * r[1]) * k, rangeMid: true };
  return null;
};

const elements = JSON.parse(readFileSync(join(ROOT, 'datasets/atomic/elements.json'), 'utf8')) as { Z: number; symbol: string; name: string; vanDerWaalsRadiusPm: number | null }[];
const molecules = JSON.parse(readFileSync(join(ROOT, 'datasets/molecular/molecules.json'), 'utf8')) as { id: string; name: string; formula: string }[];

interface Rung { level: 'nucleus' | 'atom' | 'object'; label: string; m: number; fact: string; rangeMid: boolean; derived: string | null }
interface Item { id: string; kind: 'element' | 'molecule'; Z: number | null; symbol: string; name: string; rungs: Rung[]; facts: string[]; uses: string[]; standIn: string[]; gaps: string[] }
const facts: Record<string, unknown> = {};
const byItem = new Map<string, RawFact[]>();
for (const x of rawFacts.values()) byItem.set(x.item, [...(byItem.get(x.item) ?? []), x]);
// wave-1 agents labelled radii and bond lengths `record-sample` (the nearest allowed label); that is not what they are, so it is dropped here
const keep = (x: RawFact) => {
  const ref = x.level === 'nucleus' || x.level === 'atom';
  facts[x.id] = { ...x, basis: ref ? undefined : x.basis, note: ref && x.note ? x.note.replace(/\s*basis=record-sample used only[^.]*\./, '').trim() : x.note };
  return x.id;
};

const items: Item[] = [];
const warnings: string[] = [];
const make = (id: string, kind: 'element' | 'molecule', Z: number | null, symbol: string, name: string, vdwPm: number | null): Item => {
  const fs = byItem.get(id) ?? [];
  const it: Item = { id, kind, Z, symbol, name, rungs: [], facts: [], uses: [], standIn: [], gaps: [] };
  // nucleus
  const nuc = fs.find((f) => f.level === 'nucleus' && f.unit === 'fm' && f.value != null);
  if (nuc) it.rungs.push({ level: 'nucleus', label: `Nucleus (${nuc.specimen ?? 'one isotope'}), 2 × rms charge radius`, m: 2 * nuc.value! * 1e-15, fact: keep(nuc), rangeMid: false, derived: 'drawn as twice the quoted rms charge radius' });
  else if (kind === 'element') it.gaps.push('no sourced nuclear radius');
  // atom
  if (kind === 'element' && vdwPm) {
    const fid = `vdw-Z${Z}`;
    facts[fid] = { id: fid, item: id, level: 'atom', structure: 'van-der-waals-radius', quantity: 'radius', value: vdwPm, range: null, unit: 'pm', uncertainty: null, quote: null, where: 'datasets/atomic/elements.json, field vanDerWaalsRadiusPm', source: 'pubchem', note: 'Dataset value from the PubChem periodic-table summary; no verbatim quotation is stored.' };
    it.facts.push(fid);
    it.rungs.push({ level: 'atom', label: 'Atom, 2 × van der Waals radius', m: 2 * vdwPm * 1e-12, fact: fid, rangeMid: false, derived: 'drawn as twice the dataset van der Waals radius (PubChem)' });
  } else if (kind === 'element') it.gaps.push('no van der Waals radius in the dataset');
  if (kind === 'molecule') {
    const b = fs.find((f) => f.level === 'atom' && asM(f));
    if (b) it.rungs.push({ level: 'atom', label: `Molecule: ${b.structure.replace(/^bond-/, '').toUpperCase()} bond length`, m: asM(b)!.m, fact: keep(b), rangeMid: false, derived: null });
    else it.gaps.push('no sourced molecular size');
  }
  // object
  const objs = fs.filter((f) => (f.level === 'object' || f.level === 'rung') && asM(f) && f.quantity !== 'radius').sort((a, b) => {
    const ia = PREFER.indexOf(a.quantity), ib = PREFER.indexOf(b.quantity);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  if (objs[0] && kind === 'element' && Z! <= 98 || objs[0] && kind === 'molecule') {
    const o = objs[0], r = asM(o)!;
    it.rungs.push({ level: 'object', label: o.structure.replace(/-/g, ' '), m: r.m, fact: keep(o), rangeMid: r.rangeMid, derived: null });
  } else if (kind === 'element' && Z! <= 98) it.gaps.push('no sourced object size');
  for (const f of fs) {
    if (f.level === 'use') it.uses.push(keep(f));
    else if (Z != null && Z >= 99) it.standIn.push(keep(f));
    else if (f.level === 'object' || f.level === 'rung') keep(f);
  }
  it.facts.push(...[...new Set([...it.rungs.map((r) => r.fact), ...fs.filter((f) => f.id in facts).map((f) => f.id)])].filter((i) => !it.facts.includes(i)));
  if (kind === 'element' && Z! <= 98 && !it.uses.length) it.gaps.push('no sourced use');
  if (kind === 'molecule' && !it.uses.length) it.gaps.push('no sourced use');
  return it;
};
for (const e of elements) items.push(make(`Z${e.Z}`, 'element', e.Z, e.symbol, e.name, e.vanDerWaalsRadiusPm));
const molIds = [...new Set([...byItem.keys()].filter((k) => k.startsWith('molecule:')))];
for (const id of molIds) {
  const slug = id.slice(9), m = molecules.find((x) => x.id === slug || x.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slug);
  items.push(make(id, 'molecule', null, m?.formula ?? slug, m?.name ?? slug.replace(/-/g, ' '), null));
  if (!m) warnings.push(`molecule ${slug} not matched to molecules.json (name taken from the id)`);
}
const bad = Object.values(facts).filter((f) => !(f as RawFact).source);
if (bad.length) throw new Error('facts without source');
const used = new Set(Object.values(facts).map((f) => (f as RawFact).source));
const manifestSources = [...used].map((id) => { const s = sources.get(id); return { institution: s?.institution ?? 'see Source index', url: s?.url ?? `#/sources/${id}`, license: s?.license ?? 'see Source index', notes: id }; });
const sized = items.filter((i) => i.rungs.some((r) => r.level === 'object')).length;
writeDataset('datasets/atomic/scale-chain.json', { version: '1.0.0', items, facts }, {
  dataset: 'scale-chain', version: '1.0.0', records: items.length, sources: manifestSources, adapter: 'scripts/ingestion/curated-scale.ts',
  warnings: ['Object = dominant end use (USGS and other U.S. Government sources); where no end-use split exists the use is flagged best-sourced-use.', 'Object sizes exist only where an allowed source states one; the rest are listed with the use and drawn without an object.', 'Nucleus and atom rungs are derived (2 × radius).', 'Superheavy elements (Z ≥ 99) have discovery counts only; nothing is drawn.', 'Excluded: unreviewed arXiv bonding radii.', ...warnings],
});
const lines = [...sources.values()].filter((s) => used.has(s.id) && !existing.has(s.id)).map((s) => {
  const kind = ['journal-article', 'book', 'database', 'standard', 'software', 'report'].includes(s.kind) ? s.kind : 'report';
  return '  ' + JSON.stringify({ id: s.id, kind, citation: s.citation, title: s.title, authors: s.authors, year: s.year ?? 'n.d.', institution: (s.institution && s.institution.length > 3 ? s.institution : `${s.institution ?? 'not recorded'} (see citation)`), url: s.url, ...(s.doi ? { doi: s.doi } : {}), license: s.license ?? 'see source page', authorBio: null, usedFor: s.usedFor ?? ['Atoms and molecules to everyday objects (Phase 30)'], datasets: ['scale-chain'] }) + ',';
});
writeFileSync(join(DIR, 'sources-new.txt'), lines.join('\n') + '\n');
console.log(`scale: ${items.length} items, ${Object.keys(facts).length} facts, ${sized} with a sized object, ${used.size} sources (${lines.length} new → research/phase30/sources-new.txt)`);
