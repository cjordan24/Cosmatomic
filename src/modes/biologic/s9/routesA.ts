/**
 * Phase 32, Stage 9 (biologic): 3D views of the scale of life, the zoom, the body boxes, biomolecules, the genetic
 * code, protein traces, cells, membranes, transport and plants. Every builder uses the route's existing model
 * functions and bundled data (imported unchanged); positions and shapes are schematic unless the honesty line says
 * "to scale".
 */
import { codonTable, toRna } from '@/core/biology/geneticCode';
import { sphereArea, sphereVolume, surfaceToVolume, volumeRatio } from '@/core/biology/cellGeometry';
import { celsiusToKelvin, hodgkinKatzE, nernst, type Ions } from '@/core/biology/membrane';
import { diffusionTime, michaelisMenten, osmoticPressure, randomWalk, rmsDisplacement3D } from '@/core/biology/transport';
import { residues, ssFractions, type PdbStructure, type SS } from '@/core/biology/pdb';
import { radiusOfGyration } from '@/core/biology/structure';
import { CONSTANTS } from '@/core/constants/constants';
import { planckLambda, peakWavelength } from '@/core/physics/thermal/radiation';
import { LIFE_SIZES, formatLen, lifeSize, reportCentre, reportSpan, CATEGORY_COLOR } from '@/modes/biologic/atlas/lifeSizes';
import { AMINO_ACIDS, GROUPS, STANDARD_CODE, VERT_MITO_CODE, molecule, type BioGroup } from '@/modes/biologic/molecules/biomolecules';
import { ELEMENTS } from '@/modes/atomic/atoms/elements';
import body from '@datasets/biology/body.json';
import membranes from '@datasets/biology/membranes.json';
import transport from '@datasets/biology/transport.json';
import plants from '@datasets/biology/plants.json';
import pdbIndex from '@datasets/biology/pdb-index.json';
import { clamp, gridXZ, sig, type Built, type Prim, type RouteSpec, type V3, type Vals } from './scene';

const n = (v: Vals, k: string) => Number(v[k]);
const s = (v: Vals, k: string) => String(v[k]);

// ---------- scale of life (#/biologic) ----------
const lifeOpts = LIFE_SIZES.map((x) => [x.id, x.label] as [string, string]);
const sizeOf = (id: string) => reportCentre(lifeSize(id)!.reports[0]);
export const atlas: RouteSpec = {
  slug: 'atlas', route: 'atlas', tab: null, title: 'Scale of life in 3D',
  action: 'Pick two items; both are drawn as spheres at their true relative size and the ratio updates',
  controls: [
    { kind: 'select', key: 'sel', label: 'Item', options: lifeOpts, def: lifeSize('red-blood-cell') ? 'red-blood-cell' : lifeOpts[0][0] },
    { kind: 'select', key: 'cmp', label: 'Compared with', options: lifeOpts, def: lifeSize('human-egg') ? 'human-egg' : lifeOpts[lifeOpts.length - 1][0] },
  ],
  build: (v) => {
    const a = lifeSize(s(v, 'sel'))!, b = lifeSize(s(v, 'cmp'))!;
    const la = sizeOf(a.id), lb = sizeOf(b.id), big = Math.max(la, lb), R = 2;
    const ra = (la / big) * R, rb = (lb / big) * R;
    const prims: Prim[] = [
      { k: 'sphere', p: [-ra - 0.3, 0, 0], r: Math.max(ra, 0.004), c: CATEGORY_COLOR[a.category], o: 0.85 },
      { k: 'sphere', p: [rb + 0.3, 0, 0], r: Math.max(rb, 0.004), c: CATEGORY_COLOR[b.category], o: 0.85 },
      { k: 'text', p: [-ra - 0.3, -Math.max(ra, 0.15) - 0.35, 0], text: a.label, c: CATEGORY_COLOR[a.category] },
      { k: 'text', p: [rb + 0.3, Math.max(rb, 0.15) + 0.35, 0], text: b.label, c: CATEGORY_COLOR[b.category] },
    ];
    const ratio = la >= lb ? la / lb : lb / la;
    return {
      prims,
      readout: [['Size ratio', `${sig(ratio)} ×`], [a.label, formatLen(la)], [b.label, formatLen(lb)], ['Powers of ten apart', sig(Math.log10(ratio), 2)]],
      description: `${a.label} (${formatLen(la)}) beside ${b.label} (${formatLen(lb)}), both drawn as spheres to one scale; the larger is ${sig(ratio)} times the smaller.${Math.min(ra, rb) < 0.004 ? ' The smaller one is below one pixel at this scale and is drawn as a dot.' : ''}`,
    };
  },
  honesty: 'Sizes to scale (the representative value of each item’s first quoted report; a range uses its geometric mean). Every item is drawn as a sphere: the shapes are not.',
  sources: ['nigms-inside-the-cell'], life: 'biologic-atlas',
};

