import type { Source } from '@/shared/sources/sources';

/**
 * Sources added by T-B1 (physical sciences). Every URL below was opened and read on `verifiedOn`.
 * HyperPhysics pages credit R. Nave and are hosted at Georgia State University (hyperphysics.gsu.edu);
 * the pages carry no date, so `year` is 'n.d.'. Several HyperPhysics formulas are images only: `usedFor`
 * lists only what the readable text of the page states.
 * OpenStax is deliberately not used (see the note in src/shared/sources/sources.ts: OpenStax forbids AI ingestion).
 */
const HP_INST = 'HyperPhysics, Department of Physics and Astronomy, Georgia State University (hyperphysics.gsu.edu)';
const HP_BIO = 'HyperPhysics pages are credited on the page to R. Nave; the site is served from gsu.edu (Georgia State University).';
const V = '2026-12-13';

const hp = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title, authors: 'R. Nave', year: 'n.d.', institution: HP_INST,
  citation: `Nave, R. “${title}”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/${path} (accessed ${V}).`,
  url: `https://hyperphysics.gsu.edu/hbase/${path}`, authorBio: HP_BIO, usedFor, verifiedOn: V,
});

const PURDUE_INST = 'Department of Chemistry, Purdue University (ChemEd general-chemistry topic review)';
const PURDUE_BIO = 'General-chemistry topic-review pages on Purdue University’s chemistry education site (chemed.chem.purdue.edu), which displays the Bodner Group logo; no individual author is named on the page.';
const purdue = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', title, authors: 'Purdue University Department of Chemistry (ChemEd)', year: 'n.d.', institution: PURDUE_INST,
  citation: `“${title}”. General Chemistry Topic Review, Department of Chemistry, Purdue University. https://chemed.chem.purdue.edu/genchem/topicreview/bp/${path} (accessed ${V}).`,
  url: `https://chemed.chem.purdue.edu/genchem/topicreview/bp/${path}`, authorBio: PURDUE_BIO, usedFor, verifiedOn: V,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  hp('hyperphysics-biot-savart', 'Biot-Savart Law', 'magnetic/Biosav.html',
    ['each current element contributes a field perpendicular to both the element and the radius vector; direction by the right-hand rule']),
  hp('hyperphysics-solenoid', 'Solenoids as Magnetic Field Sources', 'magnetic/solenoid.html',
    ['B = μnI at the centre of a long solenoid, n = N/L turns per metre; idealisation of an infinitely long coil, good for a long one; field outside taken as negligible (Ampère’s-law derivation)']),
  hp('hyperphysics-wire-field', 'Magnetic Field of Current', 'magnetic/magcur.html',
    ['field lines around a long straight wire are concentric circles; B = μ₀I/(2πr) from Ampère’s law; right-hand rule for direction']),
  hp('hyperphysics-ideal-gas', 'Ideal Gas Law', 'Kinetic/idegas.html',
    ['PV = nRT and PV = NkT with absolute pressure and temperature; R = 8.3145 J/(mol·K); k = R/N_A; Boyle’s and Charles’ laws as special cases']),
  hp('hyperphysics-half-life', 'Radioactive Half-Life', 'Nuclear/halfli2.html',
    ['radioactive decay is a statistical process; the decay of any given nucleus is completely unpredictable; random decays lead to exponential decay; half-life = 0.693 × mean lifetime; mean lifetime = 1/λ']),
  hp('hyperphysics-capacitor-discharge', 'Capacitor Discharging', 'electric/capdis.html',
    ['the time constant of an RC circuit is the product RC (seconds)']),
  hp('hyperphysics-kepler', 'Kepler’s Laws', 'kepler.html',
    ['law of orbits (ellipse, Sun at one focus), law of areas, law of periods (T² ∝ a³)']),
  hp('hyperphysics-photoelectric', 'Photoelectric Effect', 'mod2.html',
    ['the photoelectric work function is the minimum energy to eject an electron from a surface; the photon quantum is h times the frequency; maximum electron kinetic energy measured by the stopping voltage']),
  hp('hyperphysics-refraction', 'Refraction of Light', 'geoopt/refr.html',
    ['refraction is bending of a wave entering a medium where its speed differs; n = c/v; sample indices 1.000 (vacuum), 4/3 (water), 2.417 (diamond); Snell’s law relates the indices and the angles from the normal']),
  hp('hyperphysics-newton', 'Newton’s Laws', 'Newt.html',
    ['first law (rest or uniform straight-line motion unless acted on by an external force); second law uses the net external force, N = kg·m/s²; third law (forces occur in equal and opposite pairs)']),
  hp('hyperphysics-faraday', 'Faraday’s Law', 'electric/farlaw.html',
    ['induced emf = −(number of turns) × rate of change of magnetic flux; Lenz’s law: the induced current’s field opposes the change']),
  hp('hyperphysics-uncertainty', 'Uncertainty Principle', 'uncer.html',
    ['position and momentum cannot be simultaneously measured with arbitrarily high precision; similar limit for energy and time; the limit comes from the wave nature of the quantum description, not instrument quality']),
  hp('hyperphysics-wave-relation', 'Wave Equation, Wave Packet Solution', 'Waves/wavsol.html',
    ['v = fλ; T = 1/f; k = 2π/λ; ω = 2πf; wave velocity set by the medium']),
  hp('hyperphysics-ohm', 'Ohm’s Law', 'electric/ohmlaw.html',
    ['for many conductors current is proportional to applied voltage; holds for “ohmic” materials whose V/I ratio is constant over a wide voltage range', 'W5: the same page states the voltage law (voltage changes around any closed loop sum to zero, a consequence of energy conservation) and the current law (current into a junction equals current out)']),
  hp('hyperphysics-second-law', 'Second Law of Thermodynamics', 'thermo/seclaw.html',
    ['Kelvin–Planck (heat-engine) and Clausius (refrigerator) statements; in any cyclic process the entropy will either increase or remain the same']),
  hp('hyperphysics-conservation', 'Conservation Laws', 'conser.html',
    ['energy can neither be created nor destroyed; total energy of an isolated system is constant; momentum of an isolated system is constant']),
  hp('hyperphysics-ac-power', 'Power in AC Circuits', 'electric/powerac.html',
    ['AC voltages and currents quoted as effective (rms) values; instantaneous power P = VI as for DC; average power reduced by the power factor relative to a DC circuit']),
  hp('hyperphysics-electric-field', 'Electric Field', 'electric/elefie.html',
    ['electric field is electric force per unit charge; direction is that of the force on a positive test charge']),
  purdue('purdue-le-chatelier', 'Le Chatelier’s Principle', 'ch16/lechat.php',
    ['statement of the principle (Le Chatelier, 1884); excess reactant shifts toward products; pressure increase shifts toward fewer gas particles; temperature changes the magnitude of the equilibrium constant (exothermic NO₂ dimerisation: K falls as T rises)']),
  purdue('purdue-activation-energy', 'Activation Energy', 'ch22/activate.php',
    ['Arrhenius equation k = Z e^(−Ea/RT) with its variables; ln k against 1/T gives a straight line of slope −Ea/R; Ea is the potential-energy change of a pair of molecules needed to begin the reaction; catalysts provide a mechanism with smaller Ea, speed forward and reverse reactions equally and leave K unchanged']),
  purdue('purdue-kinetics', 'Chemical Reactions and Kinetics', 'ch22/react.php',
    ['initial instantaneous rate; rate law first order in each reactant for H₂O₂ + I⁻; rate of an elementary step ∝ concentrations of its reactants; ln[X] vs t linear for first order, 1/[X] vs t for second order; first-order half-life constant, second-order half-life depends on initial concentration']),
];
