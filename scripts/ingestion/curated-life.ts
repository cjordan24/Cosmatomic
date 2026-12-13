/**
 * Life zoom, Phase 29 → datasets/biology/life-zoom.json + datasets/encyclopedia/life.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-life.ts
 *
 * Input: research/phase29/{human,vertebrates,vertebrates-gapfill,invertebrates,invertebrates-gapfill}.json, collected
 * 2026-12-13 under research/phase29/RULES.md. Each agent compared every fact quote and excerpt piece with the fetched page
 * by script (exceptions in research/SOURCE_NOTES_PHASE29.md). Excerpts come only from public-domain U.S. Government pages
 * (SEER, NHGRI, NIGMS) and CC BY articles; other papers, BioNumbers and WormAtlas give short numeric quotes only.
 *
 * What this script decides (and nothing else): which quoted fact each structure is drawn from, its shape, and the label.
 * It never converts a mass, volume or count into a length; such structures are listed with their quotes but not drawn.
 * A range is drawn at its geometric middle (as the Phase 12 zoom already does) and flagged `rangeMid`.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, writeDataset } from './lib/ingest.ts';

interface Section { heading: string | null; paragraphs: string[] }
interface RawEntry { id: string; title: string; pageTitle: string; url: string; source: string; license: string; citation: string; sections: Section[]; omittedSentences: number; animal: string }
interface RawFact { id: string; animal: string; level: string; structure: string; parent?: string | null; quantity: string; value: number | null; range?: [number, number] | null; unit: string; uncertainty?: string | null; quote: string; where: string; source: string; specimen?: string | null; note?: string | null }
interface RawSource { id: string; kind: string; citation: string; title: string; authors: string; year: number | string; institution: string; url: string; doi?: string; license?: string; usedFor: string[] }

const FILES = ['human', 'vertebrates', 'vertebrates-gapfill', 'invertebrates', 'invertebrates-gapfill'];

export const ANIMALS = [
  { id: 'human', label: 'Human', latin: 'Homo sapiens' },
  { id: 'mouse', label: 'House mouse', latin: 'Mus musculus' },
  { id: 'chicken', label: 'Chicken', latin: 'Gallus gallus' },
  { id: 'xenopus', label: 'African clawed frog', latin: 'Xenopus laevis' },
  { id: 'zebrafish', label: 'Zebrafish', latin: 'Danio rerio' },
  { id: 'octopus', label: 'Common octopus', latin: 'Octopus vulgaris' },
  { id: 'drosophila', label: 'Fruit fly', latin: 'Drosophila melanogaster' },
  { id: 'celegans', label: 'Nematode worm', latin: 'Caenorhabditis elegans' },
] as const;

/** The fact each animal's body is drawn from (null for the human: the BodyParts3D skeleton, as in Phase 12), and the drawn width ÷ length. */
const BODY: Record<string, { fact: string | null; aspect: number | string; measure: string }> = {
  human: { fact: null, aspect: 'model', measure: 'height of the BodyParts3D skeleton' },
  mouse: { fact: 'mouse-body-length-female', aspect: 0.3, measure: 'nose tip to tail base, C57BL/6J female' },
  chicken: { fact: 'chicken-body-length-ross308-42d', aspect: 0.7, measure: 'trunk and neck (no head or tail), 42-day Ross 308 broiler' },
  xenopus: { fact: 'xenopus-body-svl-lab-female-mean', aspect: 0.6, measure: 'snout–vent length, laboratory females' },
  zebrafish: { fact: 'zebrafish-body-standard-length-adult-30mm', aspect: 0.22, measure: 'standard length, adult' },
  octopus: { fact: 'octopus-total-length', aspect: 0.3, measure: 'total length, large adults' },
  drosophila: { fact: 'drosophila-body-length', aspect: 0.35, measure: 'body length, adult' },
  celegans: { fact: 'celegans-body-length', aspect: 'gf-celegans-body-diameter-adult', measure: 'adult length; drawn width = the quoted 80 µm diameter' },
};

