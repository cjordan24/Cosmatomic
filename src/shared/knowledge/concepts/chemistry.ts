import type { Concept } from '../schema';

/**
 * Chemistry concepts (T-B1). Text written for Voyager Ventures; see schema.ts for the authorship rules.
 * Numbers come from the cited sources or from src/core/constants/constants.ts (CODATA).
 */

export const CONCEPTS: Concept[] = [
  {
    slug: 'atomic-energy-levels',
    title: 'Atomic structure and energy levels',
    aliases: ['Bohr model', 'electron shells', 'atomic structure', 'spectral lines', 'line spectra'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'atomic-structure', 'atoms'],
    summary: 'An atom is a nucleus of protons and neutrons surrounded by electrons that can only have certain energies.',
    levels: {
      foundational: {
        body: [
          'An atom has a heavy centre called the nucleus, made of protons (positive charge) and neutrons (no charge), surrounded by much lighter electrons (negative charge).',
          'Electrons can only have certain fixed energies, like the rungs of a ladder. When an electron drops to a lower rung it gives out light of one exact colour. That is why sodium street lamps glow with their own bright yellow light.',
        ],
      },
      intermediate: {
        body: [
          'The number of protons (atomic number Z) defines the element. Atoms of the same element with different numbers of neutrons are isotopes.',
          'Each element has its own set of energy levels and therefore its own pattern of spectral lines — a fingerprint used to identify elements, even in a distant star.',
          'Electrons fill levels (shells and subshells) from the lowest energy upward; the outermost (valence) electrons control chemistry.',
        ],
      },
      advanced: {
        body: [
          'Bohr\'s model of hydrogen gave its line wavelengths from two integers n₁ and n₂ and the Rydberg constant; transitions down to n = 2 give the visible Balmer lines. Energy levels are Eₙ = −R∞hc/n², with R∞hc ≈ 13.605 693 123 eV (CODATA 2022).',
          'The Bohr model fails for atoms with more than one electron and for fine structure; quantum mechanics replaces orbits with orbitals (probability distributions) labelled by quantum numbers n, l, m_l, m_s.',
          'Measurement: atomic spectroscopy; reference wavelengths and energy levels are compiled in the NIST Atomic Spectra Database.',
        ],
      },
    },
    equations: [
      { expr: 'Eₙ = −R∞hc / n²', name: 'Hydrogen energy levels (Bohr)', variables: [
        { symbol: 'Eₙ', meaning: 'energy of level n', unit: 'eV' }, { symbol: 'R∞hc', meaning: 'Rydberg energy', unit: 'eV' }, { symbol: 'n', meaning: 'principal quantum number 1, 2, 3 …', unit: '1' }],
        validity: 'Hydrogen-like (one-electron) atoms; ignores fine structure and the finite nuclear mass.' },
      { expr: 'h·ν = E_upper − E_lower', name: 'Photon emitted in a transition', variables: [
        { symbol: 'h', meaning: 'Planck constant', unit: 'J·s' }, { symbol: 'ν', meaning: 'photon frequency', unit: 'Hz' }] },
    ],
    misconceptions: [
      { claim: 'Electrons orbit the nucleus like planets.', correction: 'That was Bohr’s early picture. In quantum mechanics electrons occupy orbitals — clouds of probability — not paths.' },
      { claim: 'Atoms are mostly solid.', correction: 'Almost all of an atom\'s mass is in the nucleus, and the electrons lie at considerable distances from it.' },
    ],
    history: [{ text: 'Niels Bohr published his model of the hydrogen atom in 1913, reproducing the Balmer series.', source: 'aip-bohr-he-spectrum' }],
    prerequisites: ['photoelectric-effect'],
    related: ['periodic-table-organisation', 'particle-in-a-box', 'stellar-spectral-classification'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Periodic table', route: '#/atomic' }, { label: 'Spectroscopy', route: '#/spectral/spectroscopy' }],
    terms: ['atomic-number', 'isotope', 'orbital', 'valence-electron'],
    sources: ['bohr-1913', 'codata-2018', 'nist-asd', 'chemguide-atomic-structure', 'chemguide-electronic-structures',
      'purdue-bohr-model', 'purdue-quantum-numbers', 'hyperphysics-bohr-energy', 'hyperphysics-sodium-doublet',
      'nist-codata-rydberg-energy', 'aip-bohr-he-spectrum', 'atnf-spectra-info'],
    keywords: ['proton', 'neutron', 'electron', 'shell', 'Balmer', 'emission', 'absorption'],
  },
  {
    slug: 'periodic-table-organisation',
    title: 'How the periodic table is organised',
    aliases: ['periodic table', 'groups and periods', 'periodic trends', 'periodic law'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'atomic-structure', 'periodic-table'],
    summary: 'Elements are ordered by atomic number; rows (periods) fill electron shells and columns (groups) share outer-electron patterns and chemistry.',
    levels: {
      foundational: {
        body: [
          'The periodic table lists every chemical element (a substance made of one kind of atom) in order of its number of protons.',
          'Elements in the same column, called a group, behave alike. Sodium and potassium, in the first column, both react fiercely with water. The far-right column holds the noble gases, such as neon, which do not normally form chemical bonds.',
        ],
      },
      intermediate: {
        body: [
          'Across each row (period) the outer electrons go into the same shell, such as the 2-level from lithium to fluorine. Columns (groups) share the same number of valence electrons, which is why their chemistry is similar.',
          'Metals lie to the left and centre, non-metals to the upper right, with semi-metals (metalloids) between. The blocks (s, p, d, f) show which subshell is being filled.',
        ],
      },
      advanced: {
        body: [
          'Trends follow from effective nuclear charge and shell number: atomic radius decreases across a period and increases down a group; ionisation energy and electronegativity generally do the opposite. Shielding is estimated with simple approximate rules, such as Slater\'s.',
          'Exceptions occur, such as the electron configurations of chromium and copper.',
        ],
      },
    },
    misconceptions: [
      { claim: 'The table is ordered by atomic mass.', correction: 'It is ordered by atomic number (protons); a few neighbours are out of mass order, such as tellurium and iodine.' },
    ],
    prerequisites: ['atomic-energy-levels'],
    related: ['chemical-bonding'],
    simulations: [],
    views: [{ label: 'Periodic table', route: '#/atomic' }],
    terms: ['group-periodic-table', 'period-periodic-table', 'valence-electron'],
    sources: ['lanl-periodic-table', 'slater-1930', 'iupac-ciaaw', 'chemguide-atomic-structure',
      'chemguide-electronic-structures', 'chemguide-group1-water', 'chemguide-atomic-radius', 'chemguide-ionisation-energy',
      'chemguide-electronegativity', 'purdue-size-of-atoms', 'purdue-metals-nonmetals'],
    keywords: ['Mendeleev', 'element', 'metal', 'non-metal', 'noble gas', 'electronegativity'],
  },
  {
    slug: 'chemical-bonding',
    title: 'Chemical bonds: ionic, covalent and metallic',
    aliases: ['covalent bond', 'ionic bond', 'metallic bond', 'bonding'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'bonding-structure', 'chemical-bonds'],
    summary: 'Atoms bond by transferring electrons (ionic), sharing them (covalent) or pooling them in a sea (metallic).',
    levels: {
      foundational: {
        body: [
          'A chemical bond is the attraction that holds atoms together. Atoms bond by moving or sharing their outermost (valence) electrons.',
          'In table salt, electrons move from sodium to chlorine, and the resulting positive and negative ions attract each other (ionic bond). In a hydrogen molecule, two atoms share a pair of electrons (covalent bond). In metals, electrons are not tied to any one atom and move freely through the solid, which is why metals conduct heat and electricity (metallic bond).',
        ],
      },
      intermediate: {
        body: [
          'Electronegativity is an atom’s ability to draw the electrons in a bond toward itself. When two atoms differ greatly in electronegativity, the bond is ionic; when they are about equal, they share the electrons and the bond is covalent. A common rule of thumb: a difference below about 1.2 is covalent, above about 1.8 ionic, and in between polar covalent. Water (difference 1.24) is polar: its electrons are shared unequally, leaving one end slightly positive and the other slightly negative.',
          'Atoms bond because a stable compound has lower total energy than the separated atoms.',
        ],
      },
      advanced: {
        body: [
          'Bonding is a range rather than three boxes: the bonding in many compounds falls between the ionic and covalent extremes, and the electronegativity rule has limits. BF₃ and SiF₄ have differences above 1.8 yet are covalent gases at room temperature; the problem is that each element is given a single electronegativity value for all its compounds.',
          'In H₂ the shared electron pair sits between the two nuclei, so each electron’s attraction to the other atom’s nucleus outweighs the repulsion between the nuclei; the bond is strongest at a nuclear separation of about 0.074 nm. Metallic bonds are neither ionic nor covalent, because the electrons involved are not localised on particular atoms.',
          'Weaker intermolecular forces such as hydrogen bonds act between molecules and decide melting and boiling. Breaking the H–O bonds inside water molecules takes 464 kJ/mol, but only 19 kJ/mol separates neighbouring molecules; a hydrogen bond has about 5% to 10% of the strength of a covalent bond.',
        ],
      },
    },
    examples: [
      'Sodium chloride (ionic) melts at 801 °C and its water solution conducts electricity; chlorine, Cl₂ (covalent), is a gas at room temperature.',
      'Methane, CH₄: electronegativity difference 0.35, covalent, a gas at room temperature.',
    ],
    misconceptions: [
      { claim: 'Breaking bonds releases energy.', correction: 'Bonded atoms have lower energy than separated ones, so breaking a bond takes energy: for example, 464 kJ/mol to break the H–O bonds within water molecules.' },
      { claim: 'Every compound is either ionic or covalent.', correction: 'The bonding in many compounds falls between those two extremes; water, for example, is polar.' },
    ],
    prerequisites: ['periodic-table-organisation'],
    related: ['ph-acids-and-bases'],
    simulations: [],
    views: [{ label: 'Molecule viewer', route: '#/atomic/molecules' }, { label: 'Molecular laboratory', route: '#/atomic/lab' }, { label: 'Materials', route: '#/atomic/materials' }],
    terms: ['electronegativity', 'covalent-bond', 'ionic-bond'],
    sources: ['hyperphysics-chemical-bonds', 'purdue-covalent-bond', 'purdue-intermolecular-forces'],
    keywords: ['molecule', 'ion', 'electron sharing', 'polar', 'hydrogen bond'],
  },
  {
    slug: 'mole-and-avogadro-constant',
    title: 'The mole and the Avogadro constant',
    aliases: ['mole', 'Avogadro’s number', 'amount of substance', 'stoichiometry', 'molar mass'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'chemical-reactions', 'reaction-basics'],
    summary: 'A mole is exactly 6.022 140 76 × 10²³ particles — the chemist’s “dozen” for counting atoms by weighing.',
    levels: {
      foundational: {
        body: [
          'Atoms are far too small to count one by one, so chemists count them in huge batches called moles, just as eggs are counted in dozens.',
          'One mole is 6.022 140 76 × 10²³ particles. The handy part: a mole of any element weighs, in grams, its atomic weight shown on the periodic table — so weighing a sample tells you how many atoms it contains.',
        ],
      },
      intermediate: {
        body: [
          'Molar mass (g/mol) converts mass to amount: n = m/M. Counting particles in moles lets chemists work out exactly how much of each substance a reaction needs (stoichiometry).',
          'For gases, equal amounts occupy equal volumes at the same temperature and pressure, as the ideal gas law shows.',
        ],
        steps: ['Balance the equation.', 'Convert given masses to moles.', 'Use the mole ratio from the equation.', 'Convert back to the mass asked for.'],
      },
      advanced: {
        body: [
          'In the revised SI the Avogadro constant N_A = 6.022 140 76 × 10²³ mol⁻¹ is exact, and the mole is defined by it. The molar gas constant R = N_A·k_B is therefore exact too.',
          'Standard atomic weights (IUPAC CIAAW) account for natural isotopic mixtures and for some elements are given as intervals because isotope ratios vary in nature.',
        ],
      },
    },
    equations: [
      { expr: 'n = m / M = N / N_A', name: 'Amount of substance', variables: [
        { symbol: 'n', meaning: 'amount', unit: 'mol' }, { symbol: 'm', meaning: 'mass of sample', unit: 'g' },
        { symbol: 'M', meaning: 'molar mass', unit: 'g/mol' }, { symbol: 'N', meaning: 'number of particles', unit: '1' },
        { symbol: 'N_A', meaning: 'Avogadro constant, 6.022 140 76 × 10²³ mol⁻¹ (exact)', unit: 'mol⁻¹' }] },
    ],
    misconceptions: [
      { claim: 'A mole of anything weighs the same.', correction: 'A mole is a number of particles; its mass depends on what the particles are.' },
    ],
    prerequisites: ['atomic-energy-levels'],
    related: ['ideal-gas-law', 'reaction-rates-and-rate-laws'],
    simulations: ['ideal-gas'],
    views: [{ label: 'Reactions', route: '#/atomic/reactions' }],
    terms: ['mole', 'molar-mass'],
    sources: ['nist-codata-avogadro', 'nist-codata-molar-gas-constant', 'nist-si-base-units', 'nist-redefining-mole',
      'purdue-stoichiometry-mole', 'purdue-gas-laws-avogadro', 'ciaaw-standard-atomic-weights', 'hyperphysics-ideal-gas', 'purdue-chemical-reactions-stoichiometry'],
    keywords: ['Avogadro', 'stoichiometry', 'molar', 'amount', 'balancing equations'],
  },
  {
    slug: 'reaction-rates-and-rate-laws',
    title: 'Reaction rates and rate laws',
    aliases: ['chemical kinetics', 'rate law', 'reaction order', 'collision theory', 'kinetics'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'chemical-reactions', 'kinetics'],
    summary: 'How fast a reaction goes depends on the concentrations of the reactants; a rate law states that dependence.',
    levels: {
      foundational: {
        body: [
          'How fast a reaction goes depends on the concentrations of the reactants, and a rate law states that dependence.',
          'A rate law is determined by experiment: measure the initial rate of reaction while changing the starting concentrations.',
        ],
      },
      intermediate: {
        body: [
          'The rate law is found by experiment, for example from initial rates as starting concentrations are varied. For the reaction of hydrogen peroxide with iodide the rate is first order in each: rate = k[H₂O₂][I⁻].',
          'k is the rate constant for the reaction. A reaction that is first order in each of two reactants is second order overall.',
          'Many reactions happen in several elementary steps; the slowest step limits the overall rate.',
        ],
      },
      advanced: {
        body: [
          'Integrated rate laws: first order, ln[A] = ln[A]₀ − kt (a plot of ln[A] against t is straight, and the half-life ln 2/k is constant); second order, 1/[A] = 1/[A]₀ + kt (half-life depends on the starting concentration).',
          'Validity: the rate law is found from experimental data, and the rate of an elementary step is proportional to the concentrations of the reactants consumed in that step.',
        ],
      },
    },
    equations: [
      { expr: 'rate = k[X]  (first order);  rate = k[X]²  (second order);  rate = k[X][Y]  (first order in each of two reactants)', name: 'Rate laws', variables: [
        { symbol: 'rate', meaning: 'rate of reaction', unit: 'mol L⁻¹ s⁻¹' }, { symbol: 'k', meaning: 'rate constant', unit: 'depends on order' },
        { symbol: '[X], [Y]', meaning: 'molar concentrations', unit: 'mol/L' }] },
      { expr: 'ln[A] = ln[A]₀ − k·t;  t½ = ln 2 / k', name: 'First-order integrated rate law', variables: [
        { symbol: '[A]₀', meaning: 'initial concentration', unit: 'mol/L' }, { symbol: 't', meaning: 'time', unit: 's' }, { symbol: 't½', meaning: 'half-life', unit: 's' }] },
    ],
    misconceptions: [
      { claim: 'The coefficients in the balanced equation give the rate law.', correction: 'Only for a single elementary step; in general the orders must be measured.' },
    ],
    prerequisites: ['mole-and-avogadro-constant'],
    related: ['arrhenius-equation-activation-energy', 'le-chatelier-principle', 'radioactive-decay-and-half-life'],
    simulations: ['reaction-kinetics'],
    views: [{ label: 'Reactions', route: '#/atomic/reactions' }, { label: 'Diffusion, osmosis, enzymes', route: '#/biologic/transport' }],
    terms: ['rate-constant', 'reaction-order'],
    sources: ['purdue-kinetics'],
    keywords: ['rate', 'concentration', 'order', 'half-life', 'mechanism', 'rate-determining step'],
  },
  {
    slug: 'arrhenius-equation-activation-energy',
    title: 'Activation energy, the Arrhenius equation and catalysts',
    aliases: ['Arrhenius equation', 'activation energy', 'Ea', 'catalysis', 'catalyst', 'temperature dependence of rate'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'chemical-reactions', 'kinetics'],
    summary: 'Reactions must overcome an activation energy to start; rates rise with temperature, and catalysts provide a pathway with a smaller activation energy.',
    levels: {
      foundational: {
        body: [
          'A reaction can have a favourable overall free energy and still must overcome an activation energy before it starts. Molecules need enough kinetic energy to climb the activation energy barrier before they can react.',
          'Heating makes more particles energetic enough to cross the hill, so reactions speed up. A catalyst is a substance that offers an easier route over a lower hill and is not used up.',
        ],
      },
      intermediate: {
        body: [
          'The Arrhenius equation links the rate constant k to temperature T and activation energy Ea. As a rule, the rate of a reaction doubles for every 10 degrees C increase in temperature.',
          'Catalysts work by providing a new mechanism with a smaller activation energy. They speed the forward and reverse reactions equally, so they do not change the equilibrium constant.',
        ],
      },
      advanced: {
        body: [
          'k = Z·e^(−Ea/RT). Taking logs: ln k = ln Z − (Ea/R)(1/T), so a plot of ln k against 1/T is a straight line of slope −Ea/R. Ea measures the change in the potential energy of a pair of molecules that is required to begin the reaction; it is not quite the change in the internal energy of the system.',
          'Measurement: rate constants at several temperatures → Arrhenius plot.',
        ],
      },
    },
    equations: [
      { expr: 'k = Z · e^(−Ea / (R·T))', name: 'Arrhenius equation', variables: [
        { symbol: 'k', meaning: 'rate constant', unit: 'depends on order' },
        { symbol: 'Z', meaning: 'pre-exponential (frequency) factor, specific to each reaction', unit: 'same as k' },
        { symbol: 'Ea', meaning: 'activation energy', unit: 'J/mol' },
        { symbol: 'R', meaning: 'molar gas constant', unit: 'J mol⁻¹ K⁻¹' },
        { symbol: 'T', meaning: 'absolute temperature', unit: 'K' }], validity: 'Small temperature ranges, over which the pre-exponential factor A can be taken as constant.' },
      { expr: 'ln k = ln Z − (Ea/R)·(1/T)', name: 'Arrhenius plot', variables: [{ symbol: '1/T', meaning: 'reciprocal temperature', unit: 'K⁻¹' }] },
    ],
    analogy: { text: 'Pushing a boulder over a ridge into the next valley: even if the far valley is lower, you must first get it over the ridge; a catalyst is a lower pass through the hills.', limits: 'Not all molecules carry the same kinetic energy, and only collisions with enough energy and the right orientation lead to reaction.' },
    misconceptions: [
      { claim: 'A catalyst shifts the equilibrium toward products.', correction: 'It speeds both directions equally and leaves the equilibrium composition unchanged.' },
      { claim: 'A catalyst is not involved in the reaction.', correction: 'It takes part in intermediate steps but is regenerated at the end.' },
    ],
    prerequisites: ['reaction-rates-and-rate-laws'],
    related: ['le-chatelier-principle', 'second-law-of-thermodynamics'],
    simulations: ['reaction-kinetics'],
    views: [{ label: 'Reactions', route: '#/atomic/reactions' }, { label: 'Diffusion, osmosis, enzymes', route: '#/biologic/transport' }],
    terms: ['activation-energy', 'catalyst'],
    sources: ['purdue-activation-energy', 'chemguide-arrhenius'],
    keywords: ['Arrhenius', 'temperature', 'enzyme', 'transition state', 'energy barrier'],
  },
  {
    slug: 'le-chatelier-principle',
    title: 'Chemical equilibrium and Le Chatelier’s principle',
    aliases: ['Le Chatelier’s principle', 'chemical equilibrium', 'dynamic equilibrium', 'equilibrium constant', 'Haber process equilibrium'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'chemical-reactions', 'equilibrium'],
    summary: 'A reversible reaction settles where forward and reverse rates match; disturb it and the equilibrium shifts to counteract the change.',
    levels: {
      foundational: {
        body: [
          'Many reactions can run both forwards and backwards. When both directions run at the same speed, the amounts stop changing. This balance is called equilibrium — but reactions are still happening both ways.',
          'Le Chatelier’s principle says that if you disturb a system at equilibrium, it shifts to partly undo the disturbance. Like a crowded room: open a new door and people spread out into the extra space until it evens out.',
        ],
      },
      intermediate: {
        body: [
          'Adding a reactant shifts the equilibrium toward products; adding a product shifts it toward reactants. Raising the pressure of a gas reaction shifts it toward the side with fewer gas molecules.',
          'Temperature is different: it changes the value of the equilibrium constant K itself. For an exothermic (heat-releasing) reaction, raising the temperature lowers K, shifting it toward reactants.',
          'Catalysts do not shift equilibrium; they only help it be reached faster.',
        ],
      },
      advanced: {
        body: [
          'For aA + bB ⇌ cC + dD, K = [C]^c[D]^d / ([A]^a[B]^b) at equilibrium. The reaction quotient Q has the same form at any moment: when Q is small (mostly reactants) the reaction runs forward, and at Q = K it is at equilibrium.',
          'K is related to the standard Gibbs energy change by ΔG° = −RT ln K, and because ΔG° depends on temperature, so does K. Le Chatelier’s principle is a qualitative guide; it does not explain the molecular mechanism, and quantitative predictions come from K.',
        ],
      },
    },
    equations: [
      { expr: 'K = [C]^c [D]^d / ([A]^a [B]^b)', name: 'Equilibrium constant', variables: [
        { symbol: 'K', meaning: 'equilibrium constant (temperature-dependent)', unit: '1 (activities)' },
        { symbol: '[X]', meaning: 'equilibrium concentration of species X', unit: 'mol/L' },
        { symbol: 'a, b, c, d', meaning: 'stoichiometric coefficients', unit: '1' }],
        validity: 'Treats the system as ideal; to be thermodynamically correct, use activities instead of concentrations.' },
      { expr: 'ΔG° = −R·T·ln K', name: 'Link to thermodynamics', variables: [
        { symbol: 'ΔG°', meaning: 'standard Gibbs energy change of reaction', unit: 'J/mol' }, { symbol: 'R', meaning: 'molar gas constant', unit: 'J mol⁻¹ K⁻¹' }, { symbol: 'T', meaning: 'temperature', unit: 'K' }] },
    ],
    misconceptions: [
      { claim: 'At equilibrium the reaction has stopped.', correction: 'Forward and reverse reactions continue at equal rates (dynamic equilibrium).' },
      { claim: 'At equilibrium there are equal amounts of reactants and products.', correction: 'Only the rates are equal; the amounts can be very different, as set by K.' },
    ],
    history: [{ text: 'Henry-Louis Le Chatelier stated the principle in 1884.', source: 'purdue-le-chatelier' }],
    prerequisites: ['reaction-rates-and-rate-laws'],
    related: ['arrhenius-equation-activation-energy', 'ph-acids-and-bases', 'second-law-of-thermodynamics'],
    simulations: ['reaction-kinetics'],
    views: [{ label: 'Reactions', route: '#/atomic/reactions' }],
    terms: ['equilibrium-constant', 'dynamic-equilibrium', 'exothermic-endothermic'],
    sources: ['purdue-le-chatelier', 'purdue-activation-energy', 'greenwood-earnshaw-1997', 'chemguide-le-chatelier',
      'chemguide-equilibrium-intro', 'chemguide-kc', 'purdue-free-energy-equilibrium', 'libretexts-activities-equilibria'],
    keywords: ['reversible', 'Haber', 'ammonia', 'pressure', 'temperature', 'equilibrium shift'],
  },
  {
    slug: 'ph-acids-and-bases',
    title: 'Acids, bases and pH',
    aliases: ['pH', 'acid', 'base', 'alkali', 'pH scale', 'Brønsted–Lowry'],
    discipline: 'chemistry',
    taxonomy: ['chemistry', 'chemical-reactions', 'acids-bases'],
    summary: 'Acids donate hydrogen ions, bases accept them; pH is a logarithmic scale of hydrogen-ion concentration.',
    levels: {
      foundational: {
        body: [
          'Acids taste sour, like lemon juice and vinegar. Bases (alkalis) feel slippery. When they meet, they cancel each other out — this is neutralisation.',
          'The pH scale measures how acidic a solution is. Low pH is acidic, high pH is basic, and pure water at 25 °C is close to the neutral middle, pH 7. Each step of one on the scale is a tenfold change.',
        ],
      },
      intermediate: {
        body: [
          'In the Brønsted–Lowry picture an acid is a proton (H⁺) donor and a base is a proton acceptor. Strong acids give up their protons almost completely in water; weak acids only partly, setting up an equilibrium.',
          'pH = −log₁₀[H⁺]. Because the scale is logarithmic, a solution at pH 4 has ten times the hydrogen-ion concentration of one at pH 5.',
          'Example: surface ocean pH has fallen by about 0.11 since the Industrial Revolution as the ocean absorbs CO₂ (NOAA PMEL) — a rise of roughly 30 % in hydrogen-ion concentration.',
        ],
      },
      advanced: {
        body: [
          'Water self-ionises: K_w = [H⁺][OH⁻] ≈ 1.0 × 10⁻¹⁴ at 25 °C, and K_w rises with temperature, so neutral pH is temperature-dependent. For a weak acid, K_a = [H⁺][A⁻]/[HA]; a buffer made from a weak acid and its salt resists pH change. Validity: strictly, pH is defined by hydrogen-ion activity, not concentration; the two differ in concentrated solutions.',
          'Measurement: indicator dyes such as litmus, whose colour changes with acidity.',
        ],
      },
    },
    equations: [
      { expr: 'pH = −log₁₀ [H⁺]', name: 'pH', variables: [{ symbol: '[H⁺]', meaning: 'hydrogen-ion concentration', unit: 'mol/L' }], validity: 'Dilute aqueous solutions.' },
      { expr: 'K_w = [H⁺][OH⁻]', name: 'Ionic product of water', variables: [{ symbol: 'K_w', meaning: 'ion product of water (temperature-dependent)', unit: 'mol² L⁻²' }] },
      { expr: 'pH = pK_a + log₁₀([A⁻]/[HA])', name: 'Henderson–Hasselbalch', variables: [
        { symbol: 'pK_a', meaning: '−log₁₀ of the acid dissociation constant', unit: '1' }, { symbol: '[A⁻], [HA]', meaning: 'concentrations of conjugate base and acid', unit: 'mol/L' }],
        validity: 'Buffers made from a weak acid and one of its salts.' },
    ],
    misconceptions: [
      { claim: 'pH 7 is always neutral.', correction: 'Neutral means [H⁺] = [OH⁻]; since K_w changes with temperature, neutral pH does too.' },
      { claim: 'Strong acid means concentrated acid.', correction: '“Strong” refers to how completely it ionises; a strong acid can be very dilute.' },
    ],
    prerequisites: ['le-chatelier-principle'],
    related: ['chemical-bonding'],
    simulations: [],
    views: [{ label: 'Reactions', route: '#/atomic/reactions' }, { label: 'Oceans, ice and biomes', route: '#/meteorology/oceans' }],
    terms: ['ph', 'buffer'],
    sources: ['noaa-pmel-ph', 'bandura-lvov-2006', 'purdue-acid-base-definitions', 'purdue-ph-ka',
      'chemguide-acid-base-theories', 'chemguide-strong-weak-acids', 'chemguide-kw', 'chemguide-buffers', 'chemguide-indicators', 'libretexts-ph-scale', 'libretexts-henderson-hasselbalch'],
    keywords: ['acidity', 'alkaline', 'neutralisation', 'buffer', 'ocean acidification', 'indicator'],
  },
];
