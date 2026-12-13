/**
 * Librarian — science synonyms (pure data + lookup). Phrases are written in normalised form
 * (see normalize.ts: lower case, US spelling, no punctuation).
 *
 * EQUIVALENT groups hold names for the same thing (any member expands to the others).
 * NARROWER maps a broad or everyday phrase to the specific topics it usually means (one direction only).
 * Expansions only widen the search terms; results still come from the corpus alone.
 */
import { normalizeText } from './normalize';

export const EQUIVALENT: string[][] = [
  ['tropical cyclone', 'hurricane', 'typhoon'],
  ['tornado', 'twister'],
  ['coriolis effect', 'coriolis force'],
  ['cellular respiration', 'cell respiration'],
  ['dna', 'deoxyribonucleic acid'],
  ['rna', 'ribonucleic acid'],
  ['atp', 'adenosine triphosphate'],
  ['voltage', 'potential difference'],
  ['gravity', 'gravitation'],
  ['kinetic theory', 'kinetic molecular theory'],
  ['radioactive decay', 'radioactivity', 'nuclear decay'],
  ['natural selection', 'survival of the fittest'],
  ['speed of light', 'light speed'],
  ['electromagnetic radiation', 'electromagnetic wave'],
  ['weather front', 'front'],
  ['jet stream', 'jetstream'],
  ['earthquake', 'quake'],
  ['thermodynamics', 'thermodynamic'],
  ['big bang', 'big bang theory'],
  ['black hole', 'blackhole'],
  ['cell membrane', 'plasma membrane'],
];

export const NARROWER: Record<string, string[]> = {
  'cell division': ['mitosis', 'meiosis', 'cytokinesis'],
  'continental drift': ['plate tectonics'],
  'tectonic plates': ['plate tectonics'],
  'magnetism': ['magnetic field'],
  'electric current': ['current'],
  'storm': ['tropical cyclone', 'thunderstorm'],
  'heredity': ['genetics', 'inheritance'],
  'how plants make food': ['photosynthesis'],
  'electric circuit': ['ohm law', 'circuit'],
  'electricity': ['electric current', 'circuit', 'voltage'],
  'heat': ['thermodynamics', 'heat transfer'],
  'evolution': ['natural selection'],
  'solenoid': ['magnetic field', 'coil'],
  'wire': ['current'],
  'rock': ['rock cycle'],
  'wind': ['pressure gradient', 'coriolis effect'],
  'weather': ['meteorology'],
  'climate change': ['greenhouse effect', 'global warming'],
  'global warming': ['greenhouse effect', 'climate change'],
  'food chain': ['food web', 'ecology'],
};

export interface Expansion { from: string; to: string; kind: 'equivalent' | 'narrower' }

const norm = (s: string) => normalizeText(s);
const EQ = EQUIVALENT.map((g) => g.map(norm));
const NAR = Object.entries(NARROWER).map(([k, v]) => [norm(k), v.map(norm)] as const);

/** True if `phrase` occurs in `text` on word boundaries (both normalised). */
export function containsPhrase(text: string, phrase: string): boolean {
  return (' ' + text + ' ').includes(' ' + phrase + ' ');
}

/** Synonym expansions triggered by a normalised query string. */
export function expandSynonyms(normalizedQuery: string): Expansion[] {
  const out: Expansion[] = [];
  const seen = new Set<string>();
  const add = (e: Expansion) => {
    const k = e.from + '>' + e.to;
    if (e.to !== e.from && !seen.has(k) && !containsPhrase(normalizedQuery, e.to)) { seen.add(k); out.push(e); }
  };
  for (const g of EQ) for (const p of g) if (containsPhrase(normalizedQuery, p)) for (const q of g) add({ from: p, to: q, kind: 'equivalent' });
  for (const [k, vs] of NAR) if (containsPhrase(normalizedQuery, k)) for (const v of vs) add({ from: k, to: v, kind: 'narrower' });
  return out;
}

/** Every word used in the synonym tables (normalised), so a misspelt synonym can still be corrected. */
export const SYNONYM_WORDS: string[] = [...new Set([...EQ.flat(), ...NAR.flatMap(([k, v]) => [k, ...v])].flatMap((p) => p.split(' ')))];