/** Preferred drawing fact where a structure has several quoted lengths (others stay listed). */
const PREFER: Record<string, string> = {
  'human:small-intestine': 'human-small-intestine-length-seer',
  'human:hepatocyte': 'human-hepatocyte-edge',
  'human:neuron': 'human-neuron-length',
  'octopus:arm': 'gf-octopus-arm-length-l2',
  'drosophila:plasmatocyte': 'gf-drosophila-plasmatocyte-diameter-lin',
  'celegans:excretory-canal': 'celegans-excretory-canal-posterior-length',
  'chicken:eye': 'chicken-eye-axial-length-40d',
};
/** Facts never used for drawing (listed only): thresholds, definitions, staging cut-offs, and lengths of something other than the structure. */
const NO_DRAW = new Set(['zebrafish-oxytocin-neuron-soma-threshold', 'zebrafish-adult-standard-length-threshold', 'xenopus-body-svl-definition', 'human-cell-size-range-marguerat']);
/** Label overrides where the structure id would mislead. */
const LABEL: Record<string, string> = {
  'human:cone-photoreceptor': 'Cone photoreceptor (cell body)', 'human:rod-photoreceptor': 'Rod photoreceptor (cell body)',
  'mouse:neuron': 'Neuron (cell body)', 'mouse:retinal-ganglion-cell': 'Retinal ganglion cell (cell body)',
  'mouse:hepatocyte': 'Hepatocyte nucleus',
  'mouse:alveolus': 'Alveolar airspace (mean linear intercept)',
  'human:neuron': 'Neuron (longest: spine to big toe)',
  'celegans:excretory-canal': 'Excretory canal (posterior)',
  'human:alveolar-type-1-cell': 'Alveolar type I cell',
  'drosophila:malpighian-tubule': 'Malpighian tubule',
  'human:islet-of-langerhans': 'Islet of Langerhans',
  'chicken:ventricle': 'Ventricle wall (thickness)',
  'celegans:neuron': 'Neurite (diameter)',
  'drosophila:photoreceptor': 'Photoreceptor rhabdomere (diameter)',
  'drosophila:neuron': 'Neuron (average total neurite length)',
};
/** Long, thin structures drawn as bars: the quoted length along x; the second quoted dimension (if any) across. */
const TUBES = new Set(['small-intestine', 'large-intestine', 'esophagus', 'urethra', 'epididymis', 'duodenum', 'rectum', 'intestine', 'midgut', 'malpighian-tubule', 'excretory-canal', 'excretory-duct', 'arm', 'vagina', 'caecum',
  'neuron', 'sperm', 'spermatozoon', 'cardiomyocyte', 'body-wall-muscle-cell', 'touch-receptor-neuron', 'amphid-cilium', 'indirect-flight-muscle-fibre', 'microvillus', 'sarcomere', 'gill-filament', 'intestinal-villus', 'enterocyte', 'osteocyte']);
const LINEAR = ['length', 'diameter', 'width', 'thickness'];
const TO_M: Record<string, number> = { nm: 1e-9, 'µm': 1e-6, mm: 1e-3, cm: 1e-2, m: 1, ft: 0.3048 };

export const metres = (f: { value: number | null; range?: [number, number] | null; unit: string }): { m: number; rangeMid: boolean } | null => {
  const k = TO_M[f.unit];
  if (!k) return null;
  if (f.value != null) return { m: f.value * k, rangeMid: false };
  if (f.range) return { m: Math.sqrt(f.range[0] * f.range[1]) * k, rangeMid: true };
  return null;
};

