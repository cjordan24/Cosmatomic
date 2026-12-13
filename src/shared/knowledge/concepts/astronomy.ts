import type { Concept } from '../schema';

/**
 * Astronomy concepts (T-B1). Text written for Voyager Ventures; see schema.ts for the authorship rules.
 * Numbers come from the cited sources or from src/core/constants/constants.ts (IAU nominal values).
 */

export const CONCEPTS: Concept[] = [
  {
    slug: 'keplers-laws-of-planetary-motion',
    title: 'Kepler’s laws of planetary motion',
    aliases: ['Kepler’s laws', 'law of orbits', 'law of areas', 'law of periods', 'Kepler’s third law', 'elliptical orbits'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'solar-system', 'orbits'],
    summary: 'Planets move on ellipses with the Sun at one focus, sweep equal areas in equal times, and T² ∝ a³.',
    levels: {
      foundational: {
        body: [
          'Planets do not orbit the Sun in perfect circles but in ellipses (slightly squashed circles), with the Sun a little off-centre.',
          'A planet moves fastest when it is closest to the Sun and slowest when it is farthest away. Planets farther out take much longer to go round: Earth takes a year, while the outer planets take many years.',
        ],
      },
      intermediate: {
        body: [
          '1. Law of orbits: each planet moves on an ellipse with the Sun at one focus. 2. Law of areas: a line from the Sun to the planet sweeps out equal areas in equal times. 3. Law of periods: the square of the orbital period is proportional to the cube of the semi-major axis (half the long diameter of the ellipse).',
          'Kepler developed these laws from Tycho Brahe\'s observations; the ellipse comes from the inverse-square force of gravity, and the law of periods arises from the law of gravitation. The law of areas is conservation of angular momentum.',
        ],
      },
      advanced: {
        body: [
          'Newton’s form of the third law is T² = 4π²a³/(G(M + m)), so measuring T and a gives the total mass.',
          'Validity: the simple form is an approximation that works well when one mass, like the Sun, is dominant; the fuller form covers moons and binary orbits.',
        ],
      },
    },
    equations: [
      { expr: 'T² = 4π² a³ / (G (M + m))', name: 'Kepler’s third law (Newton’s form)', variables: [
        { symbol: 'T', meaning: 'orbital period', unit: 's' }, { symbol: 'a', meaning: 'semi-major axis', unit: 'm' },
        { symbol: 'G', meaning: 'Newtonian constant of gravitation', unit: 'm³ kg⁻¹ s⁻²' },
        { symbol: 'M, m', meaning: 'masses of the two bodies', unit: 'kg' }], validity: 'Simple form works when one mass dominates; the fuller form covers moons and binary orbits.' },
    ],
    misconceptions: [
      { claim: 'Summer happens because Earth is closer to the Sun.', correction: 'Earth\'s orbit is nearly circular; its eccentricity is 0.0167, and an eccentricity of zero is a circle.' },
    ],
    prerequisites: ['universal-gravitation'],
    related: ['orbital-and-escape-velocity'],
    simulations: ['n-body'],
    views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }, { label: 'Solar system', route: '#/cosmic' }],
    terms: ['semi-major-axis', 'ellipse-orbit'],
    sources: ['hyperphysics-kepler', 'moulton-1914'],
    keywords: ['ellipse', 'perihelion', 'aphelion', 'period', 'orbit'],
  },
  {
    slug: 'orbital-and-escape-velocity',
    title: 'Orbital speed and escape velocity',
    aliases: ['escape velocity', 'escape speed', 'circular orbit speed', 'vis-viva'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'solar-system', 'orbits'],
    summary: 'An orbit needs a particular circular speed; escape speed is √2 times that circular speed at the same distance.',
    levels: {
      foundational: {
        body: [
          'Orbital flight is a combination of altitude and enough horizontal (sideways) speed.',
          'Throw a ball harder and it lands farther away; throw it fast enough and it never lands — it is in orbit. Faster still and it goes up and never comes back down, though Earth’s pull never quite vanishes. That is escape velocity.',
        ],
      },
      intermediate: {
        body: [
          'Circular orbital speed falls with distance from the planet’s centre. Low orbits are fast; NASA Glenn quotes about 17,478 mph for a circular orbit 100 miles up.',
          'Escape speed is the speed at which kinetic energy just equals the energy needed to climb out of the gravity well. At the same distance it is √2 times the circular speed; for Earth’s surface it is about 11.180 km/s.',
        ],
      },
      advanced: {
        body: [
          'Circular: v_c = √(GM/r). Escape: v_e = √(2GM/r). General (vis-viva): v² = GM(2/r − 1/a).',
          'Validity: point-mass or spherical central body, no drag and no other bodies. Real launches need somewhat higher speeds than these formulas give, because of air drag and other effects.',
        ],
      },
    },
    equations: [
      { expr: 'v_c = √(G M / r)', name: 'Circular orbital speed', variables: [
        { symbol: 'v_c', meaning: 'circular orbit speed', unit: 'm/s' }, { symbol: 'GM', meaning: 'gravitational parameter of the central body (Earth: 3.986 004 × 10¹⁴ m³/s², JPL DE440)', unit: 'm³/s²' },
        { symbol: 'r', meaning: 'distance from the body’s centre', unit: 'm' }] },
      { expr: 'v_e = √(2 G M / r)', name: 'Escape speed', variables: [{ symbol: 'v_e', meaning: 'escape speed', unit: 'm/s' }], validity: 'No drag; starting at distance r.' },
      { expr: 'v² = G M (2/r − 1/a)', name: 'Vis-viva equation', variables: [{ symbol: 'a', meaning: 'semi-major axis of the orbit', unit: 'm' }] },
    ],
    misconceptions: [
      { claim: 'Astronauts float because they are beyond gravity.', correction: 'They are in free fall together with their spacecraft.' },
      { claim: 'You need escape velocity to reach orbit.', correction: 'Orbit needs only circular speed (lower); escape is for leaving Earth altogether.' },
    ],
    prerequisites: ['universal-gravitation'],
    related: ['keplers-laws-of-planetary-motion', 'conservation-of-energy'],
    simulations: ['n-body'],
    views: [{ label: 'Orbits and transfers', route: '#/engineering/space' }, { label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }],
    terms: ['escape-velocity'],
    sources: ['nasa-grc-orbit', 'moulton-1914', 'physinfo-gravitation-energy', 'unlv-jeffery-orbit-escape',
      'hyperphysics-escape-velocity', 'nasa-stargaze-orbits', 'hyperphysics-mass-weight', 'jpl-astrodynamic-parameters', 'pgcc-libretexts-vis-viva'],
    keywords: ['orbit', 'satellite', 'rocket', 'free fall', 'Newton’s cannon'],
  },
  {
    slug: 'stellar-spectral-classification',
    title: 'Star colours and spectral classes',
    aliases: ['OBAFGKM', 'spectral type', 'stellar classification', 'star colour'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'stars', 'stellar-properties'],
    summary: 'Stars are sorted into classes O, B, A, F, G, K, M from hottest to coolest by the lines in their spectra; the Sun is G2.',
    levels: {
      foundational: {
        body: [
          'Stars come in colours: blue stars are the hottest, yellow ones like the Sun are in between, and red stars are the coolest. Colour is a thermometer for stars.',
          'Astronomers split starlight into a spectrum (a rainbow) and find dark lines where particular atoms absorb light. The pattern of lines sorts stars into classes O, B, A, F, G, K and M. The Sun is class G2.',
        ],
      },
      intermediate: {
        body: [
          'Most stars show continuous spectra crossed by absorption lines. The classes are defined by which lines are strong — ionised helium in O stars, neutral helium in B, hydrogen strongest in A, ionised calcium in cooler F and G stars, and titanium-oxide molecular bands in M stars — and they run from hottest to coolest.',
          'The sequence has been extended to cooler dwarfs of types L, T and Y. Each class is subdivided 0–9.',
        ],
      },
      advanced: {
        body: [
          'Line strengths depend mainly on the temperature of a star\'s outer gas; missing lines do not mean the element is missing. A luminosity class (I–V) added to the type separates giants from dwarfs at the same temperature.',
          'Measurement: types are assigned against standard stars, and tables give mean effective temperatures and colours for each type (e.g. Pecaut & Mamajek).',
        ],
      },
    },
    misconceptions: [
      { claim: 'Red stars are hotter because red means hot.', correction: 'In stars, red means relatively cool and blue means hot.' },
    ],
    prerequisites: ['blackbody-radiation'],
    related: ['hertzsprung-russell-diagram', 'atomic-energy-levels'],
    simulations: [],
    views: [{ label: 'Stars', route: '#/cosmic/stars' }, { label: 'Spectroscopy', route: '#/spectral/spectroscopy' }],
    terms: ['spectral-class', 'absorption-line'],
    sources: ['iau-oae-glossary', 'pecaut-mamajek-2013', 'atnf-spectral-classes', 'atnf-star-colour', 'atnf-spectra-types',
      'nasa-sun-facts'],
    keywords: ['spectrum', 'temperature', 'O B A F G K M', 'brown dwarf'],
  },
  {
    slug: 'hertzsprung-russell-diagram',
    title: 'The Hertzsprung–Russell diagram',
    aliases: ['H–R diagram', 'HR diagram', 'HRD', 'main sequence'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'stars', 'stellar-properties'],
    summary: 'A chart of star brightness against temperature; most stars lie on a diagonal band called the main sequence.',
    levels: {
      foundational: {
        body: [
          'The Hertzsprung–Russell (H–R) diagram plots how bright stars really are (luminosity — power given out) against how hot their surfaces are. By tradition, hotter stars are drawn on the left.',
          'Most stars, including the Sun, fall along a diagonal band called the main sequence. Others gather in groups: big, bright, cool giants at the top right, and small, dim, hot white dwarfs at the bottom left.',
        ],
      },
      intermediate: {
        body: [
          'Main-sequence stars are fusing hydrogen in their cores. Along it, mass sets the position: massive stars sit at the upper left, Sun-like stars midway and low-mass stars at the lower right.',
          'As stars use up core hydrogen they leave the main sequence, so the diagram is also a map of stellar life stages.',
        ],
      },
      advanced: {
        body: [
          'Luminosity, radius and effective temperature are linked by L = 4πR²σT_eff⁴, so at the same temperature a more luminous star is bigger. Star clusters, whose stars share an age, show a main-sequence turn-off that is used to date the cluster.',
          'Measurement: luminosity needs distance (e.g. Gaia distances) plus apparent brightness; temperature from colour or spectral type.',
        ],
      },
    },
    equations: [
      { expr: 'L = 4π R² σ T_eff⁴', name: 'Luminosity of a star', variables: [
        { symbol: 'L', meaning: 'luminosity (Sun: 3.828 × 10²⁶ W)', unit: 'W' }, { symbol: 'R', meaning: 'stellar radius', unit: 'm' },
        { symbol: 'σ', meaning: 'Stefan–Boltzmann constant', unit: 'W m⁻² K⁻⁴' }, { symbol: 'T_eff', meaning: 'effective temperature', unit: 'K' }],
        validity: 'Defines T_eff; treats the star as a spherical black-body emitter.' },
    ],
    misconceptions: [
      { claim: 'Stars move along the main sequence as they age.', correction: 'A star drifts only slightly within the band while fusing core hydrogen, then leaves the main sequence.' },
    ],
    prerequisites: ['stellar-spectral-classification'],
    related: ['stellar-nuclear-fusion', 'blackbody-radiation'],
    simulations: [],
    views: [{ label: 'Hertzsprung–Russell diagram', route: '#/cosmic/stars/hr' }],
    terms: ['main-sequence', 'luminosity'],
    sources: ['iau-oae-glossary', 'esa-gaia-hrd-2018', 'iau-2015-b3', 'gaia-edr3', 'atnf-hr-diagram', 'atnf-post-main-sequence',
      'atnf-star-clusters', 'atnf-spectral-classes', 'nssdc-sun-factsheet', 'nist-codata-stefan-boltzmann'],
    keywords: ['giant', 'white dwarf', 'main sequence', 'luminosity', 'Gaia'],
  },
  {
    slug: 'stellar-nuclear-fusion',
    title: 'Nuclear fusion in stars',
    aliases: ['fusion', 'proton–proton chain', 'pp chain', 'how the Sun shines'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'stars', 'stellar-evolution'],
    summary: 'Main-sequence stars like the Sun shine by fusing hydrogen into helium in their hot cores.',
    levels: {
      foundational: {
        body: [
          'Fusion is the joining of small atomic nuclei (cores of atoms) into bigger ones, releasing energy. Deep in the Sun’s core it is hot and dense enough for hydrogen nuclei to fuse into helium.',
          'The energy released slowly works its way out and leaves the surface as sunlight. Every sunbeam you feel started as fusion in the core.',
        ],
      },
      intermediate: {
        body: [
          'In Sun-like stars the main route is the proton–proton chain, which proceeds in three steps: two protons fuse to deuterium (with a positron and a neutrino), deuterium captures a proton to make helium-3, and two helium-3 nuclei make helium-4 and release two protons.',
          'The helium-4 nucleus has slightly less mass than the four protons that made it; the missing mass becomes energy (E = mc²). Each complete proton–proton cycle releases about 25 MeV.',
        ],
      },
      advanced: {
        body: [
          'Net reaction: 4 ¹H → ⁴He + 2e⁺ + 2ν_e. Protons are repelled by their charge, so fusion at core temperatures relies on quantum tunnelling through the Coulomb barrier. More massive stars run hotter cores and fuse mainly via the CNO cycle.',
          'Measurement: neutrino detectors observe solar neutrinos directly from the core; helioseismology probes the interior structure.',
        ],
      },
    },
    equations: [
      { expr: '4 ¹H → ⁴He + 2 e⁺ + 2 ν_e', name: 'Net proton–proton chain', variables: [
        { symbol: '¹H', meaning: 'hydrogen nucleus (proton)' }, { symbol: '⁴He', meaning: 'helium-4 nucleus' },
        { symbol: 'e⁺', meaning: 'positron' }, { symbol: 'ν_e', meaning: 'electron neutrino' }] },
      { expr: 'E = Δm · c²', name: 'Mass–energy', variables: [
        { symbol: 'Δm', meaning: 'mass lost in the reaction', unit: 'kg' }, { symbol: 'c', meaning: 'speed of light', unit: 'm/s' }, { symbol: 'E', meaning: 'energy released', unit: 'J' }] },
    ],
    misconceptions: [
      { claim: 'The Sun is burning like a fire.', correction: 'Burning is a chemical reaction; the Sun is powered by nuclear fusion, which is a nuclear reaction, not a chemical one.' },
    ],
    prerequisites: ['quantum-tunnelling'],
    related: ['hertzsprung-russell-diagram', 'radioactive-decay-and-half-life'],
    simulations: [],
    views: [{ label: 'Nuclei', route: '#/atomic/nuclei' }, { label: 'Plasma and the solar wind', route: '#/cosmic/plasma' }],
    terms: ['nuclear-fusion'],
    sources: ['nasa-msfc-solar-interior', 'atnf-main-sequence', 'hyperphysics-proton-proton', 'atnf-spectra-info',
      'nasa-sun-facts'],
    keywords: ['Sun', 'hydrogen', 'helium', 'neutrino', 'CNO', 'core'],
  },
  {
    slug: 'expanding-universe-hubble-law',
    title: 'The expanding universe and Hubble’s law',
    aliases: ['Hubble’s law', 'Hubble–Lemaître law', 'cosmic expansion', 'redshift', 'Hubble constant', 'Hubble tension'],
    discipline: 'astronomy',
    taxonomy: ['astronomy', 'cosmology', 'expanding-universe'],
    summary: 'Distant galaxies recede faster the farther away they are, because space itself is expanding.',
    levels: {
      foundational: {
        body: [
          'Light from distant galaxies is stretched to longer, redder wavelengths — it is redshifted. The farther the galaxy, the bigger the stretch.',
          'This tells us the universe is expanding: space itself is growing, so galaxies outside our own bound group move apart. Picture raisins in rising dough, each moving away from every other.',
        ],
      },
      intermediate: {
        body: [
          'Hubble’s law: recession speed is proportional to distance, v = H₀d. H₀ is the Hubble constant.',
          'Distances come from a ladder of methods: Cepheid variables, the main standard candle for nearby galaxies, then type Ia supernovae for more distant ones.',
        ],
      },
      advanced: {
        body: [
          'Redshift z is defined by 1 + z = λ_observed/λ_emitted. For an expanding universe 1 + z equals the ratio of the cosmic scale factor now to that at emission. v = H₀d holds for small z; at large z one must use the distance measures of a cosmological model (Hogg 1999).',
          'Validity: on scales large enough that the universe is close to uniform; nearby galaxies also have their own motions, and gravitationally bound systems do not expand.',
        ],
      },
    },
    equations: [
      { expr: 'v = H₀ · d', name: 'Hubble’s law', variables: [
        { symbol: 'v', meaning: 'recession velocity', unit: 'km/s' }, { symbol: 'H₀', meaning: 'Hubble constant', unit: 'km s⁻¹ Mpc⁻¹' },
        { symbol: 'd', meaning: 'proper distance', unit: 'Mpc' }], validity: 'Small redshift (z ≪ 1), beyond the local group.' },
      { expr: '1 + z = λ_obs / λ_emit', name: 'Redshift', variables: [
        { symbol: 'z', meaning: 'redshift', unit: '1' }, { symbol: 'λ_obs', meaning: 'observed wavelength', unit: 'm' }, { symbol: 'λ_emit', meaning: 'emitted wavelength', unit: 'm' }] },
    ],
    analogy: { text: 'Raisins in a rising loaf: every raisin sees all others moving away, faster for those farther away.', limits: 'The loaf has an edge and a centre and expands into an oven; the universe as far as we know has no centre or edge and does not expand “into” anything.' },
    misconceptions: [
      { claim: 'The Big Bang was an explosion at a point in space.', correction: 'It is not an explosion from a point: it has no centre, because all positions in the universe are equivalent.' },
      { claim: 'Galaxies, solar systems and atoms are all expanding.', correction: 'Bound systems, such as planets held to the Sun by gravity, do not expand with the universe.' },
    ],
    openQuestions: [
      'The “Hubble tension”: Riess et al. (2022) report H₀ = 73.04 ± 1.04 km/s/Mpc from Cepheid-calibrated supernovae, while Freedman (2021) finds 69.8 ± 0.6 (stat) ± 1.6 (sys) km/s/Mpc with the tip of the red giant branch, and the Planck CMB fit gives a lower value. Whether the difference is a measurement error or new physics is unresolved.',
      'The nature of dark energy, which makes the expansion accelerate, is unknown.',
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['blackbody-radiation'],
    simulations: [],
    views: [{ label: 'Expansion', route: '#/cosmic/universe' }, { label: 'Distance ladder', route: '#/cosmic/ladder' }, { label: 'CMB', route: '#/cosmic/cmb' }],
    terms: ['redshift', 'hubble-constant'],
    sources: ['hogg-1999', 'riess-2022', 'freedman-2021', 'planck-2018-vi', 'hyperphysics-hubble-law', 'hyperphysics-redshift',
      'wright-cosmology-tutorial-1', 'wright-cosmology-faq', 'wright-no-center', 'nasa-dark-matter', 'atnf-spectra-info'],
    keywords: ['Big Bang', 'redshift', 'distance ladder', 'dark energy', 'cosmology'],
  },
];
