/**
 * Anatomy coverage (Phase 32, Stage 8, biologic): what this app actually holds, species × system × named structure.
 *
 * Derived only from data already in the app:
 *  - `datasets/biology/body.json` — the BodyParts3D 4.0 meshes in public/models/body-organs.glb (human only; CC BY 4.0,
 *    DBCLS, recorded in BodyView and KNOWN_LIMITATIONS "Human body (Gate 12.1)");
 *  - `datasets/biology/life-zoom.json` — the Phase 29 life zoom: 8 animals, each structure with its quoted facts and,
 *    when a length was quoted, a 2D outline drawn at that size.
 *
 * Status per named structure:
 *  - present   — a 3D anatomical mesh of this species' structure is in the app (only human organs from BodyParts3D);
 *  - schematic — drawn in 2D at a quoted size in the life zoom; the shape and position are schematic;
 *  - missing   — named with quoted facts (mass, volume or count) but no drawable size, so nothing is drawn.
 * A system with no named structure for a species is listed as "none named" (also missing).
 *
 * The grouping of structures into systems is this page's own (SEER's ten systems plus "Integument" and "Other");
 * it is a filing aid, not a sourced classification.
 */
import bodyData from '@datasets/biology/body.json';
import { ANIMALS, LIFE_STRUCTURES, type AnimalId, type LifeStructure } from '../zoom/lifeZoom';

export type CoverageStatus = 'present' | 'schematic' | 'missing';
export const STATUS_LABEL: Record<CoverageStatus, string> = { present: '3D model', schematic: '2D schematic at quoted size', missing: 'named, not drawn' };
export const STATUS_MARK: Record<CoverageStatus, string> = { present: '●', schematic: '◐', missing: '○' };

/** SEER's ten systems (as quoted in body.json) plus two filing columns of this page. */
export const SYSTEMS = ['Skeletal', 'Muscular', 'Nervous', 'Endocrine', 'Cardiovascular', 'Lymphatic', 'Respiratory', 'Digestive', 'Urinary', 'Reproductive', 'Integument', 'Other'] as const;
export type SystemName = typeof SYSTEMS[number];

