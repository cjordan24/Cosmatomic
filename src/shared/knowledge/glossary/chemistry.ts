import type { GlossaryTerm } from '../schema';

// Chemistry glossary (T-B1). Plain-language definitions written for Voyager Ventures.
const t = (slug: string, term: string, definition: string, concept: string, aliases?: string[], sources?: string[]): GlossaryTerm =>
  ({ slug, term, definition, discipline: 'chemistry', concept, ...(aliases ? { aliases } : {}), ...(sources ? { sources } : {}) });

export const TERMS: GlossaryTerm[] = [
  t('atomic-number', 'Atomic number (Z)', 'The number of protons in an atom’s nucleus; it defines which element the atom is.', 'atomic-energy-levels', ['proton number']),
  t('orbital', 'Orbital', 'A region around a nucleus where an electron of a given energy is likely to be found, described by quantum numbers.', 'atomic-energy-levels', ['atomic orbital']),
  t('valence-electron', 'Valence electron', 'An electron in an atom’s outermost shell; valence electrons take part in bonding.', 'periodic-table-organisation', ['outer electron']),
  t('group-periodic-table', 'Group (periodic table)', 'A vertical column of the periodic table; its elements have similar outer-electron arrangements and similar chemistry.', 'periodic-table-organisation', ['family']),
  t('period-periodic-table', 'Period (periodic table)', 'A horizontal row of the periodic table, corresponding to the filling of one electron shell.', 'periodic-table-organisation'),
  t('electronegativity', 'Electronegativity', 'How strongly an atom pulls shared electrons in a bond toward itself.', 'chemical-bonding'),
  t('covalent-bond', 'Covalent bond', 'A bond in which two atoms share a pair of electrons.', 'chemical-bonding'),
  t('ionic-bond', 'Ionic bond', 'The attraction between oppositely charged ions formed when electrons transfer from one atom to another.', 'chemical-bonding'),
  t('mole', 'Mole (mol)', 'The SI unit of amount of substance: exactly 6.022 140 76 × 10²³ particles.', 'mole-and-avogadro-constant', undefined, ['codata-2018']),
  t('molar-mass', 'Molar mass', 'The mass of one mole of a substance, in grams per mole.', 'mole-and-avogadro-constant'),
  t('rate-constant', 'Rate constant (k)', 'The proportionality constant in a rate law; it depends on temperature but not on concentration.', 'reaction-rates-and-rate-laws', undefined, ['purdue-activation-energy']),
  t('reaction-order', 'Reaction order', 'The power to which a concentration is raised in a rate law, found by experiment.', 'reaction-rates-and-rate-laws', undefined, ['purdue-kinetics']),
  t('activation-energy', 'Activation energy (Ea)', 'The minimum energy colliding particles need for a reaction to begin; the height of the energy barrier.', 'arrhenius-equation-activation-energy', undefined, ['purdue-activation-energy']),
  t('catalyst', 'Catalyst', 'A substance that speeds up a reaction by providing a route with lower activation energy, without being used up and without changing the equilibrium.', 'arrhenius-equation-activation-energy', undefined, ['purdue-activation-energy']),
  t('equilibrium-constant', 'Equilibrium constant (K)', 'The ratio of product to reactant concentrations (each raised to its coefficient) when a reaction is at equilibrium; it depends on temperature.', 'le-chatelier-principle', undefined, ['purdue-le-chatelier']),
  t('dynamic-equilibrium', 'Dynamic equilibrium', 'The state of a reversible reaction in which forward and reverse reactions continue at equal rates, so amounts no longer change.', 'le-chatelier-principle'),
  t('exothermic-endothermic', 'Exothermic and endothermic', 'An exothermic reaction releases heat to its surroundings; an endothermic reaction absorbs heat from them.', 'le-chatelier-principle', ['exothermic', 'endothermic']),
  t('ph', 'pH', 'A logarithmic measure of acidity: pH = −log₁₀ of the hydrogen-ion concentration. Lower pH is more acidic.', 'ph-acids-and-bases'),
  t('buffer', 'Buffer solution', 'A mixture of a weak acid and its conjugate base (or a weak base and its conjugate acid) that resists changes in pH.', 'ph-acids-and-bases', ['buffer']),
];