// ---------- body → molecule zoom (#/biologic/zoom) ----------
interface Organ { id: string; label: string; system: string; model: { volumeCm3: number; extentMm: number[]; boundsMm: { min: number[]; max: number[] } } }
const ORGANS = (body as unknown as { organs: Organ[] }).organs;
const skel = ORGANS.find((o) => o.id === 'skeleton')!;
const mitoSpan = reportSpan(lifeSize('mitochondrion')!.reports[0]), riboSpan = reportSpan(lifeSize('ribosome')!.reports[0]);
export const ZOOM_STOPS: { id: string; label: string; size: number; pos: [number, number]; color: string }[] = [
  { id: 'body', label: 'Human body', size: skel.model.extentMm[2] / 1000, pos: [0, 0], color: '#e8e2d0' },
  { id: 'kidney', label: 'Kidney (12 cm)', size: 0.12, pos: [0, 0], color: '#b18cff' },
  { id: 'cell', label: 'Cell (30 µm)', size: 30e-6, pos: [0, 0], color: '#c9b4ff' },
  { id: 'nucleus', label: 'Nucleus (5 µm)', size: 5e-6, pos: [0, 0], color: '#b18cff' },
  { id: 'mitochondrion', label: 'Mitochondrion', size: Math.sqrt(mitoSpan[0] * mitoSpan[1]), pos: [8e-6, 6e-6], color: '#ff7a90' },
  { id: 'ribosome', label: 'Ribosome', size: Math.sqrt(riboSpan[0] * riboSpan[1]), pos: [-7e-6, 7e-6], color: '#b6f7d6' },
  { id: 'dna', label: 'DNA (2 nm wide)', size: 2e-9, pos: [0, 0], color: '#5cf2a6' },
  { id: 'water', label: 'Water molecule', size: sizeOf('mol-pubchem-962'), pos: [0, 0], color: '#7df9ff' },
];
export const ZOOM_RANGE: [number, number] = [Math.log10(4e-10), Math.log10(2.4)];
/** stops drawn in a view `w` metres wide: larger than 1/400 of the view and not more than 3 views wide */
export const zoomVisible = (w: number) => ZOOM_STOPS.filter((st) => st.size >= w / 400 && st.size <= w * 3);
export const zoom: RouteSpec = {
  slug: 'zoom', route: 'zoom', tab: null, title: 'From the body to a molecule, in 3D',
  action: 'Change the view width; the objects at that scale appear as nested spheres at their quoted sizes',
  controls: [{ kind: 'range', key: 'z', label: 'View width (log₁₀ m)', min: ZOOM_RANGE[0], max: ZOOM_RANGE[1], step: 0.01, def: ZOOM_RANGE[1] }],
  build: (v) => {
    const w = 10 ** n(v, 'z'), k = 6 / w; // the view is 6 scene units wide
    const vis = zoomVisible(w);
    const prims: Prim[] = [];
    for (const st of vis) {
      const r = (st.size / 2) * k, p: V3 = [st.pos[0] * k, st.pos[1] * k, 0];
      if (st.id === 'body') prims.push({ k: 'box', p, s: [r * 0.3, 2 * r, r * 0.15], c: st.color, o: 0.25 });
      else if (st.id === 'dna') prims.push({ k: 'rod', a: [0, -10 * r, 0], b: [0, 10 * r, 0], r, c: st.color, o: 0.8 });
      else prims.push({ k: 'sphere', p, r, c: st.color, o: 0.22 });
      if (r < 5) prims.push({ k: 'text', p: [p[0], p[1] + Math.min(r, 2.6) + 0.2, 0], text: st.label, c: st.color });
    }
    prims.push({ k: 'rod', a: [-3, -2.8, 0], b: [3, -2.8, 0], r: 0.015, c: '#9aa6c8' });
    return {
      prims,
      readout: [['View width', formatLen(w)], ['Objects at this scale', vis.map((x) => x.label).join(', ') || 'none'], ['Largest fully in view', vis.find((x) => x.size <= w)?.label ?? 'none']],
      description: `View ${formatLen(w)} wide. Shown: ${vis.map((x) => x.label).join(', ') || 'nothing at this scale'}. All sizes to one scale; positions schematic.`,
    };
  },
  honesty: 'Every object at its quoted size in one linear scale for the current width; nesting and positions are schematic (the same layout as the 2D zoom). Bodies and molecules are not spheres.',
  sources: ['bodyparts3d', 'seer-training', 'nigms-inside-the-cell'], life: 'biologic-zoom',
};

// ---------- body (#/biologic/body): the model's own bounding boxes ----------
const SYS_COLOUR: Record<string, string> = { Skeletal: '#e8e2d0', Cardiovascular: '#ff5a6e', Respiratory: '#7df9ff', Nervous: '#f5c76b', Digestive: '#c99a6b', Urinary: '#b18cff' };
const sk = skel.model.boundsMm, centre = [0, 1, 2].map((i) => (sk.min[i] + sk.max[i]) / 2);
/** organ box in scene units (1 unit = 0.5 m); x = left–right, y = head–foot (model z), z = front–back */
export function organBox(o: Organ): { p: V3; s: V3 } {
  const b = o.model.boundsMm, k = 2 / 1000;
  const c = [0, 1, 2].map((i) => ((b.min[i] + b.max[i]) / 2 - centre[i]) * k), e = [0, 1, 2].map((i) => (b.max[i] - b.min[i]) * k);
  return { p: [c[0], c[2], -c[1]], s: [e[0], e[2], e[1]] };
}
export const bodyBoxes: RouteSpec = {
  slug: 'body', route: 'body', tab: null, title: 'The body model as measured boxes',
  action: 'Pick an organ and isolate it; its box, size and volume (from the model files) update',
  controls: [
    { kind: 'select', key: 'sel', label: 'Organ', options: ORGANS.map((o) => [o.id, o.label]), def: 'heart' },
    { kind: 'select', key: 'iso', label: 'Show', options: [['0', 'all organs'], ['1', 'the selected organ only']], def: '0' },
  ],
  build: (v) => {
    const sel = ORGANS.find((o) => o.id === s(v, 'sel'))!, iso = s(v, 'iso') === '1';
    const prims: Prim[] = [];
    for (const o of ORGANS) {
      if (iso && o.id !== sel.id) continue;
      const bx = organBox(o);
      prims.push({ k: 'box', ...bx, c: o.id === sel.id ? '#5cf2a6' : SYS_COLOUR[o.system] ?? '#ccc', o: o.id === sel.id ? 0.7 : o.id === 'skeleton' ? 0.08 : 0.3 });
    }
    const bx = organBox(sel);
    prims.push({ k: 'text', p: [bx.p[0], bx.p[1] + bx.s[1] / 2 + 0.15, bx.p[2]], text: sel.label, c: '#5cf2a6' });
    return {
      prims,
      readout: [['Organ', `${sel.label} (${sel.system})`], ['Box (x · y · z)', `${sel.model.extentMm.map((x) => (x / 10).toFixed(1)).join(' × ')} cm`], ['Volume of its parts', `${sig(sel.model.volumeCm3, 4)} cm³`], ['Organs drawn', String(prims.filter((p) => p.k === 'box').length)]],
      description: `${iso ? 'Only' : 'All organs, with'} the ${sel.label} highlighted: its bounding box from the full-resolution BodyParts3D files, ${sel.model.extentMm.map((x) => (x / 10).toFixed(1)).join(' by ')} cm.`,
    };
  },
  honesty: 'Boxes are the bounding boxes of the full-resolution BodyParts3D parts (to scale, in their true positions); the organ shapes themselves are in the existing 3D body model. Human only: no other species’ anatomy exists in the app.',
  sources: ['bodyparts3d'], life: 'biologic-body', camera: [3, 1.5, 4],
};