/** This page's grouping of every structure id in the life zoom (and the BodyParts3D skeleton). */
export const SYSTEM_OF: Record<string, SystemName> = {
  skeleton: 'Skeletal', osteocyte: 'Skeletal',
  sarcomere: 'Muscular', myofibril: 'Muscular', 'body-wall-muscle': 'Muscular', 'body-wall-muscle-cell': 'Muscular', 'indirect-flight-muscle': 'Muscular', 'indirect-flight-muscle-fibre': 'Muscular',
  brain: 'Nervous', neuron: 'Nervous', 'spinal-cord': 'Nervous', 'cerebral-cortex': 'Nervous', 'amacrine-neuron': 'Nervous', 'large-neuron': 'Nervous', 'gastric-ganglion': 'Nervous',
  'optic-lobe': 'Nervous', 'nervous-system': 'Nervous', 'touch-receptor-neuron': 'Nervous', 'amphid-cilium': 'Nervous', 'retinal-ganglion-cell': 'Nervous', 'lateral-line': 'Nervous',
  eye: 'Nervous', retina: 'Nervous', lens: 'Nervous', 'rod-photoreceptor': 'Nervous', 'cone-photoreceptor': 'Nervous', photoreceptor: 'Nervous', ommatidium: 'Nervous', 'compound-eye': 'Nervous',
  thyroid: 'Endocrine', 'islet-of-langerhans': 'Endocrine',
  heart: 'Cardiovascular', aorta: 'Cardiovascular', myocardium: 'Cardiovascular', cardiomyocyte: 'Cardiovascular', ventricle: 'Cardiovascular',
  'red-blood-cell': 'Cardiovascular', 'red-blood-cell-nucleus': 'Cardiovascular', monocyte: 'Cardiovascular', neutrophil: 'Cardiovascular', lymphocyte: 'Cardiovascular',
  haemocyte: 'Cardiovascular', plasmatocyte: 'Cardiovascular', lamellocyte: 'Cardiovascular', coelomocyte: 'Cardiovascular',
  spleen: 'Lymphatic',
  lungs: 'Respiratory', lung: 'Respiratory', alveolus: 'Respiratory', 'alveolar-type-1-cell': 'Respiratory', trachea: 'Respiratory', 'gill-filament': 'Respiratory', 'gill-lamella': 'Respiratory',
  stomach: 'Digestive', liver: 'Digestive', 'small-intestine': 'Digestive', 'large-intestine': 'Digestive', esophagus: 'Digestive', duodenum: 'Digestive', rectum: 'Digestive', pancreas: 'Digestive',
  gallbladder: 'Digestive', hepatocyte: 'Digestive', enterocyte: 'Digestive', microvillus: 'Digestive', 'intestinal-villus': 'Digestive', intestine: 'Digestive', 'intestinal-cell': 'Digestive',
  midgut: 'Digestive', caecum: 'Digestive', gizzard: 'Digestive', proventriculus: 'Digestive', pharynx: 'Digestive', 'pancreatic-acinar-cell': 'Digestive',
  kidney: 'Urinary', nephron: 'Urinary', glomerulus: 'Urinary', podocyte: 'Urinary', urethra: 'Urinary', 'malpighian-tubule': 'Urinary', 'excretory-canal': 'Urinary', 'excretory-duct': 'Urinary',
  testis: 'Reproductive', ovary: 'Reproductive', epididymis: 'Reproductive', vagina: 'Reproductive', sperm: 'Reproductive', 'sperm-head': 'Reproductive', spermatogonium: 'Reproductive',
  spermatozoon: 'Reproductive', oocyte: 'Reproductive', 'oocyte-nucleus': 'Reproductive', egg: 'Reproductive', 'preovulatory-follicle': 'Reproductive', spermatheca: 'Reproductive',
  skin: 'Integument', dermis: 'Integument', epidermis: 'Integument', cuticle: 'Integument', chromatophore: 'Integument', 'wing-epidermal-cell': 'Integument',
  adipocyte: 'Other', 'swim-bladder': 'Other', arm: 'Other', sucker: 'Other',
};

interface BodyOrgan { id: string; label: string; system: string; note: string | null; model: { trianglesFull: number; trianglesDecimated: number; extentMm: number[] } }
export const BODY_ORGANS = (bodyData as unknown as { organs: BodyOrgan[] }).organs;
/** BodyParts3D organ id (body.json) → life-zoom structure name it covers */
export const MESH_TO_STRUCTURE: Record<string, string> = {
  heart: 'heart', stomach: 'stomach', liver: 'liver', 'small-intestine': 'small-intestine', 'large-intestine': 'large-intestine',
  'right-kidney': 'kidney', 'left-kidney': 'kidney', 'right-lung': 'lungs', 'left-lung': 'lungs', brain: 'brain', skeleton: 'skeleton',
};

export interface CoverageItem {
  animal: AnimalId; structure: string; label: string; level: string; system: SystemName; status: CoverageStatus;
  /** why this status: the mesh, the quoted size used, or what kind of facts exist */
  basis: string;
  /** life-zoom id (animal:structure) when the structure is in the zoom, for a link */
  zoomId: string | null;
}

function meshesFor(structure: string): BodyOrgan[] {
  return BODY_ORGANS.filter((o) => MESH_TO_STRUCTURE[o.id] === structure);
}

