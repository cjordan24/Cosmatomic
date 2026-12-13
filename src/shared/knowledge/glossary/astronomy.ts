import type { GlossaryTerm } from '../schema';

// Astronomy glossary (T-B1). Plain-language definitions written for Voyager Ventures.
const t = (slug: string, term: string, definition: string, concept: string, aliases?: string[], sources?: string[]): GlossaryTerm =>
  ({ slug, term, definition, discipline: 'astronomy', concept, ...(aliases ? { aliases } : {}), ...(sources ? { sources } : {}) });

export const TERMS: GlossaryTerm[] = [
  t('semi-major-axis', 'Semi-major axis (a)', 'Half the longest diameter of an elliptical orbit; it sets the orbital period through Kepler’s third law.', 'keplers-laws-of-planetary-motion', undefined, ['hyperphysics-kepler']),
  t('ellipse-orbit', 'Elliptical orbit', 'An orbit shaped like a stretched circle, with the central body at one focus rather than the centre.', 'keplers-laws-of-planetary-motion', ['ellipse'], ['hyperphysics-kepler']),
  t('escape-velocity', 'Escape velocity', 'The minimum speed needed to coast away from a body’s gravity for good, ignoring drag; √2 times the circular orbital speed at the same distance.', 'orbital-and-escape-velocity', ['escape speed'], ['moulton-1914']),
  t('spectral-class', 'Spectral class', 'A star’s type (O, B, A, F, G, K, M from hottest to coolest), assigned from the lines in its spectrum.', 'stellar-spectral-classification', ['spectral type'], ['iau-oae-glossary']),
  t('absorption-line', 'Absorption line', 'A dark line in a spectrum where atoms or molecules absorb light of a particular wavelength.', 'stellar-spectral-classification', ['spectral line']),
  t('main-sequence', 'Main sequence', 'The diagonal band on the H–R diagram where stars spend most of their lives fusing hydrogen in their cores.', 'hertzsprung-russell-diagram', undefined, ['iau-oae-glossary']),
  t('luminosity', 'Luminosity', 'The total power a star radiates, in watts; the nominal solar luminosity is 3.828 × 10²⁶ W.', 'hertzsprung-russell-diagram', undefined, ['iau-2015-b3']),
  t('nuclear-fusion', 'Nuclear fusion', 'The joining of light atomic nuclei into a heavier one, releasing energy; the power source of stars.', 'stellar-nuclear-fusion', ['fusion'], ['nasa-msfc-solar-interior']),
  t('redshift', 'Redshift (z)', 'The stretching of light to longer wavelengths; for distant galaxies it is caused mainly by the expansion of space.', 'expanding-universe-hubble-law', undefined, ['hogg-1999']),
  t('hubble-constant', 'Hubble constant (H₀)', 'The present expansion rate of the universe: recession speed per unit distance, in km/s per megaparsec.', 'expanding-universe-hubble-law', ['H0'], ['hogg-1999']),
];