const entries: RawEntry[] = [];
const facts: Record<string, RawFact & { m?: number }> = {};
const sources = new Map<string, RawSource>();
for (const f of FILES) {
  const d = JSON.parse(readFileSync(join(ROOT, 'research', 'phase29', `${f}.json`), 'utf8')) as { sources: RawSource[]; entries: RawEntry[]; facts: RawFact[] };
  for (const s of d.sources) if (!sources.has(s.id)) sources.set(s.id, s);
  entries.push(...d.entries);
  for (const x of d.facts) {
    if (facts[x.id]) throw new Error(`duplicate fact id ${x.id}`);
    const lin = LINEAR.includes(x.quantity) ? metres(x) : null;
    facts[x.id] = { ...x, parent: x.parent ?? null, range: x.range ?? null, uncertainty: x.uncertainty ?? null, specimen: x.specimen ?? null, note: x.note ?? null, ...(lin ? { m: lin.m } : {}) };
  }
}

// ---------------------------------------------------------------- structures
const body = JSON.parse(readFileSync(join(ROOT, 'datasets/biology/body.json'), 'utf8')) as { organs: { id: string; label: string; model: { extentMm: [number, number, number] } }[] };
const skel = body.organs.find((o) => o.id === 'skeleton')!.model.extentMm;
/** Human organs that the new research quotes only by mass or volume: drawn from the BodyParts3D model's extent (derived, as Phase 12 drew the body). */
/** Human organs drawn as pictures of the BodyParts3D model (public/models/sprites). */
const SPRITES: Record<string, string[]> = { heart: ['heart'], stomach: ['stomach'], liver: ['liver'], lungs: ['right-lung', 'left-lung'], kidney: ['right-kidney', 'left-kidney'], brain: ['brain'] };
/** Width ÷ length for structures quoted by length only (schematic; the length stays the quoted fact). */
const ASPECT: Record<string, number> = { 'human:sarcomere': 0.55, 'human:microvillus': 0.18, 'zebrafish:intestinal-villus': 0.38, 'zebrafish:gill-filament': 0.28, 'zebrafish:enterocyte': 0.35, 'human:osteocyte': 9.2 / 18.9, 'human:sperm': 0.08, 'xenopus:spermatozoon': 0.08, 'octopus:sperm': 0.08, 'mouse:lens': 0.6, 'chicken:lens': 0.19 };
const MODEL_FALLBACK: Record<string, string> = { brain: 'brain', heart: 'heart', lungs: 'right-lung', stomach: 'stomach' };

interface Draw { w: number; h: number; shape: 'ellipse' | 'bar'; fact: string | null; rangeMid: boolean; derived: string | null }
interface Structure { id: string; animal: string; structure: string; level: string; parent: string | null; label: string; draw: Draw | null; facts: string[] }
const structures: Structure[] = [];
const title = (s: string) => s.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()).replace(/\bi\b/g, 'I');

