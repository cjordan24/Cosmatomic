/** Which drawing a structure gets (Phase 29): an exact `animal:structure` entry, an alias, or the structure's own name; else a generic cell. */
import { CELL_GLYPHS, cell } from './cellGlyphs';
import { TISSUE_GLYPHS, layers } from './tissueGlyphs';
import type { Glyph } from './glyphKit';

const skin = layers([{ f: 0.08, fill: 'rgba(240,210,180,0.30)' }, { f: 0.5, fill: 'rgba(250,225,205,0.12)' }, { f: 0.42, fill: 'rgba(255,236,150,0.14)', dots: 5, r: 0.7 }]);
const amphibianSkin = layers([{ f: 0.12, fill: 'rgba(120,170,110,0.22)', dots: 3, r: 0.5 }, { f: 0.55, fill: 'rgba(240,225,190,0.14)', dots: 6, r: 1.2 }, { f: 0.33, fill: 'rgba(255,255,255,0.08)' }]);
const generic = cell({}, 'blob');
const EXTRA: Record<string, { draw: Glyph; note: string }> = {
  'human:skin': { draw: skin, note: 'Skin: epidermis, dermis, hypodermis with fat cells (proportions schematic); thickness as quoted.' },
  'xenopus:skin': { draw: amphibianSkin, note: 'Amphibian skin: thin epidermis over a dermis with glands (schematic); quoted full thickness 622 µm (back) and 523 µm (belly).' },
  'chicken:ventricle': { draw: TISSUE_GLYPHS['human:myocardium'].draw, note: 'Ventricle wall: compact myocardium of branching fibres between a thin epicardium and endocardium (schematic).' },
  'zebrafish:pancreatic-acinar-cell': { draw: cell({ er: true, mito: 0.07, lyso: 2 }, 'blob'), note: 'Secretory cell: nucleus at the base, rough ER and zymogen granules (granules not drawn; schematic).' },
};
const ALIAS: Record<string, string> = {
  'mouse:neuron': 'neuron', 'mouse:retinal-ganglion-cell': 'neuron', 'octopus:neuron': 'neuron', 'octopus:large-neuron': 'neuron', 'octopus:amacrine-neuron': 'neuron',
  'zebrafish:hepatocyte': 'hepatocyte', 'human:sperm': 'sperm', 'mouse:cardiomyocyte': 'cardiomyocyte', 'zebrafish:cardiomyocyte': 'cardiomyocyte', 'chicken:cardiomyocyte': 'cardiomyocyte',
  'mouse:lens': 'lens', 'chicken:lens': 'lens', 'chicken:retina': 'retina', 'zebrafish:ventricle': 'ventricle', 'mouse:testis': 'testis', 'xenopus:testis': 'testis', 'zebrafish:liver': 'liver',
  'human:osteocyte': 'osteocyte', 'human:sarcomere': 'sarcomere', 'human:microvillus': 'microvillus', 'zebrafish:kidney': 'zebrafish:kidney',
};
const ALL = { ...CELL_GLYPHS, ...TISSUE_GLYPHS, ...EXTRA };
/** `null` when the structure is not drawn as an organism part (nothing to resolve). */
export function glyphFor(s: { animal: string; structure: string; level: string }): { draw: Glyph; note: string } | null {
  const key = `${s.animal}:${s.structure}`;
  return ALL[key] ?? ALL[ALIAS[key] ?? ''] ?? ALL[s.structure] ?? (s.level === 'cell' ? { draw: generic, note: 'Generic cell: nucleus (5 µm quoted for the example cell), mitochondria, rough ER, Golgi, lysosomes (schematic form); only the outer size is quoted.' } : null);
}