// ---------- biomolecules (#/biologic/molecules?tab=amino|nucleic|carbs|lipids) ----------
const EL_COLOUR: Record<string, string> = { H: '#e6ecff', C: '#8fd9a8', N: '#5b8cff', O: '#ff5a5a', S: '#f5d76b', P: '#ffa64d' };
export function moleculeBuild(id: string, heavyOnly: boolean): Built {
  const m = molecule(id);
  const keep = m.atoms.map((a) => !(heavyOnly && a.Z === 1));
  const cx = m.atoms.reduce((t, a) => t + a.x, 0) / m.atoms.length, cy = m.atoms.reduce((t, a) => t + a.y, 0) / m.atoms.length, cz = m.atoms.reduce((t, a) => t + a.z, 0) / m.atoms.length;
  let ext = 0;
  for (const a of m.atoms) for (const b of m.atoms) ext = Math.max(ext, Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z));
  const k = 4.5 / Math.max(4, ext);
  const P = (i: number): V3 => [(m.atoms[i].x - cx) * k, (m.atoms[i].y - cy) * k, (m.atoms[i].z - cz) * k];
  const prims: Prim[] = [];
  m.bonds.forEach((b) => { if (keep[b.a] && keep[b.b]) prims.push({ k: 'rod', a: P(b.a), b: P(b.b), r: 0.05, c: '#9aa6c8' }); });
  m.atoms.forEach((a, i) => { if (keep[i]) { const sym = ELEMENTS[a.Z - 1]?.symbol ?? '?'; prims.push({ k: 'sphere', p: P(i), r: (a.Z === 1 ? 0.12 : 0.2) * (k * 1.4), c: EL_COLOUR[sym] ?? '#c9b4ff' }); } });
  const drawn = keep.filter(Boolean).length;
  return {
    prims,
    readout: [['Atoms drawn', `${drawn} of ${m.atoms.length}`], ['Formula', m.formula], ['Bonds drawn', String(prims.filter((p) => p.k === 'rod').length)], ['Largest atom–atom distance', `${sig(ext, 3)} Å`], ['Molecular weight', `${sig(m.molecularWeight, 6)} g/mol`]],
    description: `${m.name}, ${m.formula}: ${drawn} atoms drawn${heavyOnly ? ' (hydrogens hidden)' : ''} as balls and sticks from the PubChem3D conformer.`,
  };
}
const molSpec = (group: BioGroup, label: string, life: string): RouteSpec => {
  const g = GROUPS.find((x) => x.id === group)!;
  return {
    slug: `molecules-${group}`, route: 'molecules', tab: group, title: `${label} in 3D`,
    action: 'Pick a molecule and hide or show hydrogens; atoms, bonds and counts update',
    controls: [
      { kind: 'select', key: 'sel', label: 'Molecule', options: g.ids.map((id) => [id, molecule(id).name]), def: g.ids[0] },
      { kind: 'select', key: 'hyd', label: 'Hydrogens', options: [['1', 'shown'], ['0', 'hidden']], def: '1' },
    ],
    build: (v) => moleculeBuild(s(v, 'sel'), s(v, 'hyd') === '0'),
    honesty: 'Geometry: PubChem3D computed conformers (derived, not experimental). Colours: H white, C green, N blue, O red, S yellow, P orange.',
    sources: ['pubchem'], life,
  };
};
export const moleculesAmino = molSpec('amino', 'Amino acids', 'biologic-molecules-amino');
export const moleculesNucleic = molSpec('nucleic', 'Nucleic-acid parts', 'biologic-molecules-nucleic');
export const moleculesCarbs = molSpec('carbs', 'Sugars', 'biologic-molecules-carbs');
export const moleculesLipids = molSpec('lipids', 'Lipids', 'biologic-molecules-lipids');

// ---------- genetic code cube (#/biologic/molecules?tab=code) ----------
export const BASES = ['T', 'C', 'A', 'G'] as const;
export function codonCube(gc: '1' | '2', aa: string) {
  const code = gc === '2' ? VERT_MITO_CODE : STANDARD_CODE, other = gc === '2' ? STANDARD_CODE : VERT_MITO_CODE;
  const t = codonTable(code), o = codonTable(other);
  const cells = [...t.values()].map((c) => ({ ...c, i: BASES.indexOf(c.codon[0] as never), j: BASES.indexOf(c.codon[1] as never), l: BASES.indexOf(c.codon[2] as never), differs: o.get(c.codon)?.aa !== c.aa }));
  return { cells, hits: cells.filter((c) => c.aa === aa), differ: cells.filter((c) => c.differs) };
}
const AA_OPTS: [string, string][] = [...AMINO_ACIDS.map((a) => [a.one, `${a.name} (${a.one})`] as [string, string]), ['*', 'Stop codons (*)']];
export const moleculesCode: RouteSpec = {
  slug: 'molecules-code', route: 'molecules', tab: 'code', title: 'The genetic code as a 4 × 4 × 4 cube',
  action: 'Pick an amino acid or the stop signal and the code; its codons light up in the cube and are counted',
  controls: [
    { kind: 'select', key: 'aa', label: 'Amino acid', options: AA_OPTS, def: 'L' },
    { kind: 'select', key: 'gc', label: 'Code', options: [['1', 'Standard (table 1)'], ['2', 'Vertebrate mitochondrial (table 2)']], def: '1' },
  ],
  build: (v) => {
    const gc = s(v, 'gc') === '2' ? '2' : '1', aa = s(v, 'aa');
    const { cells, hits, differ } = codonCube(gc, aa);
    const prims: Prim[] = cells.map((c) => {
      const hit = c.aa === aa;
      return { k: 'box', p: [(c.i - 1.5) * 1.1, (1.5 - c.j) * 1.1, (c.l - 1.5) * 1.1] as V3, s: (hit ? [0.8, 0.8, 0.8] : [0.35, 0.35, 0.35]) as V3, c: hit ? '#5cf2a6' : c.stop ? '#ff5a6e' : c.differs ? '#f5c76b' : '#5b6b8c', o: hit ? 0.95 : 0.5 };
    });
    BASES.forEach((b, i) => {
      prims.push({ k: 'text', p: [(i - 1.5) * 1.1, 2.6, -1.65], text: `1st ${b === 'T' ? 'T/U' : b}`, c: '#9aa6c8', h: 0.16 });
      prims.push({ k: 'text', p: [-2.6, (1.5 - i) * 1.1, -1.65], text: `2nd ${b === 'T' ? 'T/U' : b}`, c: '#9aa6c8', h: 0.16 });
    });
    const label = AA_OPTS.find(([x]) => x === aa)?.[1] ?? aa;
    return {
      prims,
      readout: [['Codons', String(hits.length)], ['Which', hits.map((c) => toRna(c.codon)).join(' ') || 'none'], ['Codons that differ between the two codes', String(differ.length)], ['Code', gc === '2' ? 'vertebrate mitochondrial' : 'standard']],
      description: `${label}: ${hits.length} codons in the ${gc === '2' ? 'vertebrate mitochondrial' : 'standard'} code, lit in a cube whose axes are the first, second and third base (T/U, C, A, G). Amber cubes read differently in the other code; red cubes are stops.`,
    };
  },
  honesty: 'The cube is an arrangement of NCBI’s codon table (transl_table 1 and 2), not a structure inside a cell.',
  sources: ['ncbi-genetic-codes'], life: 'biologic-molecules-code', camera: [5, 4, 6],
};