for (const a of ANIMALS) {
  const fs = Object.values(facts).filter((f) => f.animal === a.id);
  const groups = new Map<string, typeof fs>();
  for (const f of fs) groups.set(f.structure, [...(groups.get(f.structure) ?? []), f]);
  // body
  const b = BODY[a.id];
  const bodyFacts = (groups.get('body') ?? []).map((f) => f.id);
  let bw: number, bh: number;
  if (b.fact) {
    const L = facts[b.fact].m!;
    const across = typeof b.aspect === 'number' ? L * b.aspect : facts[b.aspect].m!;
    [bw, bh] = [L, across];
  } else { [bw, bh] = [skel[0] / 1000, skel[2] / 1000]; } // the human stands upright: width × height
  structures.push({ id: `${a.id}:body`, animal: a.id, structure: 'body', level: 'body', parent: null, label: `${a.label} — whole body`,
    draw: { w: bw, h: bh, shape: 'ellipse', fact: b.fact, rangeMid: false, derived: b.fact ? (typeof b.aspect === 'number' ? `${b.measure}; drawn width schematic (${b.aspect} × length)` : b.measure) : 'BodyParts3D skeleton extent, standing (model measurement, as in the Phase 12 zoom)' }, facts: bodyFacts, ...(a.id === 'human' ? { sprites: ['skeleton'] } : {}) });
  for (const [s, list] of groups) {
    if (s === 'body') continue;
    const key = `${a.id}:${s}`;
    const lin = list.filter((f) => f.m != null && !NO_DRAW.has(f.id));
    const order = (f: RawFact) => (PREFER[key] === f.id ? -1 : LINEAR.indexOf(f.quantity) * 2 + (f.value == null ? 1 : 0));
    lin.sort((x, y) => order(x) - order(y));
    const level = list[0].level, parent = list.find((f) => f.parent)?.parent ?? 'body';
    let draw: Draw | null = null;
    if (lin.length) {
      const p = lin[0], across = lin.find((f) => f.quantity !== p.quantity && f.quantity !== 'thickness' && f.m! < p.m!);
      const tube = TUBES.has(s) && p.quantity === 'length';
      draw = { w: p.m!, h: across ? across.m! : tube ? p.m! / 25 : p.m!, shape: tube || across ? (tube ? 'bar' : 'ellipse') : 'ellipse', fact: p.id, rangeMid: p.value == null, derived: !across && tube ? 'drawn thickness schematic (length ÷ 25)' : null };
      if (p.quantity === 'thickness') draw = { ...draw, shape: 'bar', h: p.m!, w: p.m! * 20, derived: 'a slab: the quoted thickness across; its width is schematic (the containing structure’s width, or 20 × the thickness)' };
    } else if (a.id === 'human' && MODEL_FALLBACK[s]) {
      const e = body.organs.find((o) => o.id === MODEL_FALLBACK[s])!.model.extentMm;
      const sorted = [...e].sort((x, y) => y - x);
      draw = { w: sorted[0] / 1000, h: sorted[1] / 1000, shape: 'ellipse', fact: null, rangeMid: false, derived: `largest two extents of the BodyParts3D ${MODEL_FALLBACK[s].replace('-', ' ')} model (${sorted[0].toFixed(0)} × ${sorted[1].toFixed(0)} mm)` };
    }
    if (draw && ASPECT[key]) draw = draw.fact && facts[draw.fact]?.quantity === 'thickness' ? { ...draw, w: draw.h / ASPECT[key], shape: 'ellipse', derived: `the quoted thickness sets the height; the width is schematic (thickness ÷ ${+ASPECT[key].toFixed(2)})` } : { ...draw, h: draw.w * ASPECT[key], shape: 'ellipse', derived: `the quoted length sets the size; the width is schematic (${+ASPECT[key].toFixed(2)} × length)` };
    if (draw && a.id === 'human' && SPRITES[s]) draw = { ...draw, derived: `${draw.derived ? draw.derived + '; ' : ''}outline size as quoted; the picture is the BodyParts3D ${s} model scaled uniformly so its longest side equals that size, at the model’s position in the body` };
    const q = lin[0]?.quantity;
    const label = LABEL[key] ?? (q === 'thickness' ? `${title(s)} (thickness)` : q === 'diameter' && TUBES.has(s) ? `${title(s)} (diameter)` : title(s));
    structures.push({ id: key, animal: a.id, structure: s, level, parent, label, draw, facts: list.map((f) => f.id), ...(a.id === 'human' && SPRITES[s] ? { sprites: SPRITES[s] } : {}) });
  }
}
// slabs (thickness only) span their containing structure when that is drawn and narrower than 20 × the thickness
for (const st of structures) {
  if (!st.draw || !st.draw.derived?.startsWith('a slab')) continue;
  const par = structures.find((o) => o.animal === st.animal && o.structure === st.parent && o.draw);
  if (par && par.draw!.w < st.draw.w) st.draw.w = Math.max(par.draw!.w, st.draw.h);
}
const ORDER = { body: 0, organ: 1, tissue: 2, cell: 3 } as Record<string, number>;
structures.sort((x, y) => ANIMALS.findIndex((a) => a.id === x.animal) - ANIMALS.findIndex((a) => a.id === y.animal) || ORDER[x.level] - ORDER[y.level] || (y.draw?.w ?? 0) - (x.draw?.w ?? 0));