function itemOf(s: LifeStructure): CoverageItem {
  const system = SYSTEM_OF[s.structure] ?? 'Other';
  const meshes = s.animal === 'human' ? meshesFor(s.structure) : [];
  if (meshes.length) {
    const tri = meshes.reduce((t, m) => t + m.model.trianglesDecimated, 0);
    const note = meshes.find((m) => m.note)?.note;
    return { animal: s.animal, structure: s.structure, label: s.label, level: s.level, system, status: 'present', zoomId: s.id,
      basis: `BodyParts3D mesh${meshes.length > 1 ? `es (${meshes.map((m) => m.label).join(', ')})` : ''}, decimated to ${tri.toLocaleString('en-GB')} triangles${note ? `; ${note}` : ''}` };
  }
  if (s.draw) {
    return { animal: s.animal, structure: s.structure, label: s.label, level: s.level, system, status: 'schematic', zoomId: s.id,
      basis: s.draw.derived ? `outline ${s.draw.fact ? 'from a quoted size' : 'from a model extent'}; ${s.draw.derived}` : 'outline at the quoted size; shape and position schematic' };
  }
  return { animal: s.animal, structure: s.structure, label: s.label, level: s.level, system, status: 'missing', zoomId: s.id,
    basis: `${s.facts.length} quoted fact${s.facts.length === 1 ? '' : 's'} (mass, volume or count), no quoted length, so not drawn` };
}

let cache: CoverageItem[] | null = null;
/** Every named structure of the 8 animals (the whole body excluded), plus the human skeleton mesh. Deterministic order. */
export function anatomyCoverage(): CoverageItem[] {
  if (cache) return cache;
  const out = LIFE_STRUCTURES.filter((s) => s.level !== 'body').map(itemOf);
  const sk = BODY_ORGANS.find((o) => o.id === 'skeleton');
  if (sk) out.push({ animal: 'human', structure: 'skeleton', label: 'Skeleton', level: 'organ', system: 'Skeletal', status: 'present', zoomId: null,
    basis: `BodyParts3D mesh, decimated to ${sk.model.trianglesDecimated.toLocaleString('en-GB')} triangles; ${sk.note ?? ''}`.trim() });
  const order = ANIMALS.map((a) => a.id);
  out.sort((a, b) => order.indexOf(a.animal) - order.indexOf(b.animal) || SYSTEMS.indexOf(a.system) - SYSTEMS.indexOf(b.system) || a.label.localeCompare(b.label));
  cache = out;
  return out;
}

export type Counts = Record<CoverageStatus, number>;
const zero = (): Counts => ({ present: 0, schematic: 0, missing: 0 });

/** counts per animal and system; `none` lists the systems with no named structure for that animal */
export function coverageGrid(items = anatomyCoverage()): { animal: AnimalId; label: string; cells: Record<SystemName, CoverageItem[]>; totals: Counts; none: SystemName[] }[] {
  return ANIMALS.map((a) => {
    const cells = Object.fromEntries(SYSTEMS.map((s) => [s, [] as CoverageItem[]])) as Record<SystemName, CoverageItem[]>;
    const totals = zero();
    for (const it of items) if (it.animal === a.id) { cells[it.system].push(it); totals[it.status]++; }
    return { animal: a.id, label: a.label, cells, totals, none: SYSTEMS.filter((s) => cells[s].length === 0) };
  });
}

export function countStatus(items: CoverageItem[]): Counts {
  const c = zero();
  for (const it of items) c[it.status]++;
  return c;
}

/** the resolution limits stated on the page, each computed or quoted from the data above */
export function resolutionLimits(): string[] {
  const full = BODY_ORGANS.reduce((t, o) => t + o.model.trianglesFull, 0), shown = BODY_ORGANS.reduce((t, o) => t + o.model.trianglesDecimated, 0);
  const nonHuman = ANIMALS.filter((a) => a.id !== 'human').length;
  return [
    `3D anatomy exists for one species only: the human BodyParts3D model (one adult model, not a population average). For the other ${nonHuman} animals there is no 3D mesh at all; their structures are 2D outlines.`,
    `The human meshes are decimated from ${full.toLocaleString('en-GB')} to ${shown.toLocaleString('en-GB')} triangles, so fine detail (skull, vertebrae, small vessels) is lost.`,
    'A "2D schematic" structure is drawn at one quoted size (a length, diameter, width or thickness); its shape, proportions and position are schematic, not measured.',
    'A "named, not drawn" structure has only a mass, volume or count in the sources read; those are never converted into a length.',
    'An empty system means no structure of that system was found in the sources read for that animal, not that the animal lacks it.',
  ];
}
