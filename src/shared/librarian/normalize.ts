/**
 * Librarian — text normalisation (pure). Used identically on queries and on corpus text so both
 * sides meet in the same form: lower case, no diacritics, no punctuation, one spelling (British and
 * US variants fold to a single key), light plural stripping.
 */

/** British/US spelling pairs, folded to one key (the US form). Whole words only. */
const SPELLING: Record<string, string> = {
  colour: 'color', colours: 'colors', behaviour: 'behavior', behaviours: 'behaviors', vapour: 'vapor', vapours: 'vapors',
  tumour: 'tumor', tumours: 'tumors', odour: 'odor', neighbour: 'neighbor', favour: 'favor', harbour: 'harbor', humour: 'humor',
  centre: 'center', centres: 'centers', metre: 'meter', metres: 'meters', litre: 'liter', litres: 'liters', fibre: 'fiber', fibres: 'fibers',
  kilometre: 'kilometer', kilometres: 'kilometers', centimetre: 'centimeter', millimetre: 'millimeter', nanometre: 'nanometer', micrometre: 'micrometer',
  theatre: 'theater', spectre: 'specter', sulphur: 'sulfur', sulphate: 'sulfate', sulphide: 'sulfide', sulphuric: 'sulfuric', aluminium: 'aluminum',
  haemoglobin: 'hemoglobin', haemophilia: 'hemophilia', anaemia: 'anemia', leukaemia: 'leukemia', oesophagus: 'esophagus', oestrogen: 'estrogen',
  foetus: 'fetus', faeces: 'feces', haematology: 'hematology', haem: 'heme', oedema: 'edema', paediatric: 'pediatric', caesium: 'cesium',
  analyse: 'analyze', analysed: 'analyzed', analysing: 'analyzing', catalyse: 'catalyze', catalysed: 'catalyzed', hydrolyse: 'hydrolyze',
  electrolyse: 'electrolyze', paralyse: 'paralyze', dialyse: 'dialyze',
  visualise: 'visualize', visualised: 'visualized', visualising: 'visualizing', polarise: 'polarize', polarised: 'polarized', ionise: 'ionize',
  ionised: 'ionized', ionising: 'ionizing', magnetise: 'magnetize', magnetised: 'magnetized', crystallise: 'crystallize', oxidise: 'oxidize',
  oxidised: 'oxidized', oxidising: 'oxidizing', synthesise: 'synthesize', synthesised: 'synthesized', neutralise: 'neutralize', vaporise: 'vaporize',
  organise: 'organize', organised: 'organized', recognise: 'recognize', summarise: 'summarize', characterise: 'characterize',
  modelling: 'modeling', modelled: 'modeled', travelling: 'traveling', labelled: 'labeled', labelling: 'labeling', signalling: 'signaling',
  programme: 'program', programmes: 'programs', grey: 'gray', mould: 'mold', moult: 'molt', plough: 'plow', manoeuvre: 'maneuver',
  defence: 'defense', licence: 'license', artefact: 'artifact', artefacts: 'artifacts', tyre: 'tire', storey: 'story',
};
/** -isation/-isations fold to -ization; safe as a suffix rule (unlike bare -ise: rise, noise, precise). */
const ISATION = /isation(s?)$/;

export function foldDiacritics(s: string): string {
  return s.normalize('NFD').replace(/\p{M}+/gu, '');
}

/** Lower case, fold diacritics and typographic quotes, drop possessive 's, punctuation → space, collapse spaces. */
export function normalizeText(s: string): string {
  let t = foldDiacritics(s.toLowerCase());
  t = t.replace(/[‘’ʼ`´]/g, "'");
  t = t.replace(/'s\b/g, '').replace(/s'(?=\s|$)/g, 's');
  t = t.replace(/[^\p{L}\p{N}]+/gu, ' ');
  return t
    .split(' ')
    .filter(Boolean)
    .map(spellWord)
    .join(' ');
}

/** British → US fold for one normalised word. */
export function spellWord(w: string): string {
  const m = SPELLING[w];
  if (m) return m;
  if (ISATION.test(w)) return w.replace(ISATION, 'ization$1');
  return w;
}

/** Words whose final -s / -ies is not a plural ending. */
const NO_STEM = new Set(['species', 'series', 'physics', 'genetics', 'mathematics', 'thermodynamics', 'kinetics', 'optics', 'electronics', 'acoustics', 'dynamics', 'mechanics', 'statistics', 'economics', 'lens', 'news', 'means', 'diabetes']);

/** Light, conservative plural stripping (both sides use it, so consistency matters more than linguistics). */
export function stem(w: string): string {
  if (w.length <= 3 || /\d/.test(w) || NO_STEM.has(w)) return w;
  if (/(ss|us|is|ys|as|os)$/.test(w)) return w;
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/(sses|shes|ches|xes|zes)$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s')) return w.slice(0, -1);
  return w;
}

export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'to', 'in', 'on', 'for', 'and', 'or', 'is', 'are', 'was', 'were', 'be', 'been', 'it', 'its', 'this', 'that',
  'these', 'those', 'with', 'by', 'at', 'as', 'from', 'into', 'about', 'me', 'my', 'i', 'you', 'your', 'we', 'us', 'our', 'please',
  'can', 'could', 'would', 'should', 'do', 'does', 'did', 'how', 'what', 'why', 'when', 'where', 'which', 'who', 'whom', 'some', 'any',
  'tell', 'give', 'want', 'need', 'like', 'let', 'see', 'get', 'work', 'works', 'working', 'happen', 'happens', 'there', 'here', 'thing',
  'things', 'one', 'up', 'out', 'so', 'if', 'then', 'than', 'also', 'just', 'really', 'very', 'all', 'more', 'most', 'page', 'explanation',
  'explain', 'define', 'definition', 'meaning', 'mean', 'means', 'show', 'open', 'find', 'search', 'look', 'lookup', 'go', 'take', 'launch',
  'compare', 'comparison', 'versus', 'vs', 'difference', 'differences', 'between', 'research', 'simulate', 'visualize', 'visualization',
  'learn', 'learning', 'explore', 'browse', 'know', 'understand', 'describe', 'study', 'read', 'something', 'info', 'information',
  'equation', 'equations', 'formula', 'formulas', 'formulae',
]);
export function tokenize(normalized: string): string[] {
  return normalized.split(' ').filter(Boolean);
}

/** Content tokens of a normalised string (stop words removed), unstemmed. */
export function contentTokens(normalized: string): string[] {
  return tokenize(normalized).filter((w) => !STOP_WORDS.has(w));
}