// ---------------------------------------------------------------- encyclopedia entries
const ENTITY = (animal: string) => `structure:life-${animal}`;
const out = entries.map((e) => ({
  id: e.id, entity: ENTITY(e.animal), category: 'life', title: e.title, pageTitle: e.pageTitle, url: e.url, source: e.source,
  license: e.license, citation: e.citation, match: [], seeAlso: entries.filter((o) => o.animal === e.animal && o.id !== e.id).map((o) => o.id).slice(0, 4), exampleWavelengthM: null,
  sections: e.sections.map((s) => ({ heading: s.heading, paragraphs: s.paragraphs })), omittedSentences: e.omittedSentences,
}));
const existing = new Set(readFileSync(join(ROOT, 'research/phase29/existing-source-ids.txt'), 'utf8').split('\n').filter(Boolean));
const used = new Set([...Object.values(facts).map((f) => f.source), ...out.map((e) => e.source)]);
for (const id of used) if (!sources.has(id) && !existing.has(id)) throw new Error(`unknown source ${id}`);
const manifestSources = [...used].map((id) => { const s = sources.get(id); return { institution: s?.institution ?? 'see Source index', url: s?.url ?? `#/sources/${id}`, license: s?.license ?? 'see Source index', notes: id }; });

writeDataset('datasets/encyclopedia/life.json', {
  version: '1.0.0',
  note: 'Phase 29: the life zoom. Verbatim excerpts from public-domain U.S. Government pages (NCI SEER Training, NHGRI, NIGMS) and CC BY articles; omitted sentences marked […].',
  entries: out,
}, { dataset: 'encyclopedia-life', version: '1.0.0', records: out.length, sources: manifestSources.filter((m) => out.some((e) => e.source === m.notes)), adapter: 'scripts/ingestion/curated-life.ts', warnings: [] });

writeDataset('datasets/biology/life-zoom.json', { version: '1.0.0', animals: ANIMALS, structures, facts }, {
  dataset: 'life-zoom', version: '1.0.0', records: Object.keys(facts).length, sources: manifestSources, adapter: 'scripts/ingestion/curated-life.ts',
  warnings: ['Papers without an open licence, BioNumbers and WormAtlas (All Rights Reserved) give short numeric quotes only.', 'Masses, volumes and counts are never converted into lengths; such structures are listed but not drawn.', 'Ranges are drawn at their geometric middle (rangeMid).', 'Human brain, heart, lungs and stomach are drawn from BodyParts3D model extents (derived).'],
});

const lines = [...sources.values()].filter((s) => !existing.has(s.id)).map((s) => {
  const kind = ['journal-article', 'book', 'database', 'standard', 'software', 'report'].includes(s.kind) ? s.kind : 'report';
  return '  ' + JSON.stringify({ id: s.id, kind, citation: s.citation, title: s.title, authors: s.authors, year: s.year, institution: s.institution ?? "not recorded (see citation)", url: s.url, ...(s.doi ? { doi: s.doi } : {}), license: s.license, authorBio: null, usedFor: s.usedFor, datasets: out.some((e) => e.source === s.id) ? ['life-zoom', 'encyclopedia-life'] : ['life-zoom'] }) + ',';
});
writeFileSync(join(ROOT, 'research/phase29/sources-new.txt'), lines.join('\n') + '\n');
const drawn = structures.filter((s) => s.draw).length;
console.log(`life: ${out.length} entries, ${Object.keys(facts).length} facts, ${structures.length} structures (${drawn} drawn), ${used.size} sources (${lines.length} new → research/phase29/sources-new.txt)`);