// ---------- proteins (#/biologic/proteins) ----------
const ENTRIES = (pdbIndex as unknown as { entries: { id: string; title: string }[] }).entries;
const SS_COLOUR: Record<SS, string> = { H: '#ff7ab6', E: '#f5c76b', C: '#9aa6c8' };
export function proteinBuild(st: PdbStructure | null, only: string): Built {
  if (!st) return { prims: [], readout: [['Structure', 'loading…']], description: 'Loading the structure.' };
  const rs = residues(st);
  const xyz = st.cols.xyz;
  const cx = rs.reduce((t, r) => t + xyz[3 * r.trace], 0) / rs.length, cy = rs.reduce((t, r) => t + xyz[3 * r.trace + 1], 0) / rs.length, cz = rs.reduce((t, r) => t + xyz[3 * r.trace + 2], 0) / rs.length;
  let rmax = 1;
  for (const r of rs) rmax = Math.max(rmax, Math.hypot(xyz[3 * r.trace] - cx, xyz[3 * r.trace + 1] - cy, xyz[3 * r.trace + 2] - cz));
  const k = 2.6 / rmax, P = (i: number): V3 => [(xyz[3 * i] - cx) * k, (xyz[3 * i + 1] - cy) * k, (xyz[3 * i + 2] - cz) * k];
  const prims: Prim[] = [];
  for (let i = 1; i < rs.length; i++) {
    const a = rs[i - 1], b = rs[i];
    if (a.chain !== b.chain) continue;
    const lit = only === 'all' || b.ss === only;
    prims.push({ k: 'rod', a: P(a.trace), b: P(b.trace), r: lit ? 0.045 : 0.015, c: lit ? SS_COLOUR[b.ss] : '#3a4560', o: lit ? 1 : 0.5 });
  }
  const frac = ssFractions(rs);
  const sel = only === 'all' ? rs : rs.filter((r) => r.ss === only);
  const selXyz = sel.flatMap((r) => [xyz[3 * r.trace], xyz[3 * r.trace + 1], xyz[3 * r.trace + 2]]);
  const name = only === 'H' ? 'helix' : only === 'E' ? 'strand' : only === 'C' ? 'other' : 'all';
  return {
    prims,
    readout: [['Residues highlighted', `${sel.length} of ${rs.length}`], ['Share', `${sig((sel.length / rs.length) * 100, 3)} %`], ['Helix · strand · other', `${Math.round(frac.H * 100)} · ${Math.round(frac.E * 100)} · ${Math.round(frac.C * 100)} %`], ['Radius of gyration of highlighted trace', sel.length > 1 ? `${sig(radiusOfGyration(selXyz), 3)} Å` : '—']],
    description: `${st.id}: backbone trace of ${rs.length} residues; ${name === 'all' ? 'all residues' : `the ${sel.length} residues the file assigns as ${name}`} highlighted.`,
  };
}
export const proteins: RouteSpec = {
  slug: 'proteins', route: 'proteins', tab: null, title: 'Protein backbones, highlighted by structure',
  action: 'Pick a structure and highlight helix, strand or other residues; the trace and the counts update',
  controls: [
    { kind: 'select', key: 'id', label: 'Structure', options: ENTRIES.map((e) => [e.id, `${e.id} · ${e.title.slice(0, 40).toLowerCase()}`]), def: '4HHB' },
    { kind: 'select', key: 'ssf', label: 'Highlight', options: [['all', 'all residues'], ['H', 'helix'], ['E', 'strand'], ['C', 'other']], def: 'all' },
  ],
  build: (v, data) => proteinBuild((data as PdbStructure | undefined) ?? null, s(v, 'ssf')),
  honesty: 'Coordinates from the bundled PDB files (CC0); helix and strand ranges are the files’ own records, nothing recomputed.',
  sources: ['wwpdb'], life: 'biologic-proteins', load: (v) => s(v, 'id'),
};

// ---------- cells ----------
export const cellsCompare: RouteSpec = {
  slug: 'cells-compare', route: 'cells', tab: 'compare', title: 'Eukaryote and prokaryote, to scale in 3D',
  action: 'Change either diameter (within Inside the Cell’s ranges); the spheres and the volume ratio update',
  controls: [
    { kind: 'range', key: 'de', label: 'Animal cell diameter', min: 10, max: 30, step: 1, def: 30, unit: 'µm' },
    { kind: 'range', key: 'dp', label: 'Prokaryote diameter', min: 1, max: 10, step: 0.01, def: Math.round(Math.sqrt(10) * 100) / 100, unit: 'µm' },
  ],
  build: (v) => {
    const de = n(v, 'de'), dp = n(v, 'dp'), k = 2.4 / 15;
    const prims: Prim[] = [
      { k: 'sphere', p: [-0.5, 0, 0], r: (de / 2) * k, c: '#c9b4ff', o: 0.15 },
      { k: 'sphere', p: [-0.5, 0, 0], r: 2.5 * k, c: '#b18cff', o: 0.6 },
      ...([[0.55, 0.35, 0.3], [-0.45, -0.5, 0.4], [0.2, -0.6, -0.5]] as V3[]).map((q) => ({ k: 'sphere' as const, p: [-0.5 + q[0] * (de / 2) * k, q[1] * (de / 2) * k, q[2] * (de / 2) * k] as V3, r: 0.75 * k / 1.6, s: [1.6, 0.6, 0.6] as V3, c: '#ff7a90' })),
      { k: 'sphere', p: [(de / 2) * k + (dp / 2) * k + 0.1 - 0.5, 0, 0], r: (dp / 2) * k, c: '#5cf2a6', o: 0.5 },
      { k: 'text', p: [-0.5, (de / 2) * k + 0.25, 0], text: `animal cell ${de} µm`, c: '#c9b4ff' },
      { k: 'text', p: [(de / 2) * k + (dp / 2) * k - 0.4, (dp / 2) * k + 0.25, 0], text: `prokaryote ${sig(dp, 3)} µm`, c: '#5cf2a6' },
    ];
    return {
      prims,
      readout: [['Volume ratio', `${sig(volumeRatio(de, dp), 3)} ×`], ['Diameter ratio', `${sig(de / dp, 3)} ×`], ['Nucleus', '5 µm'], ['Mitochondria drawn', '3 (1.5 µm, schematic count)']],
      description: `An animal cell ${de} µm across with its 5 µm nucleus, beside a prokaryote ${sig(dp, 3)} µm across: ${sig(volumeRatio(de, dp), 3)} times less volume.`,
    };
  },
  honesty: 'Diameters, nucleus and mitochondrion sizes to scale (Inside the Cell); positions, shapes and the number of mitochondria are schematic.',
  sources: ['nigms-inside-the-cell'], life: 'biologic-cells-compare',
};
export const cellsScaling: RouteSpec = {
  slug: 'cells-scaling', route: 'cells', tab: 'scaling', title: 'Size and surface in 3D',
  action: 'Change the diameter; the sphere keeps its drawn size while the scale bar and S/V change',
  controls: [{ kind: 'range', key: 'd', label: 'Diameter', min: 0.5, max: 200, step: 0.01, def: 10, unit: 'µm', log: true }],
  build: (v) => {
    const d = n(v, 'd'), k = 4 / d; // the sphere is always 4 units across
    const bar = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].filter((x) => x <= d * 0.6).pop() ?? 0.1;
    const prims: Prim[] = [
      { k: 'sphere', p: [0, 0, 0], r: 2, c: '#c9b4ff', o: 0.35 },
      { k: 'rod', a: [-2, -2.5, 0], b: [-2 + bar * k, -2.5, 0], r: 0.04, c: '#f5c76b' },
      { k: 'text', p: [-2 + (bar * k) / 2, -2.85, 0], text: `${bar} µm`, c: '#f5c76b' },
    ];
    return {
      prims,
      readout: [['Surface ÷ volume', `${sig(surfaceToVolume(d), 3)} per µm`], ['Surface', `${sig(sphereArea(d), 3)} µm²`], ['Volume', `${sig(sphereVolume(d), 3)} µm³`], ['Diameter', `${sig(d, 3)} µm`]],
      description: `A sphere ${sig(d, 3)} µm across (drawn at a fixed size; the scale bar is ${bar} µm): surface ${sig(sphereArea(d), 3)} µm², volume ${sig(sphereVolume(d), 3)} µm³, ratio ${sig(surfaceToVolume(d), 3)} per µm.`,
    };
  },
  honesty: 'Geometry of a sphere (derived). Real cells are not spheres.',
  sources: [], life: 'biologic-cells-scaling',
};

// ---------- membranes ----------
interface MState { id: string; label: string; P: Ions }
interface Sol { id: string; K: number; Na: number; Cl: number }
const HK = (membranes as unknown as { hodgkinKatz: { internal: Ions; seaWaterSolution: Ions; artificialSeaWater: Ions; solutions: Sol[]; states: MState[] } }).hodgkinKatz;
export const MEM_OUTSIDES: { id: string; label: string; ions: Ions }[] = [
  { id: 'sea', label: 'sea water', ions: HK.seaWaterSolution },
  { id: 'artificial', label: 'artificial sea water', ions: HK.artificialSeaWater },
  ...HK.solutions.map((x) => ({ id: x.id, label: `solution ${x.id}`, ions: { K: x.K, Na: x.Na, Cl: x.Cl } })),
];
export function membraneState(v: Vals) {
  const st = HK.states.find((x) => x.id === s(v, 'state')) ?? HK.states[0];
  const P: Ions = { K: v.pk !== undefined ? clamp(n(v, 'pk'), 0.05, 5) : st.P.K, Na: v.pna !== undefined ? clamp(n(v, 'pna'), 0, 50) : st.P.Na, Cl: v.pcl !== undefined ? clamp(n(v, 'pcl'), 0, 5) : st.P.Cl };
  const out = MEM_OUTSIDES.find((o) => o.id === s(v, 'out')) ?? MEM_OUTSIDES[0], T = celsiusToKelvin(n(v, 't'));
  const ins = { K: HK.internal.K, Na: HK.internal.Na, Cl: HK.internal.Cl };
  return { st, P, out, ins, T, vm: -hodgkinKatzE(P, ins, out.ions, T) * 1000 };
}
export const membranesPotential: RouteSpec = {
  slug: 'membranes-potential', route: 'membranes', tab: 'potential', title: 'Ion gradients across a membrane, in 3D',
  action: 'Change the permeability state, outside solution or temperature; the ion columns and V_m update',
  controls: [
    { kind: 'select', key: 'state', label: 'Permeabilities', options: HK.states.map((x) => [x.id, x.label]), def: HK.states[0].id },
    { kind: 'select', key: 'out', label: 'Outside', options: MEM_OUTSIDES.map((o) => [o.id, o.label]), def: 'sea' },
    { kind: 'range', key: 't', label: 'Temperature', min: 0, max: 30, step: 0.5, def: 18, unit: '°C' },
  ],
  extra: ['pk', 'pna', 'pcl'],
  build: (v) => {
    const { P, out, ins, T, vm } = membraneState(v);
    const ions: (keyof Ions)[] = ['K', 'Na', 'Cl'], col = { K: '#7df9ff', Na: '#ff7a90', Cl: '#f5c76b' }, z = { K: 1, Na: 1, Cl: -1 };
    const h = (c: number) => (c / 600) * 2.4;
    const prims: Prim[] = [{ k: 'box', p: [0, 0, 0], s: [5, 0.12, 2], c: '#c9b4ff', o: 0.5 }];
    ions.forEach((ion, i) => {
      const x = (i - 1) * 1.4;
      prims.push({ k: 'rod', a: [x, 0.08, 0], b: [x, 0.08 + h(out.ions[ion]), 0], r: 0.08 + 0.12 * Math.min(1, P[ion] / 5), c: col[ion], o: 0.8 });
      prims.push({ k: 'rod', a: [x, -0.08, 0], b: [x, -0.08 - h(ins[ion]), 0], r: 0.08 + 0.12 * Math.min(1, P[ion] / 5), c: col[ion], o: 0.45 });
      prims.push({ k: 'text', p: [x, 0.3 + h(out.ions[ion]), 0], text: `${ion} out ${out.ions[ion]}`, c: col[ion], h: 0.16 });
      prims.push({ k: 'text', p: [x, -0.3 - h(ins[ion]), 0], text: `${ion} in ${ins[ion]}`, c: col[ion], h: 0.16 });
    });
    prims.push({ k: 'box', p: [2.3, (vm / 100) * 1.2 / 2, 0.8], s: [0.25, Math.max(0.02, Math.abs(vm / 100) * 1.2), 0.25], c: '#5cf2a6' });
    prims.push({ k: 'text', p: [2.3, (vm / 100) * 1.2 + (vm >= 0 ? 0.25 : -0.25), 0.8], text: `V_m ${vm.toFixed(1)} mV`, c: '#5cf2a6' });
    const nn = (ion: keyof Ions) => nernst(z[ion], ins[ion], out.ions[ion], T) * 1000;
    return {
      prims,
      readout: [['V_m (inside − outside)', `${vm.toFixed(1)} mV`], ['V_K · V_Na · V_Cl', `${nn('K').toFixed(1)} · ${nn('Na').toFixed(1)} · ${nn('Cl').toFixed(1)} mV`], ['P_K : P_Na : P_Cl', `${P.K} : ${P.Na} : ${P.Cl}`], ['Temperature', `${sig(T - 273.15, 3)} °C`]],
      description: `Squid axon membrane: columns show K, Na and Cl concentrations outside (above) and inside (below), rod thickness the permeability. V_m = ${vm.toFixed(1)} mV.`,
    };
  },
  honesty: 'Concentrations and permeabilities as in Hodgkin & Katz (1949), equation (4); column heights to scale (mM), the membrane and layout schematic.',
  sources: ['hodgkin-katz-1949'], life: 'biologic-membranes-potential',
};
export const membranesBilayer: RouteSpec = {
  slug: 'membranes-bilayer', route: 'membranes', tab: 'bilayer', title: 'A lipid bilayer, schematic 3D',
  action: 'Show both leaflets or isolate one, and change the patch size; the lipids drawn are counted',
  controls: [
    { kind: 'select', key: 'leaf', label: 'Leaflets', options: [['both', 'both'], ['outer', 'outer only'], ['inner', 'inner only']], def: 'both' },
    { kind: 'range', key: 'np', label: 'Lipids per row', min: 3, max: 10, step: 1, def: 6 },
  ],
  build: (v) => {
    const leaf = s(v, 'leaf'), N = Math.round(n(v, 'np')), pts = gridXZ(N * N, N, 4.2 / N);
    const prims: Prim[] = [];
    const lay = (up: number) => pts.forEach((q) => {
      const head: V3 = [q[0], up * 1.1, q[2]];
      prims.push({ k: 'sphere', p: head, r: 1.5 / N, c: up > 0 ? '#7df9ff' : '#5cf2a6' });
      for (const dx of [-0.25, 0.25]) prims.push({ k: 'rod', a: [q[0] + (dx * 1.5) / N, up * (1.1 - 1.5 / N), q[2]], b: [q[0] + (dx * 1.5) / N, up * 0.08, q[2]], r: 0.25 / N, c: '#f5c76b' });
    });
    if (leaf !== 'inner') lay(1);
    if (leaf !== 'outer') lay(-1);
    const count = (leaf === 'both' ? 2 : 1) * N * N;
    return {
      prims,
      readout: [['Lipids drawn', String(count)], ['Leaflets', leaf === 'both' ? '2' : '1'], ['Tails per lipid', '2']],
      description: `${count} lipids in ${leaf === 'both' ? 'two leaflets, heads facing the water and tails facing each other' : `the ${leaf} leaflet only`}.`,
    };
  },
  honesty: 'Schematic, not to scale: the arrangement follows the quoted NIGMS description (heads out, tails in); no lipid dimensions are used.',
  sources: ['nigms-inside-the-cell'], life: 'biologic-membranes-bilayer',
};

// ---------- transport ----------
interface Dif { id: string; name: string; e5: number }
const T6 = transport as unknown as { diffusion: Dif[]; michaelisMenten: { fig4aLogK: number } };
export const diffusionD = (id: string) => (T6.diffusion.find((d) => d.id === id) ?? T6.diffusion[0]).e5 * 1e-9; // cm²/s × 1e-5 → m²/s
export function walkers3D(D: number, t: number, count = 200): V3[] {
  const xs = randomWalk(count, D, t / 20, 20, 7), ys = randomWalk(count, D, t / 20, 20, 11), zs = randomWalk(count, D, t / 20, 20, 13);
  return Array.from({ length: count }, (_, i) => [xs[i], ys[i], zs[i]]);
}
export const transportDiffusion: RouteSpec = {
  slug: 'transport-diffusion', route: 'transport', tab: 'diffusion', title: 'Diffusion in 3D inside a 30 µm cell',
  action: 'Pick a molecule and a time; 200 random walkers spread and the rms distance and escape count update',
  controls: [
    { kind: 'select', key: 'mol', label: 'Molecule', options: T6.diffusion.map((d) => [d.id, d.name]), def: T6.diffusion[0].id },
    { kind: 'range', key: 'tt', label: 'Time', min: 1e-4, max: 10, step: 0.01, def: 0.1, unit: 's', log: true },
  ],
  build: (v) => {
    const D = diffusionD(s(v, 'mol')), t = n(v, 'tt'), w = walkers3D(D, t), k = 2.5 / 15e-6;
    const out = w.filter((p) => Math.hypot(...p) > 15e-6).length;
    const prims: Prim[] = [{ k: 'sphere', p: [0, 0, 0], r: 2.5, c: '#c9b4ff', o: 0.06 }];
    w.forEach((p) => { const r = Math.hypot(...p), f = r * k > 3.2 ? 3.2 / (r * k) : 1; prims.push({ k: 'sphere', p: [p[0] * k * f, p[1] * k * f, p[2] * k * f], r: 0.05, c: r > 15e-6 ? '#f5c76b' : '#7df9ff' }); });
    const rms = rmsDisplacement3D(D, t);
    return {
      prims,
      readout: [['rms distance (3D)', formatLen(rms)], ['Walkers past 15 µm', `${out} of 200`], ['Time to cross 30 µm (x²/2D)', `${sig(diffusionTime(D, 30e-6), 3)} s`], ['D', `${sig(D * 1e4, 3)} cm²/s`]],
      description: `200 molecules released at the centre of a 30 µm cell, after ${sig(t, 3)} s: rms distance ${formatLen(rms)}; ${out} are beyond 15 µm (drawn amber at the edge).`,
    };
  },
  honesty: 'Random walk with Gaussian steps of variance 2DΔt on each axis (the 2D page’s walker, run three times); D from the International Critical Tables at 15 °C; walkers beyond the view are pinned to its edge. Free diffusion: a real cytoplasm is crowded.',
  sources: ['ict-1929', 'einstein-brownian-1926'], life: 'biologic-transport-diffusion',
};
export const osmoticHeight = (c: number, tC: number) => osmoticPressure(c, celsiusToKelvin(tC)) / (1000 * 9.80665);
export const transportOsmosis: RouteSpec = {
  slug: 'transport-osmosis', route: 'transport', tab: 'osmosis', title: 'Osmotic pressure as a column of water',
  action: 'Change the concentration or temperature; the water column held up and π update',
  controls: [
    { kind: 'range', key: 'c', label: 'Solute particles', min: 1, max: 1500, step: 1, def: 300, unit: 'mmol/L' },
    { kind: 'range', key: 'tc', label: 'Temperature', min: 0, max: 40, step: 0.5, def: 25, unit: '°C' },
  ],
  build: (v) => {
    const c = n(v, 'c'), tC = n(v, 'tc'), h = osmoticHeight(c, tC), hMax = osmoticHeight(1500, 40), H = (h / hMax) * 4;
    const prims: Prim[] = [
      { k: 'box', p: [-0.8, -1.8 + 0.25, 0], s: [1, 0.5, 1], c: '#7df9ff', o: 0.35 },
      { k: 'box', p: [0.8, -1.8 + (0.5 + H) / 2, 0], s: [1, 0.5 + H, 1], c: '#5b8cff', o: 0.45 },
      { k: 'box', p: [0, -1.3, 0], s: [0.04, 1.1, 1.05], c: '#f5c76b', o: 0.8 },
      ...gridXZ(Math.max(1, Math.round(c / 50)), 5, 0.17, -1.6).map((q) => ({ k: 'sphere' as const, p: [0.8 + q[0], q[1], q[2]] as V3, r: 0.05, c: '#ff7a90' })),
      { k: 'text', p: [0.8, -1.8 + 0.5 + H + 0.25, 0], text: `${sig(h, 3)} m of water`, c: '#5b8cff' },
    ];
    return {
      prims,
      readout: [['π', `${sig(osmoticPressure(c, celsiusToKelvin(tC)) / 1000, 4)} kPa`], ['Water column held up', `${sig(h, 3)} m`], ['π', `${sig(osmoticPressure(c, celsiusToKelvin(tC)) / 101325, 4)} atm`]],
      description: `Pure water (left) and a solution of ${c} mmol/L (right) across a membrane permeable only to water, at ${tC} °C: ideal π holds up ${sig(h, 3)} m of water.`,
    };
  },
  honesty: 'van ’t Hoff’s ideal π = cRT (dilute solutions only); column heights to scale with each other (the tallest is 1500 mmol/L at 40 °C); one dot per 50 mmol/L, schematic.',
  sources: ['van-t-hoff-1887'], life: 'biologic-transport-osmosis',
};
export const boundCount = (S: number, k: number, total = 100) => Math.round(michaelisMenten(S, k) * total);
export const transportEnzymes: RouteSpec = {
  slug: 'transport-enzymes', route: 'transport', tab: 'enzymes', title: 'Enzymes bound to substrate, in 3D',
  action: 'Change [S] or k; the share of 100 enzymes carrying a substrate and the rate update',
  controls: [
    { kind: 'range', key: 'ls', label: 'log₁₀ [S]', min: -6, max: 1, step: 0.01, def: -1.5 },
    { kind: 'range', key: 'lk', label: 'log₁₀ k', min: -6, max: 0, step: 0.01, def: T6.michaelisMenten.fig4aLogK },
  ],
  build: (v) => {
    const S = 10 ** n(v, 'ls'), k = 10 ** n(v, 'lk'), bound = boundCount(S, k), pts = gridXZ(100, 10, 0.45);
    const prims: Prim[] = [];
    pts.forEach((q, i) => {
      prims.push({ k: 'sphere', p: q, r: 0.17, c: '#c9b4ff' });
      if (i < bound) prims.push({ k: 'sphere', p: [q[0], 0.22, q[2]], r: 0.09, c: '#5cf2a6' });
    });
    return {
      prims,
      readout: [['V = [S]/([S] + k)', sig(michaelisMenten(S, k), 3)], ['Enzymes bound (of 100)', String(bound)], ['[S]', `${sig(S, 3)} mol/L`], ['k', `${sig(k, 3)} mol/L`]],
      description: `${bound} of 100 enzymes carry a substrate at [S] = ${sig(S, 3)} mol/L with k = ${sig(k, 3)} mol/L; the rate is that share of its maximum.`,
    };
  },
  honesty: 'Michaelis & Menten (1913), V = [S]/([S] + k): the bound share, rounded to whole enzymes. The grid of enzymes is schematic.',
  sources: ['michaelis-menten-1913'], life: 'biologic-transport-enzymes',
};

// ---------- plants ----------
interface Chl { id: string; name: string; peaks: { nm: number; epsilon: number }[] }
const CHL = (plants as unknown as { chlorophyll: Chl[] }).chlorophyll;
export const photonEV = (nm: number) => (CONSTANTS.h.value * CONSTANTS.c.value) / (nm * 1e-9) / CONSTANTS.e.value;
/** an approximate display colour for a visible wavelength (display only) */
export function nmColour(nm: number): string {
  const stops: [number, [number, number, number]][] = [[380, [120, 0, 200]], [440, [40, 60, 255]], [490, [0, 200, 255]], [510, [0, 230, 80]], [580, [255, 230, 0]], [645, [255, 40, 0]], [750, [140, 0, 0]]];
  let i = 0; while (i < stops.length - 2 && nm > stops[i + 1][0]) i++;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1], t = clamp((nm - a) / (b - a), 0, 1);
  return `rgb(${ca.map((x, j) => Math.round(x + (cb[j] - x) * t)).join(',')})`;
}
const xNm = (nm: number) => ((nm - 565) / 185) * 3;
export const plantsPhotosynthesis: RouteSpec = {
  slug: 'plants-photosynthesis', route: 'plants', tab: 'photosynthesis', title: 'Sunlight and chlorophyll peaks in 3D',
  action: 'Move a wavelength across the spectrum; the photon energy and the nearest chlorophyll maximum update',
  controls: [{ kind: 'range', key: 'nm', label: 'Wavelength', min: 380, max: 750, step: 1, def: 660, unit: 'nm' }],
  build: (v) => {
    const nm = n(v, 'nm');
    const prims: Prim[] = [];
    for (let w = 380; w < 750; w += 10) prims.push({ k: 'box', p: [xNm(w + 5), -1.5, 0], s: [3 / 18.5 * 1, 0.12, 0.8], c: nmColour(w + 5) });
    const sun = Array.from({ length: 38 }, (_, i) => 380 + i * 10).map((w) => [xNm(w), -1.4 + 2.5 * (planckLambda(w * 1e-9, 5772) / planckLambda(peakWavelength(5772), 5772)), -0.4] as V3);
    prims.push({ k: 'line', pts: sun, c: '#ffe08a' });
    const peaks = CHL.flatMap((c) => c.peaks.map((p) => ({ c, p })));
    peaks.forEach(({ c, p }, i) => prims.push({ k: 'rod', a: [xNm(p.nm), -1.44, 0.2 + 0.1 * i], b: [xNm(p.nm), -1.44 + 2.2 * (p.epsilon / 111700), 0.2 + 0.1 * i], r: 0.04, c: c.id === 'chl-a' ? '#5cf2a6' : '#f5c76b' }));
    prims.push({ k: 'rod', a: [xNm(nm), -1.6, 0.6], b: [xNm(nm), 1.4, 0.6], r: 0.025, c: '#ffffff' });
    prims.push({ k: 'text', p: [xNm(nm), 1.65, 0.6], text: `${nm} nm`, c: '#ffffff' });
    const near = peaks.reduce((a, b) => (Math.abs(b.p.nm - nm) < Math.abs(a.p.nm - nm) ? b : a));
    return {
      prims,
      readout: [['Photon energy hc/λ', `${sig(photonEV(nm), 3)} eV`], ['Nearest chlorophyll maximum', `${near.c.name}, ${sig(near.p.nm, 4)} nm (${sig(Math.abs(near.p.nm - nm), 3)} nm away)`], ['Sunlight model at λ (÷ its peak)', sig(planckLambda(nm * 1e-9, 5772) / planckLambda(peakWavelength(5772), 5772), 3)]],
      description: `At ${nm} nm a photon carries ${sig(photonEV(nm), 3)} eV. Pins: chlorophyll a (green) and b (amber) absorption maxima, height ∝ the extinction coefficient; the yellow curve is sunlight modelled as a 5772 K black body.`,
    };
  },
  honesty: 'Absorption maxima only (OMLC/PhotochemCAD); sunlight is a 5772 K black-body model, normalised. Band colours are approximate display colours.',
  sources: ['omlc-photochemcad', 'planck-1914'], life: 'biologic-plants-photosynthesis', camera: [0, 1, 6],
};
export const MICROBES: [string, string][] = [['feline-distemper', 'A small virus'], ['mimivirus', 'A giant virus'], ['prokaryote', 'Bacteria (prokaryotes)'], ['red-blood-cell', 'A human red blood cell'], ['plant-cell', 'Plant cells']];
export const plantsMicrobes: RouteSpec = {
  slug: 'plants-microbes', route: 'plants', tab: 'microbes', title: 'Microorganisms beside their neighbours, to scale',
  action: 'Pick a microbe; it is drawn with the next smaller and larger one at true relative size',
  controls: [{ kind: 'select', key: 'sel', label: 'Microbe', options: MICROBES, def: 'prokaryote' }],
  build: (v) => {
    const i = Math.max(0, MICROBES.findIndex(([id]) => id === s(v, 'sel')));
    const group = [i - 1, i, i + 1].filter((j) => j >= 0 && j < MICROBES.length);
    const sizes = group.map((j) => sizeOf(MICROBES[j][0])), big = Math.max(...sizes);
    let x = -2.6;
    const prims: Prim[] = [];
    group.forEach((j, g) => {
      const r = Math.max(0.004, (sizes[g] / big) * 1.6);
      x += r; prims.push({ k: 'sphere', p: [x, 0, 0], r, c: j === i ? '#5cf2a6' : '#c9b4ff', o: 0.7 });
      prims.push({ k: 'text', p: [x, -Math.max(r, 0.1) - 0.3 - (g % 2) * 0.3, 0], text: MICROBES[j][1], c: j === i ? '#5cf2a6' : '#c9b4ff', h: 0.17 });
      x += r + 0.3;
    });
    const me = sizeOf(MICROBES[i][0]);
    const rows: [string, string][] = [['Size', formatLen(me)]];
    if (i > 0) rows.push(['× the next smaller', sig(me / sizeOf(MICROBES[i - 1][0]), 3)]);
    if (i < MICROBES.length - 1) rows.push(['Next larger is ×', sig(sizeOf(MICROBES[i + 1][0]) / me, 3)]);
    return { prims, readout: rows, description: `${MICROBES[i][1]} (${formatLen(me)}) drawn with its neighbours on the size list at one scale.` };
  },
  honesty: 'Sizes to scale (first quoted report, geometric mean of a range); all drawn as spheres, which they are not.',
  sources: ['nigms-glossary'], life: 'biologic-plants-microbes',
};
