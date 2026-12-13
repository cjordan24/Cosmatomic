import type { Concept } from '../schema';

/**
 * Physics concepts (T-B1). Text written for Voyager Ventures; see schema.ts for the authorship rules.
 * Numbers in the text come from the cited sources or from src/core/constants/constants.ts (CODATA/IAU).
 * μ₀ is quoted as 1/(ε₀c²) computed from the CODATA ε₀ and exact c in constants.ts.
 */

const MECH = ['physics', 'mechanics'];
const THERMO = ['physics', 'thermodynamics'];
const WAVES = ['physics', 'waves-optics'];
const EM = ['physics', 'electricity-magnetism'];
const MODERN = ['physics', 'modern-physics'];

export const CONCEPTS: Concept[] = [
  // ───────────────────────────── MECHANICS ─────────────────────────────
  {
    slug: 'newtons-laws-of-motion',
    title: 'Newton’s laws of motion',
    aliases: ['laws of motion', 'Newton’s three laws', 'F = ma'],
    discipline: 'physics',
    taxonomy: [...MECH, 'motion-forces'],
    summary: 'Three rules linking force and motion: objects keep their motion unless pushed, F = ma, and forces come in equal and opposite pairs.',
    levels: {
      foundational: {
        body: [
          'A force is a push or a pull. Newton’s first law says an object stays still, or keeps moving in a straight line at steady speed, unless an outside force acts on it. That is why passengers feel pushed forward when a bus suddenly brakes.',
          'The second law says a bigger net (total) force gives a bigger change in motion, and a heavier object needs more force for the same change. The third law says forces come in pairs: when you push on a wall, the wall pushes back on you just as hard.',
        ],
      },
      intermediate: {
        body: [
          'Newton’s laws hold in an inertial frame: a reference frame that is not itself accelerating. Inertia is the tendency of mass to resist changes in velocity.',
          'The second law applies to the net external force — the vector sum of all forces on the body. Acceleration is in the direction of the net force and proportional to its strength. The unit of force, the newton, is 1 kg·m/s².',
          'Third-law pairs act on different bodies, so they never cancel each other. The Earth pulls you down with your weight; you pull the Earth up with an equal force.',
        ],
        steps: ['Draw the body on its own.', 'Add every force acting on it (gravity, contact, tension, friction).', 'Add them as vectors to get the net force.', 'Divide by mass to get the acceleration.'],
      },
      advanced: {
        body: [
          'In its general form the second law is F = dp/dt, which reduces to F = ma when mass is constant. Combined with the third law it implies conservation of momentum for an isolated system.',
          'Validity: Newtonian mechanics holds in inertial frames, at speeds far below the speed of light and on scales where quantum effects are negligible. In rotating frames fictitious forces (centrifugal, Coriolis) must be added; near light speed special relativity replaces it; for atoms and electrons quantum mechanics does.',
        ],
      },
    },
    equations: [
      { expr: 'F_net = m·a', name: 'Second law (constant mass)', variables: [
        { symbol: 'F_net', meaning: 'net external force (vector sum)', unit: 'N' },
        { symbol: 'm', meaning: 'mass', unit: 'kg' },
        { symbol: 'a', meaning: 'acceleration', unit: 'm/s²' }],
        validity: 'Inertial frame, speeds ≪ c, constant mass.' },
      { expr: 'F_net = dp/dt', name: 'Second law (general)', variables: [
        { symbol: 'p', meaning: 'momentum m·v', unit: 'kg·m/s' },
        { symbol: 't', meaning: 'time', unit: 's' }] },
    ],
    analogy: { text: 'A shopping trolley: a full one is harder to start and stop than an empty one (more mass, more inertia).', limits: 'Wheel friction hides the first law in daily life; real trolleys slow down because of friction, not because motion “runs out”.' },
    misconceptions: [
      { claim: 'A moving object needs a force to keep moving.', correction: 'It needs a force only to change its velocity. Things slow down in daily life because friction and drag are forces.' },
      { claim: 'Action and reaction cancel, so nothing can move.', correction: 'The two forces act on different objects, so they do not cancel on either one.' },
    ],
    prerequisites: [],
    related: ['conservation-of-momentum', 'universal-gravitation', 'conservation-of-energy'],
    simulations: ['n-body'],
    views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }],
    terms: ['force', 'inertia', 'net-force'],
    sources: ['hyperphysics-newton', 'physinfo-forces', 'physinfo-newton-first-summary', 'physinfo-force-mass',
      'physinfo-action-reaction', 'physinfo-momentum', 'physinfo-momentum-conservation', 'nasa-stargaze-frames',
      'nasa-stargaze-newton', 'hyperphysics-gravity'],
    keywords: ['inertia', 'acceleration', 'force', 'mass', 'action reaction'],
  },
  {
    slug: 'conservation-of-energy',
    title: 'Conservation of energy',
    aliases: ['energy conservation', 'first law (mechanics)'],
    discipline: 'physics',
    taxonomy: [...MECH, 'energy-work'],
    summary: 'Energy is never created or destroyed; it only changes form or moves between objects. The total in an isolated system stays the same.',
    levels: {
      foundational: {
        body: [
          'Energy is the capacity for doing work: you must have energy to accomplish work. It comes in forms: kinetic energy (energy of motion), potential energy (stored energy, such as a raised weight) and thermal energy (heat).',
          'Energy is never made or destroyed; it only changes form. In a swinging pendulum, energy of height turns into energy of speed at the bottom and back again, while the total stays the same. Left alone, a swing slowly stops: its mechanical energy is not destroyed but dissipated as heat.',
        ],
      },
      intermediate: {
        body: [
          'Work is energy transferred by a force acting through a distance. Power is the rate of transfer (watts = joules per second).',
          'Conservative forces such as gravity do work that does not depend on the path, so they can be described by a potential energy. Non-conservative forces make mechanical energy dissipate (as heat), but the total energy is still conserved.',
        ],
      },
      advanced: {
        body: [
          'The total energy of an isolated system is constant. In thermodynamics this is the first law, ΔU = Q − W. In special relativity a body at rest has energy because it has mass (E = mc²), so mass is a form of energy.',
          'Validity: the law is exact for an isolated system. In general relativity energy conservation holds cleanly only in special cases; for an expanding universe, it depends on what you mean by energy. Measurement: heat is measured by calorimetry, from the temperature rise of water in a container.',
        ],
      },
    },
    equations: [
      { expr: 'KE = ½·m·v²', name: 'Kinetic energy', variables: [
        { symbol: 'm', meaning: 'mass', unit: 'kg' }, { symbol: 'v', meaning: 'speed', unit: 'm/s' }], validity: 'Speeds ≪ c.' },
      { expr: 'PE = m·g·h', name: 'Gravitational potential energy near a surface', variables: [
        { symbol: 'g', meaning: 'acceleration due to gravity', unit: 'm/s²' }, { symbol: 'h', meaning: 'height above a reference level', unit: 'm' }],
        validity: 'Heights small compared with the planet’s radius, so g is constant.' },
      { expr: 'ΔU = Q − W', name: 'First law of thermodynamics', variables: [
        { symbol: 'ΔU', meaning: 'change in internal energy', unit: 'J' },
        { symbol: 'Q', meaning: 'heat added to the system', unit: 'J' },
        { symbol: 'W', meaning: 'work done by the system', unit: 'J' }] },
    ],
    misconceptions: [
      { claim: 'Energy gets used up.', correction: 'It is converted, usually into thermal energy spread so thinly that it is hard to use again. The amount is unchanged.' },
    ],
    prerequisites: ['newtons-laws-of-motion'],
    related: ['second-law-of-thermodynamics', 'conservation-of-momentum'],
    simulations: [],
    views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }],
    terms: ['kinetic-energy', 'potential-energy', 'work-physics'],
    sources: ['hyperphysics-conservation', 'hyperphysics-work-energy-power', 'hyperphysics-kinetic-energy',
      'physinfo-energy-summary', 'physinfo-kinetic-energy-summary', 'physinfo-potential-energy-summary',
      'physinfo-energy-conservation-summary', 'hyperphysics-first-law', 'physinfo-mass-energy', 'physinfo-entropy', 'mtroyal-pendulum-energy-lesson', 'baez-weiss-energy-gr', 'hyperphysics-calorimetry'],
    keywords: ['kinetic', 'potential', 'work', 'power', 'joule'],
  },
  {
    slug: 'conservation-of-momentum',
    title: 'Conservation of momentum',
    aliases: ['momentum conservation', 'linear momentum'],
    discipline: 'physics',
    taxonomy: [...MECH, 'motion-forces'],
    summary: 'Momentum (mass × velocity) of an isolated system stays constant, which explains recoil, collisions and rockets.',
    levels: {
      foundational: {
        body: [
          'Momentum is the product of an object’s mass and its velocity. When objects only push on each other, their total momentum does not change.',
          'Stand on a skateboard and throw a heavy ball forward: you roll backward. The ball’s forward momentum is balanced by your backward momentum, so the total stays zero.',
        ],
      },
      intermediate: {
        body: [
          'Momentum is a vector. Internal forces between parts of a system come in third-law pairs, so they change the momenta of the parts by equal and opposite amounts and leave the total unchanged.',
          'In every collision momentum is conserved. Kinetic energy is conserved only in elastic collisions; in inelastic ones it decreases.',
        ],
      },
      advanced: {
        body: [
          'From F_net = dp/dt, if the net external force is zero, dp_total/dt = 0. More deeply, momentum conservation is treated as an absolute symmetry of nature.',
          'Validity: as far as we can tell, nothing in nature violates it.',
        ],
      },
    },
    equations: [
      { expr: 'p = m·v', name: 'Momentum', variables: [
        { symbol: 'p', meaning: 'momentum', unit: 'kg·m/s' }, { symbol: 'm', meaning: 'mass', unit: 'kg' }, { symbol: 'v', meaning: 'velocity', unit: 'm/s' }],
        validity: 'Speeds ≪ c (otherwise p = γmv).' },
      { expr: 'Σ p_before = Σ p_after', name: 'Conservation', variables: [{ symbol: 'Σ p', meaning: 'vector sum of momenta of all parts', unit: 'kg·m/s' }],
        validity: 'No net external force on the system.' },
    ],
    misconceptions: [
      { claim: 'A rocket needs air to push against.', correction: 'It pushes exhaust backward; the exhaust pushes the rocket forward. Momentum conservation works in vacuum.' },
    ],
    prerequisites: ['newtons-laws-of-motion'],
    related: ['conservation-of-energy'],
    simulations: ['n-body'],
    views: [{ label: 'Spacecraft and space systems', route: '#/engineering/space' }],
    terms: ['momentum'],
    sources: ['hyperphysics-conservation', 'hyperphysics-newton', 'physinfo-momentum-summary',
      'physinfo-momentum-conservation-summary', 'physinfo-momentum-energy', 'nasa-stargaze-momentum', 'physinfo-mass-energy',
      'physinfo-momentum-conservation'],
    keywords: ['collision', 'recoil', 'impulse', 'rocket'],
  },
  {
    slug: 'universal-gravitation',
    title: 'Newton’s law of universal gravitation',
    aliases: ['gravity', 'inverse-square law of gravity', 'gravitation'],
    discipline: 'physics',
    taxonomy: [...MECH, 'gravitation'],
    summary: 'Every two masses attract with a force proportional to both masses and to one over the square of their distance.',
    levels: {
      foundational: {
        body: [
          'Gravity is the attraction between any two objects that have mass (amount of matter). It is weak between everyday objects but huge for planets and stars.',
          'The same pull that makes an apple fall keeps the Moon circling the Earth. Twice the distance gives one quarter of the pull.',
        ],
      },
      intermediate: {
        body: [
          'The force is always attractive and acts along the line joining the two centres. Outside a spherical body, it acts as if all the mass were at the centre.',
          'Weight is the gravitational force on you; mass is how much matter you have. Your mass is the same on the Moon; your weight is less.',
        ],
      },
      advanced: {
        body: [
          'G = 6.674 30 × 10⁻¹¹ m³ kg⁻¹ s⁻² (CODATA 2018), with an uncertainty of ± 0.000 15 × 10⁻¹¹. Planetary ephemerides list the product GM for each planet rather than its mass (e.g. GM⊕ = 3.986 004 × 10¹⁴ m³/s², JPL DE440). Validity: Newton\'s law is the limit of general relativity when fields are weak and speeds are small.',
          'General relativity replaces Newton’s theory as the most complete theory of gravitation; it predicted the bending of light, confirmed in 1919.',
          'Measurement: G was first measured by Cavendish with a torsion balance, from the slight twist of a suspended dumbbell.',
        ],
      },
    },
    equations: [
      { expr: 'F = G·m₁·m₂ / r²', name: 'Newton’s law of gravitation', variables: [
        { symbol: 'F', meaning: 'magnitude of the attractive force', unit: 'N' },
        { symbol: 'G', meaning: 'Newtonian constant of gravitation', unit: 'm³ kg⁻¹ s⁻²' },
        { symbol: 'm₁, m₂', meaning: 'the two masses', unit: 'kg' },
        { symbol: 'r', meaning: 'distance between centres', unit: 'm' }],
        validity: 'Point masses, or bodies whose pull can be treated as if their mass were concentrated at the centre.' },
    ],
    misconceptions: [
      { claim: 'There is no gravity on the International Space Station.', correction: 'Gravity still acts there: it keeps the station, and everyone in it, moving in orbit, so none of it is felt inside.' },
      { claim: 'Heavier objects fall faster.', correction: 'Without air resistance all objects fall with the same acceleration; the larger force on a heavier object is matched by its larger inertia.' },
    ],
    openQuestions: ['Galaxy outskirts rotate too fast for Kepler’s law; this is attributed to invisible “dark matter”, still under study (see the Dark matter or modified gravity view).'],
    prerequisites: ['newtons-laws-of-motion'],
    related: ['keplers-laws-of-planetary-motion', 'orbital-and-escape-velocity'],
    simulations: ['n-body'],
    views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }, { label: 'Dark matter or modified gravity', route: '#/cosmic/models' }],
    terms: ['gravitational-constant'],
    sources: ['moulton-1914', 'physinfo-gravitation-summary', 'hyperphysics-mass-weight', 'nasa-stargaze-gravity',
      'nasa-stargaze-mass', 'jpl-astrodynamic-parameters', 'physinfo-general-relativity', 'hyperphysics-gravity', 'aarhus-fedorov-newtonian-limit'],
    keywords: ['weight', 'mass', 'inverse square', 'G'],
  },

  // ─────────────────────────── THERMODYNAMICS ───────────────────────────
  {
    slug: 'ideal-gas-law',
    title: 'Ideal gas law',
    aliases: ['PV = nRT', 'gas laws', 'Boyle’s law', 'Charles’s law', 'equation of state of a gas'],
    discipline: 'physics',
    taxonomy: [...THERMO, 'gas-laws'],
    summary: 'For many gases, pressure × volume is proportional to the amount of gas × absolute temperature: PV = nRT.',
    levels: {
      foundational: {
        body: [
          'A gas is made of tiny particles flying about and hitting the walls of their container. Pressure is the push of those hits on each square metre of wall.',
          'Squeeze a gas into less space at the same temperature and its pressure rises. Heat it and the molecules move faster: temperature is proportional to their average kinetic energy.',
        ],
      },
      intermediate: {
        body: [
          'Boyle’s law (fixed temperature): pressure is inversely proportional to volume. Charles’s law (fixed pressure): volume is proportional to absolute temperature. Both are special cases of PV = nRT.',
          'Temperatures must be absolute (kelvin) and pressures absolute (not gauge). The amount of gas can be counted in moles (n) or molecules (N).',
        ],
        steps: ['Convert temperature to kelvin.', 'Use absolute pressure.', 'Hold the quantities that are fixed; the rest must change together, e.g. P₁V₁ = P₂V₂ when temperature is constant.'],
      },
      advanced: {
        body: [
          'Kinetic theory treats molecules as small particles in random motion with elastic collisions; with PV = NkT it gives a mean kinetic energy per molecule of (3/2)kT.',
          'Validity: the ideal law works well for dilute gases; real gases depart from it because molecules have size and attract each other. Equations such as van der Waals or reference equations of state are used there.',
          'Measurement: most pressure gauges read gauge pressure, which must be converted to absolute pressure for the gas law.',
        ],
      },
    },
    equations: [
      { expr: 'P·V = n·R·T', name: 'Ideal gas law (molar form)', variables: [
        { symbol: 'P', meaning: 'absolute pressure', unit: 'Pa' },
        { symbol: 'V', meaning: 'volume', unit: 'm³' },
        { symbol: 'n', meaning: 'amount of gas', unit: 'mol' },
        { symbol: 'R', meaning: 'molar gas constant, 8.3145 J/(mol·K) (= N_A·k_B)', unit: 'J mol⁻¹ K⁻¹' },
        { symbol: 'T', meaning: 'absolute temperature', unit: 'K' }],
        validity: 'Dilute (low-density) gases.' },
      { expr: 'P·V = N·k_B·T', name: 'Ideal gas law (molecular form)', variables: [
        { symbol: 'N', meaning: 'number of molecules', unit: '1' },
        { symbol: 'k_B', meaning: 'Boltzmann constant, 1.380 649 × 10⁻²³ J/K (exact)', unit: 'J/K' }] },
    ],
    analogy: { text: 'Balls bouncing in a box: more balls, faster balls or a smaller box all mean more hits on the walls.', limits: 'Real molecules have size and attract each other; the simple picture ignores both, so it works best for dilute gases.' },
    misconceptions: [
      { claim: 'Doubling the temperature from 10 °C to 20 °C doubles the pressure.', correction: 'Only kelvin temperatures are proportional: 283 K → 293 K is a rise of about 3.5 %.' },
    ],
    prerequisites: [],
    related: ['second-law-of-thermodynamics', 'mole-and-avogadro-constant'],
    simulations: ['ideal-gas'],
    views: [{ label: 'Phases', route: '#/atomic/phases' }],
    terms: ['pressure', 'absolute-temperature', 'kelvin'],
    sources: ['hyperphysics-ideal-gas', 'physinfo-gas-laws-summary', 'physinfo-kmt', 'physinfo-kmt-summary',
      'hyperphysics-van-der-waals', 'nist-codata-boltzmann'],
    keywords: ['pressure', 'volume', 'temperature', 'kinetic theory', 'piston', 'Boyle', 'Charles'],
  },
  {
    slug: 'second-law-of-thermodynamics',
    title: 'Second law of thermodynamics and entropy',
    aliases: ['entropy', 'second law', 'arrow of time'],
    discipline: 'physics',
    taxonomy: [...THERMO, 'laws-of-thermodynamics'],
    summary: 'Heat flows on its own only from hot to cold, no engine turns all heat into work, and an isolated system moves toward higher entropy.',
    levels: {
      foundational: {
        body: [
          'Heat (energy moving because of a temperature difference) flows by itself only from hot things to cold things. A hot object touching a cold one cools while the cold one warms; the reverse never happens on its own.',
          'A fridge can move heat from cold to hot, but only if work is done to drive that flow. Entropy is linked to how disordered a system is, and an isolated system moves toward higher entropy.',
        ],
      },
      intermediate: {
        body: [
          'Kelvin–Planck statement: no cyclic engine can take heat from a hot reservoir and turn all of it into work. Clausius statement: heat cannot flow from a colder body to a warmer one without work being done.',
          'The two statements are equivalent. They limit the efficiency of every heat engine to the Carnot value, which depends only on the hot and cold temperatures.',
        ],
      },
      advanced: {
        body: [
          'For a reversible transfer dS = δQ/T. Reversible processes involve no change in entropy, and all real physical processes involve some increase in entropy. Statistically, S = k_B ln Ω, where Ω is the number of microscopic arrangements consistent with the macroscopic state.',
          'Validity: a statistical law; for macroscopic systems violations are so improbable they are never seen, but for very small systems over short times fluctuations can briefly lower entropy.',
        ],
      },
    },
    equations: [
      { expr: 'η_max = 1 − T_c / T_h', name: 'Carnot efficiency', variables: [
        { symbol: 'η_max', meaning: 'maximum fraction of heat convertible to work', unit: '1' },
        { symbol: 'T_c', meaning: 'cold reservoir temperature', unit: 'K' },
        { symbol: 'T_h', meaning: 'hot reservoir temperature', unit: 'K' }], validity: 'Reversible engine between two reservoirs.' },
      { expr: 'S = k_B · ln Ω', name: 'Boltzmann entropy', variables: [
        { symbol: 'S', meaning: 'entropy', unit: 'J/K' }, { symbol: 'k_B', meaning: 'Boltzmann constant', unit: 'J/K' },
        { symbol: 'Ω', meaning: 'number of microstates', unit: '1' }] },
    ],
    misconceptions: [
      { claim: 'Living things break the second law by creating order.', correction: 'They are not isolated; their entropy can fall as long as the entropy of the rest of the universe rises by more.' },
      { claim: 'Entropy simply means disorder.', correction: '“Disorder” is only one of several descriptions of entropy. Entropy counts the microscopic states that correspond to a system’s macroscopic state.' },
    ],
    openQuestions: ['Explaining why the early universe had such low entropy, the source of the arrow of time, is often called a central problem in physics, though some doubt it needs explaining.'],
    prerequisites: ['conservation-of-energy'],
    related: ['ideal-gas-law', 'blackbody-radiation', 'heat-engine-efficiency'],
    simulations: [],
    views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }],
    terms: ['entropy', 'heat'],
    sources: ['hyperphysics-second-law', 'carnot-1824', 'physinfo-entropy', 'hyperphysics-carnot-cycle', 'physinfo-engines',
      'nist-codata-boltzmann', 'nexus-physics-second-law', 'nexus-physics-bio-second-law', 'sep-time-thermo'],
    keywords: ['heat engine', 'refrigerator', 'Carnot', 'Clausius', 'Kelvin'],
  },
  {
    slug: 'blackbody-radiation',
    title: 'Black-body (thermal) radiation',
    aliases: ['thermal radiation', 'Planck’s law', 'Wien’s law', 'Stefan–Boltzmann law', 'blackbody'],
    discipline: 'physics',
    taxonomy: [...THERMO, 'heat-temperature'],
    summary: 'A black body’s glow depends on its temperature: hotter means more energy radiated and a peak at shorter, bluer wavelengths.',
    levels: {
      foundational: {
        body: [
          'Warm objects give off thermal radiation: electromagnetic waves that carry energy away. Cool objects such as people glow in infrared, which our eyes cannot see. Heated to about 900–1000 K, an object starts to glow a dull red.',
          'A black body is an ideal object that absorbs all light falling on it. It is also a perfect emitter.',
        ],
      },
      intermediate: {
        body: [
          'Wien’s displacement law: the wavelength of peak emission is inversely proportional to temperature. Stefan–Boltzmann law: the total power radiated per square metre grows as T⁴.',
          'A good absorber of radiation is also a good emitter; the same emissivity describes both.',
        ],
      },
      advanced: {
        body: [
          'Planck’s law gives the spectrum of a black body; Planck derived it by assuming the radiation’s energy comes in quanta hν.',
          'Validity: real surfaces emit a fraction ε (emissivity, between 0 and 1) of the black-body value. The cosmic microwave background has a perfect black-body spectrum, at about 2.725 K.',
          'Measurement: the wavelength where an object’s spectrum peaks gives its temperature through Wien’s law; this is how star temperatures are found.',
        ],
      },
    },
    equations: [
      { expr: 'λ_max · T = b', name: 'Wien’s displacement law', variables: [
        { symbol: 'λ_max', meaning: 'wavelength of peak spectral radiance', unit: 'm' },
        { symbol: 'T', meaning: 'absolute temperature', unit: 'K' },
        { symbol: 'b', meaning: 'Wien’s displacement constant', unit: 'm·K' }] },
      { expr: 'j = σ · T⁴', name: 'Stefan–Boltzmann law', variables: [
        { symbol: 'j', meaning: 'power radiated per unit area', unit: 'W/m²' },
        { symbol: 'σ', meaning: 'Stefan–Boltzmann constant', unit: 'W m⁻² K⁻⁴' }], validity: 'Ideal black body; real surfaces need the emissivity ε (ε = 1 for an ideal radiator).' },
    ],
    misconceptions: [
      { claim: 'Black bodies look black.', correction: 'Only when cool: from about 900–1000 K it glows a visible dull red. A hot black body glows; the Sun is close to a black body.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['photoelectric-effect', 'stellar-spectral-classification'],
    simulations: [],
    views: [{ label: 'Thermal radiation', route: '#/spectral/thermal' }, { label: 'CMB', route: '#/cosmic/cmb' }],
    terms: ['black-body', 'emissivity'],
    sources: ['planck-1914', 'nasa-glossary', 'fixsen-2009', 'hyperphysics-blackbody', 'hyperphysics-wien',
      'hyperphysics-stefan', 'hyperphysics-good-absorber', 'hyperphysics-radiation-curves', 'nasa-ems-infrared'],
    keywords: ['Planck', 'Wien', 'Stefan', 'Boltzmann', 'infrared', 'glow', 'colour temperature'],
  },

  // ─────────────────────────── WAVES AND OPTICS ───────────────────────────
  {
    slug: 'wave-speed-frequency-wavelength',
    title: 'Waves: speed, frequency and wavelength',
    aliases: ['wave equation v = fλ', 'wave properties', 'wavelength', 'frequency', 'transverse and longitudinal waves'],
    discipline: 'physics',
    taxonomy: [...WAVES, 'wave-properties'],
    summary: 'A wave carries energy without carrying matter along; its speed equals frequency × wavelength.',
    levels: {
      foundational: {
        body: [
          'A wave is a travelling disturbance that carries energy from place to place without carrying the material with it. Drop a stone in a pond: the ripples spread out, but a floating leaf only bobs up and down.',
          'Wavelength is the distance from one crest to the next. Frequency is how many crests pass each second (hertz). Multiply them and you get the wave’s speed.',
        ],
      },
      intermediate: {
        body: [
          'Transverse waves (ripples, waves on a string) vibrate across the direction of travel; longitudinal waves (sound in air) vibrate along it.',
          'The speed is set by the medium. When light enters a new medium its frequency stays the same and its wavelength changes. Amplitude (the size of the vibration) sets the energy carried, not the speed.',
          'Waves add where they overlap (superposition), producing interference, standing waves and beats.',
        ],
      },
      advanced: {
        body: [
          'A sinusoidal travelling wave has wave number k = 2π/λ and angular frequency ω = 2πf, and v = fλ. It solves the wave equation, in which v is the phase velocity.',
          'For a string, v = √(T/μ) (tension over linear density). In dispersive media the speed depends on wavelength: long ocean waves, for example, travel faster than shorter ones.',
        ],
      },
    },
    equations: [
      { expr: 'v = f · λ', name: 'Wave relation', variables: [
        { symbol: 'v', meaning: 'wave (phase) speed', unit: 'm/s' }, { symbol: 'f', meaning: 'frequency', unit: 'Hz' }, { symbol: 'λ', meaning: 'wavelength', unit: 'm' }] },
      { expr: 'T = 1/f, k = 2π/λ, ω = 2πf', name: 'Related quantities', variables: [
        { symbol: 'T', meaning: 'period', unit: 's' }, { symbol: 'k', meaning: 'wave number', unit: 'rad/m' }, { symbol: 'ω', meaning: 'angular frequency', unit: 'rad/s' }] },
      { expr: 'v = √(T_s / μ)', name: 'Waves on a string', variables: [
        { symbol: 'T_s', meaning: 'string tension', unit: 'N' }, { symbol: 'μ', meaning: 'mass per unit length', unit: 'kg/m' }], validity: 'Ideal flexible string, small amplitudes.' },
    ],
    analogy: { text: 'A stadium “Mexican wave”: the wave goes round the stadium, but each person only stands up and sits down.', limits: 'People react to neighbours by choice; a wave on a string follows from Newton’s second law applied to each bit of string.' },
    misconceptions: [
      { claim: 'Higher-frequency sound travels faster.', correction: 'In air all audible frequencies travel at essentially the same speed; higher frequency means shorter wavelength.' },
    ],
    prerequisites: [],
    related: ['refraction-and-snells-law', 'electromagnetic-spectrum'],
    simulations: ['wave-lab'],
    views: [{ label: 'Wave laboratory', route: '#/spectral/lab' }, { label: 'Acoustics', route: '#/spectral/acoustics' }],
    terms: ['wavelength', 'frequency', 'amplitude'],
    sources: ['hyperphysics-wave-relation', 'rayleigh-1894-vol1', 'nasa-ems-anatomy', 'hyperphysics-wave-motion',
      'hyperphysics-transverse-longitudinal', 'hyperphysics-wave-equation', 'hyperphysics-string-waves',
      'hyperphysics-sound-speed', 'hyperphysics-sound-interference', 'hyperphysics-sound-intensity', 'hyperphysics-ocean-waves',
      'hyperphysics-refraction'],
    keywords: ['hertz', 'crest', 'trough', 'interference', 'superposition', 'standing wave'],
  },
  {
    slug: 'refraction-and-snells-law',
    title: 'Refraction and Snell’s law',
    aliases: ['Snell’s law', 'refractive index', 'index of refraction', 'bending of light'],
    discipline: 'physics',
    taxonomy: [...WAVES, 'light-optics'],
    summary: 'Light bends when it crosses into a material where it travels at a different speed; Snell’s law gives the angle.',
    levels: {
      foundational: {
        body: [
          'Refraction is the bending of light as it passes from one material into another, because light travels at different speeds in them. A straw in a glass of water looks broken at the surface for this reason.',
          'Light slows down in water and glass. Going from air into water it bends toward the normal (an imaginary line at right angles to the surface).',
        ],
      },
      intermediate: {
        body: [
          'The refractive index n of a material is the speed of light in vacuum divided by its speed in the material: n = c/v. Sample values: vacuum 1.000, water 4/3, diamond 2.417.',
          'Entering a slower (higher-index) material, light bends toward the normal. Leaving a dense material at a steep enough angle, light cannot get out at all — total internal reflection, used in optical fibres.',
          'Because n depends slightly on wavelength (dispersion), prisms split white light into colours.',
        ],
      },
      advanced: {
        body: [
          'Snell’s law n₁ sin θ₁ = n₂ sin θ₂ can be derived from Fermat’s principle of least time or from the Fresnel equations. The critical angle is θ_c = arcsin(n₂/n₁) for n₁ > n₂.',
          'Validity: diffraction must be included when features are comparable in size to the wavelength. An index can be measured from the critical angle for total internal reflection.',
        ],
      },
    },
    equations: [
      { expr: 'n = c / v', name: 'Refractive index', variables: [
        { symbol: 'n', meaning: 'refractive index', unit: '1' }, { symbol: 'c', meaning: 'speed of light in vacuum, 299 792 458 m/s (exact)', unit: 'm/s' }, { symbol: 'v', meaning: 'speed of light in the medium', unit: 'm/s' }] },
      { expr: 'n₁ · sin θ₁ = n₂ · sin θ₂', name: 'Snell’s law', variables: [
        { symbol: 'n₁, n₂', meaning: 'indices of the first and second media', unit: '1' },
        { symbol: 'θ₁, θ₂', meaning: 'angles from the normal, incident and refracted', unit: 'rad' }],
        validity: 'Isotropic materials; in birefringent crystals one of the two refracted rays does not obey Snell’s law.' },
    ],
    misconceptions: [
      { claim: 'Light bends because it hits the surface at an angle and “slips”.', correction: 'Bending follows from the change of speed as light enters the new medium.' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength'],
    related: ['electromagnetic-spectrum'],
    simulations: ['geometric-optics'],
    views: [{ label: 'Ray optics', route: '#/spectral/optics' }, { label: 'Wave optics', route: '#/spectral/waveoptics' }],
    terms: ['refractive-index', 'total-internal-reflection'],
    sources: ['hyperphysics-refraction', 'southall-1910', 'huygens-1912', 'hyperphysics-refraction-water',
      'hyperphysics-total-internal-reflection', 'hyperphysics-dispersion', 'hyperphysics-fermat', 'physics-info-refraction',
      'nasa-ems-behaviors', 'nasa-glossary'],
    keywords: ['lens', 'prism', 'dispersion', 'optical fibre', 'critical angle'],
  },
  {
    slug: 'electromagnetic-spectrum',
    title: 'The electromagnetic spectrum',
    aliases: ['EM spectrum', 'electromagnetic radiation', 'light spectrum'],
    discipline: 'physics',
    taxonomy: [...WAVES, 'electromagnetic-spectrum'],
    summary: 'Radio, microwaves, infrared, visible light, ultraviolet, X-rays and gamma rays are all the same kind of wave at different wavelengths.',
    levels: {
      foundational: {
        body: [
          'Visible light is one member of a family of electromagnetic waves — waves of electric and magnetic fields that can travel through the vacuum of space. The family runs from long radio waves through microwaves, infrared, visible light and ultraviolet to X-rays and gamma rays.',
          'They are one phenomenon, described by wavelength, frequency or energy. A radio, a microwave oven and an X-ray machine each use a different portion of the same electromagnetic spectrum.',
        ],
      },
      intermediate: {
        body: [
          'Shorter wavelength means higher frequency and more energy per photon. That is why gamma rays, X-rays and some ultraviolet are “ionizing”: they can knock electrons out of atoms and damage cells.',
          'Earth’s atmosphere blocks much of the spectrum, which is why X-ray and much infrared astronomy is done from space.',
        ],
      },
      advanced: {
        body: [
          'In vacuum all electromagnetic waves travel at c = 299 792 458 m/s (exact by definition of the metre). Each photon carries E = hf.',
          'Band boundaries are conventions: gamma rays, for example, are usually taken as light above about 500 keV.',
        ],
      },
    },
    equations: [
      { expr: 'c = f · λ', name: 'Waves in vacuum', variables: [
        { symbol: 'c', meaning: 'speed of light in vacuum', unit: 'm/s' }, { symbol: 'f', meaning: 'frequency', unit: 'Hz' }, { symbol: 'λ', meaning: 'wavelength', unit: 'm' }] },
      { expr: 'E = h · f', name: 'Photon energy', variables: [
        { symbol: 'E', meaning: 'energy of one photon', unit: 'J' }, { symbol: 'h', meaning: 'Planck constant, 6.626 070 15 × 10⁻³⁴ J·s (exact)', unit: 'J·s' }] },
    ],
    misconceptions: [
      { claim: 'Radio waves and light are different things.', correction: 'They are the same phenomenon at different wavelengths.' },
      { claim: 'All “radiation” is radioactive and dangerous.', correction: 'Radiation just means energy moving through space as electromagnetic waves or moving particles. Only high-energy radiation (gamma rays, X-rays, some ultraviolet) is ionizing and can knock electrons out of atoms.' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength'],
    related: ['blackbody-radiation', 'photoelectric-effect', 'refraction-and-snells-law'],
    simulations: ['wave-lab'],
    views: [{ label: 'Spectrum atlas', route: '#/spectral' }, { label: 'Light and atmosphere', route: '#/spectral/atmosphere' }],
    terms: ['photon', 'ionising-radiation'],
    sources: ['nasa-tour-ems', 'nasa-ems-intro', 'nasa-ems-anatomy', 'nasa-ems-xrays', 'nasa-glossary', 'nist-codata-c',
      'nist-codata-h', 'hyperphysics-traveling-wave', 'physics-info-space-time'],
    keywords: ['radio', 'microwave', 'infrared', 'visible', 'ultraviolet', 'x-ray', 'gamma'],
  },

  // ─────────────────────── ELECTRICITY AND MAGNETISM ───────────────────────
  {
    slug: 'electric-charge-and-coulombs-law',
    title: 'Electric charge and Coulomb’s law',
    aliases: ['Coulomb’s law', 'electrostatic force', 'static electricity'],
    discipline: 'physics',
    taxonomy: [...EM, 'electrostatics'],
    summary: 'Like charges repel, unlike charges attract, with a force that falls off as one over distance squared.',
    levels: {
      foundational: {
        body: [
          'Electric charge is a property of particles: protons are positive, electrons negative. Like charges push apart; opposite charges pull together.',
          'Rub amber with fur and electrons move from the fur onto the amber. Now the amber is negatively charged and the fur has an equal positive charge.',
        ],
      },
      intermediate: {
        body: [
          'Charge is conserved, and it comes in discrete multiples of the electron charge. Conductors (metals) let charges move freely; insulators (plastic, rubber) do not.',
          'The force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation.',
        ],
      },
      advanced: {
        body: [
          'In vacuum F = q₁q₂/(4πε₀r²). In a material, ε₀ is replaced by the permittivity ε, which weakens the force (water strongly so).',
          'Validity: Coulomb’s law is stated for charges at rest. Coulomb made the first precise measurement of the force between two charges in 1788.',
        ],
      },
    },
    equations: [
      { expr: 'F = q₁·q₂ / (4π·ε₀·r²)', name: 'Coulomb’s law', variables: [
        { symbol: 'F', meaning: 'force (positive = repulsive)', unit: 'N' },
        { symbol: 'q₁, q₂', meaning: 'charges', unit: 'C' },
        { symbol: 'ε₀', meaning: 'vacuum permittivity, 8.854 187 8188 × 10⁻¹² F/m', unit: 'F/m' },
        { symbol: 'r', meaning: 'separation', unit: 'm' }], validity: 'Point charges at rest; replace ε₀ by ε in a uniform medium.' },
    ],
    misconceptions: [
      { claim: 'Rubbing creates charge.', correction: 'It moves existing charge (electrons) from one object to the other; the total stays the same.' },
    ],
    prerequisites: [],
    related: ['electric-field', 'current-voltage-resistance'],
    simulations: [],
    views: [{ label: 'Electric fields', route: '#/spectral/fields' }],
    terms: ['electric-charge', 'elementary-charge', 'conductor-insulator'],
    sources: ['ellingson-2018-vol1', 'codata-2018', 'utexas-fitzpatrick-charge-history', 'utexas-fitzpatrick-coulomb',
      'utexas-fitzpatrick-dielectrics', 'hyperphysics-coulomb', 'nist-codata-epsilon0', 'kuphaldt-dc-ch1',
      'hyperphysics-charge-carriers', 'utexas-fitzpatrick-em-coulomb'],
    keywords: ['static', 'electron', 'proton', 'repel', 'attract', 'permittivity'],
  },
  {
    slug: 'electric-field',
    title: 'Electric field',
    aliases: ['E-field', 'field lines'],
    discipline: 'physics',
    taxonomy: [...EM, 'electrostatics'],
    summary: 'The electric field at a point is the force a small positive test charge would feel there, per unit charge.',
    levels: {
      foundational: {
        body: [
          'At every point in space around a charge, the electric field is the force a test charge would feel there, divided by its charge. We draw it with field lines that point the way a positive charge would be pushed.',
        ],
      },
      intermediate: {
        body: [
          'Field strength E = F/q (newtons per coulomb, the same as volts per metre). Field lines leave positive charges and end on negative ones; they are closer together where the field is stronger.',
          'The voltage (potential difference) between two points equals the work per unit charge to move a charge between them; in a uniform field V = E·d.',
        ],
      },
      advanced: {
        body: [
          'Fields add as vectors (superposition). For a point charge E = q/(4πε₀r²), radially outward for q > 0. Gauss’s law ∮E·dA = Q_enc/ε₀ relates the flux through a closed surface to the enclosed charge.',
          'Validity: electrostatics; when fields change in time they are coupled to magnetic fields (Maxwell’s equations).',
        ],
      },
    },
    equations: [
      { expr: 'E = F / q', name: 'Definition', variables: [
        { symbol: 'E', meaning: 'electric field', unit: 'N/C = V/m' }, { symbol: 'F', meaning: 'force on the test charge', unit: 'N' }, { symbol: 'q', meaning: 'small positive test charge', unit: 'C' }] },
      { expr: 'V = E · d', name: 'Uniform field', variables: [
        { symbol: 'V', meaning: 'potential difference', unit: 'V' }, { symbol: 'd', meaning: 'displacement along the field', unit: 'm' }], validity: 'Uses the average field over the distance d.' },
    ],
    misconceptions: [
      { claim: 'Field lines are real strings or paths that charges follow.', correction: 'They are a way to draw the field: the field direction is tangent to the lines, and close spacing shows a strong field.' },
    ],
    prerequisites: ['electric-charge-and-coulombs-law'],
    related: ['magnetic-field-of-a-current', 'rc-circuit-time-constant'],
    simulations: [],
    views: [{ label: 'Electric fields', route: '#/spectral/fields' }],
    terms: ['electric-field-strength', 'voltage'],
    sources: ['hyperphysics-electric-field', 'ellingson-2018-vol1', 'utexas-fitzpatrick-electric-field',
      'utexas-fitzpatrick-potential', 'utexas-fitzpatrick-potential-field', 'utexas-fitzpatrick-maxwell',
      'fitzpatrick-316-field-lines', 'fitzpatrick-316-gauss-law', 'physics-info-electric-potential'],
    keywords: ['field lines', 'Gauss', 'potential', 'volt per metre'],
  },
  {
    slug: 'current-voltage-resistance',
    title: 'Current, voltage, resistance and Ohm’s law',
    aliases: ['Ohm’s law', 'V = IR', 'electric current', 'resistance', 'potential difference'],
    discipline: 'physics',
    taxonomy: [...EM, 'electric-circuits'],
    summary: 'For many conductors, current is directly proportional to the applied voltage, and the ratio of voltage to current is called the resistance.',
    levels: {
      foundational: {
        body: [
          'Electric current is the rate at which charge flows past a point, measured in amperes (amps). Voltage, measured in volts, is the available energy per unit charge that drives the electric current around a closed circuit. Resistance, in ohms, is defined as the ratio of the voltage applied to the electric current that flows through it.',
          'For an ordinary (ohmic) resistor, more voltage across it means proportionally more current.',
        ],
      },
      intermediate: {
        body: [
          'Ohm’s law: for many conductors the current is proportional to the applied voltage, I = V/R. Materials for which V/I stays constant over a wide voltage range are called ohmic. A p-n junction diode conducts current in the forward direction but not in the reverse direction.',
          'For a resistor in a DC circuit the power is the product of applied voltage and current, P = V·I. Electric power is the rate at which electrical energy is converted to some other form, for example heat.',
          'The voltage drives the electric current around a closed circuit. In a metal wire the moving charges are electrons; by convention current is drawn as if positive charges moved, from high voltage to low (from + to − through the external circuit), opposite to the electrons.',
        ],
      },
      advanced: {
        body: [
          'Microscopically, Ohm\'s law depends on the drift velocity of charges being proportional to the electric field in the conductor; conductivity is σ = 1/ρ. Resistance of a uniform wire carrying direct current is R = ρL/A. Electron drift speeds in wires are small, of the order of millimetres per second, while the electrical signal travels along the wire at a speed of the order of the speed of light.',
          'Ohm\'s law holds for many conductors, and a material is called ohmic if the ratio of voltage to current is constant over a wide range of voltages. The resistance of a conductor such as a copper wire increases with temperature, as shown by experiment. A voltmeter is connected in parallel and must have very high resistance, and an ammeter is connected in series and must have very low resistance, so neither appreciably changes the circuit.',
        ],
      },
    },
    equations: [
      { expr: 'V = I · R', name: 'Ohm’s law', variables: [
        { symbol: 'V', meaning: 'potential difference across the component', unit: 'V' },
        { symbol: 'I', meaning: 'current', unit: 'A' },
        { symbol: 'R', meaning: 'resistance', unit: 'Ω' }], validity: 'Ohmic materials, where the ratio of voltage to current is constant over a wide range of voltages.' },
      { expr: 'P = V · I', name: 'Electrical power', variables: [
        { symbol: 'P', meaning: 'power', unit: 'W' }, { symbol: 'V', meaning: 'potential difference across the component', unit: 'V' },
        { symbol: 'I', meaning: 'current', unit: 'A' }], validity: 'A resistor in a DC circuit; also for AC if V and I are rms values.' },
      { expr: 'R = ρ · L / A', name: 'Resistance of a uniform conductor', variables: [
        { symbol: 'ρ', meaning: 'resistivity', unit: 'Ω·m' }, { symbol: 'L', meaning: 'length', unit: 'm' }, { symbol: 'A', meaning: 'cross-sectional area', unit: 'm²' }] },
    ],
    analogy: { text: 'Water in pipes: voltage is like pressure difference, current like flow rate, resistance like a narrow section of pipe.', limits: 'Water flow in a pipe and electric current in a wire are physically very different, so the analogy breaks down at some point. It leaves out the magnetic field around every current-carrying wire and the energy that field holds. In copper the charge carriers are the mobile electrons, and copper provides about one free electron per atom to conduction.' },
    misconceptions: [
      { claim: 'Current is used up as it goes round a circuit.', correction: 'The current is the same in any cross-section of the circuit, because no charge is lost during the flow around the circuit.' },
      { claim: 'Electrons rush from the battery to the bulb at the speed of light.', correction: 'Electrons drift slowly, millimetres per second for ordinary currents. What travels at about the speed of light is the electrical signal, which is why a lamp lights as soon as the switch is flipped.' },
      { claim: 'Conventional current is “wrong”.', correction: 'It is a consistent convention that most references follow: in common applications, treating current as positive charge moving one way or negative charge moving the other gives identical results. (The Hall effect is an exception: its voltage has opposite polarity for positive and negative carriers.)' },
    ],
    history: [{ text: 'Georg Simon Ohm published Die galvanische Kette in 1827.', source: 'ohm-1827' }],
    prerequisites: ['electric-charge-and-coulombs-law'],
    related: ['kirchhoffs-circuit-rules', 'alternating-and-direct-current', 'rc-circuit-time-constant', 'ohms-law-engineering'],
    simulations: ['circuit-builder'],
    views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }],
    terms: ['electric-current', 'voltage', 'resistance', 'conventional-current'],
    sources: ['hyperphysics-ohm', 'ohm-1827', 'mit-6002-l2-kvl-kcl', 'mit-802-ch7-dc-circuits',
      'hyperphysics-electric-current', 'hyperphysics-voltage', 'hyperphysics-resistance', 'hyperphysics-ohm-microscopic',
      'hyperphysics-charge-carriers', 'hyperphysics-electric-power', 'hyperphysics-water-analogy', 'hyperphysics-water-analogy-limits',
      'hyperphysics-resistance-temperature', 'hyperphysics-meters', 'hyperphysics-diode', 'hyperphysics-bulbs-series-parallel'],
    crossField: [
      {
        discipline: 'engineering',
        concept: 'ohms-law-engineering',
        text: [
          'Physics asks why charge flows and when V = IR holds at all; the engineering page uses the same relation as a design tool — to find the current a load draws or to choose a resistor that limits current.',
          'Engineers model each part as an ideal lumped element with its own law: resistor V = IR, ideal voltage source V = V₀, ideal current source I = I₀. They count current as positive flowing into an element’s + terminal, so the power v·i the element consumes is positive (MIT 6.002 calls this the associated variables discipline).',
          'Real parts are then allowed for: a real battery has internal resistance r, so its terminal voltage is ε − Ir, and resistors are made to a stated tolerance — 5 % for a gold band, 10 % for silver.',
        ],
      },
    ],
    keywords: ['amp', 'volt', 'ohm', 'power', 'electron flow', 'conventional current', 'resistor'],
  },
  {
    slug: 'kirchhoffs-circuit-rules',
    title: 'Kirchhoff’s rules: series and parallel circuits',
    aliases: ['Kirchhoff’s laws', 'junction rule', 'loop rule', 'series circuit', 'parallel circuit', 'KCL', 'KVL'],
    discipline: 'physics',
    taxonomy: [...EM, 'electric-circuits'],
    summary: 'Charge is conserved at every junction and energy around every loop; these two rules are the main tools for analysing circuits.',
    levels: {
      foundational: {
        body: [
          'In a series circuit components are connected one after another, so the same current passes through each. In a parallel circuit each component has its own branch, so each gets the full battery voltage. In a series circuit, if one part fails open, the total current drops to zero, so no other part gets current.',
          'Home sockets are wired in parallel, so each appliance gets the same voltage and can be used independently.',
        ],
      },
      intermediate: {
        body: [
          'Junction rule: the current flowing into any junction equals the current flowing out (charge is not created or lost). Loop rule: around any closed loop, the voltage changes add up to zero (energy per charge is conserved).',
          'Series resistances add: R = R₁ + R₂ + … Parallel resistances combine as 1/R = 1/R₁ + 1/R₂ + ….',
        ],
        steps: ['Label a current in every branch.', 'Write the junction rule at the junctions you need, so that you have one equation for every unknown current.', 'Write the loop rule for each loop of the circuit.', 'Solve the simultaneous equations (a negative answer just means the current runs the other way).'],
      },
      advanced: {
        body: [
          'Kirchhoff’s current law is charge conservation; the voltage law follows from the electrostatic field being conservative. Nodal analysis picks a reference node, writes the current law at every other node in terms of the unknown node voltages, and solves the resulting simultaneous equations.',
          'Validity: the rules as given are for steady (DC) circuits, where no charge builds up anywhere.',
        ],
      },
    },
    equations: [
      { expr: 'Σ I_in = Σ I_out', name: 'Junction (current) rule', variables: [{ symbol: 'I', meaning: 'branch currents at one node', unit: 'A' }] },
      { expr: 'Σ ΔV around a loop = 0', name: 'Loop (voltage) rule', variables: [{ symbol: 'ΔV', meaning: 'signed potential changes across each element', unit: 'V' }],
        validity: 'No significant changing magnetic flux through the loop.' },
      { expr: 'R_series = R₁ + R₂ + …;  1/R_parallel = 1/R₁ + 1/R₂ + …', name: 'Combining resistors', variables: [{ symbol: 'R₁, R₂', meaning: 'individual resistances', unit: 'Ω' }] },
    ],
    misconceptions: [
      { claim: 'Adding more bulbs in parallel makes each one dimmer.', correction: 'With an ideal supply each parallel bulb gets the full voltage, so removing one does not change the other’s brightness. A real battery has internal resistance, so in practice the bulbs dim noticeably as more are added in parallel.' },
    ],
    history: [{ text: 'Gustav Kirchhoff stated the junction and loop laws in 1845.', source: 'utexas-fitzpatrick-kirchhoff' }],
    prerequisites: ['current-voltage-resistance'],
    related: ['rc-circuit-time-constant', 'alternating-and-direct-current', 'kirchhoff-circuit-laws', 'series-parallel-resistors', 'voltage-divider'],
    simulations: ['circuit-builder'],
    views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }],
    terms: ['series-circuit', 'parallel-circuit'],
    sources: ['kirchhoff-1845', 'mit-6002-l2-kvl-kcl', 'mit-6002-l3-thevenin', 'mit-802-ch7-dc-circuits', 'hyperphysics-ohm',
      'hyperphysics-dc-series-parallel', 'hyperphysics-household-wiring', 'hyperphysics-batteries-bulbs',
      'utexas-fitzpatrick-kirchhoff', 'utexas-fitzpatrick-series-parallel', 'utexas-fitzpatrick-induction',
      'kuphaldt-dc-ch10-network-analysis', 'kuphaldt-lec-dc-ch5-series-parallel', 'uottawa-passive-sign-convention'],
    crossField: [
      {
        discipline: 'engineering',
        concept: 'kirchhoff-circuit-laws',
        text: [
          'In engineering the same two rules are the current law and the voltage law, and they are main tools of circuit analysis. Instead of a current in every branch, the node voltage method picks a reference node, takes the other node voltages as unknowns, writes KCL at each of them and solves the equations. Under the passive sign convention, current enters an element\'s + terminal, and its power is then p = +v·i.',
          'The engineering page focuses on this method; series and parallel combinations and the voltage divider have their own engineering pages.',
        ],
      },
    ],
    keywords: ['node', 'loop', 'branch', 'voltage divider', 'nodal analysis'],
  },
  {
    slug: 'rc-circuit-time-constant',
    title: 'Capacitors and the RC time constant',
    aliases: ['RC circuit', 'capacitor charging', 'capacitor discharge', 'time constant τ = RC'],
    discipline: 'physics',
    taxonomy: [...EM, 'electric-circuits'],
    summary: 'A capacitor stores charge; through a resistor it charges and discharges exponentially with time constant τ = R·C.',
    levels: {
      foundational: {
        body: [
          'A typical capacitor is two conducting plates separated by an insulating layer. When a voltage is applied, charge is moved from one plate to the other until the plates reach the supply voltage; the capacitor then holds equal and opposite charges and stores energy in the electric field between its plates.',
          'More resistance, or more capacitance, slows the charging and discharging down.',
        ],
      },
      intermediate: {
        body: [
          'Capacitance C = Q/V: the charge stored per volt, in farads. When a charged capacitor discharges through a resistor R, it first drives a current like a battery, then its charge dies away over a few RC times.',
          'The product R·C has units of seconds and is called the time constant τ. After one τ the current has fallen to 37 % of its starting value, and after five τ to less than 1 %.',
        ],
      },
      advanced: {
        body: [
          'Kirchhoff’s loop rule gives 0 = IR + q/C for discharge, so q(t) = Q₀e^(−t/RC). Charging an initially uncharged capacitor from a source V_s: V(t) = V_s(1 − e^(−t/RC)). Stored energy is ½CV².',
          'Validity: a real capacitor can pass a small leakage current through its dielectric, which must be a good insulator to keep it small. During discharge a plot of ln V against t is a straight line of slope −1/RC, so τ can be read from that slope.',
        ],
      },
    },
    equations: [
      { expr: 'Q = C · V', name: 'Capacitance', variables: [
        { symbol: 'Q', meaning: 'charge on one plate', unit: 'C' }, { symbol: 'C', meaning: 'capacitance', unit: 'F' }, { symbol: 'V', meaning: 'voltage across the capacitor', unit: 'V' }] },
      { expr: 'V(t) = V₀ · e^(−t/τ),  τ = R·C', name: 'Discharge', variables: [
        { symbol: 'V₀', meaning: 'initial voltage', unit: 'V' }, { symbol: 't', meaning: 'time since discharge began', unit: 's' },
        { symbol: 'τ', meaning: 'time constant', unit: 's' }, { symbol: 'R', meaning: 'resistance in the loop', unit: 'Ω' }] },
      { expr: 'V(t) = V_s · (1 − e^(−t/τ))', name: 'Charging from a constant source', variables: [{ symbol: 'V_s', meaning: 'source voltage', unit: 'V' }],
        validity: 'Capacitor uncharged at t = 0.' },
    ],
    misconceptions: [
      { claim: 'Current flows through the insulator inside a capacitor.', correction: 'Charge builds up on the plates; current flows in the external circuit while the charge changes.' },
    ],
    prerequisites: ['kirchhoffs-circuit-rules', 'electric-field'],
    related: ['radioactive-decay-and-half-life', 'alternating-and-direct-current', 'rc-time-constant', 'exponential-growth-decay'],
    simulations: ['rc-capacitor'],
    views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }],
    terms: ['capacitor', 'time-constant'],
    sources: ['hyperphysics-capacitor-discharge', 'mit-6002-l12-rc', 'mit-6002-l3-thevenin', 'mit-802-ch7-dc-circuits',
      'hyperphysics-capacitance', 'hyperphysics-parallel-plate', 'hyperphysics-dielectric', 'hyperphysics-capacitor-charging',
      'hyperphysics-capacitor-energy', 'utexas-fitzpatrick-rc-circuit', 'physics-info-rc-circuits',
      'kuphaldt-dc-ch13-capacitors', 'kuphaldt-dc-ch16-rc-lr-time-constants', 'fitzpatrick-316-capacitance',
      'fitzpatrick-316-energy-stored-capacitors', 'rose-hulman-rc-lab'],
    crossField: [
      {
        discipline: 'engineering',
        concept: 'rc-time-constant',
        text: [
          'In engineering the RC time constant is a timing quantity. For a more complex circuit, the rest of the circuit can be replaced by its Thévenin equivalent — one voltage source behind one series resistance — and then treated as a simple RC circuit.',
          'The engineering page works from this form.',
        ],
      },
    ],
    keywords: ['capacitance', 'farad', 'exponential', 'filter'],
  },
  {
    slug: 'alternating-and-direct-current',
    title: 'Alternating and direct current (AC and DC)',
    aliases: ['AC', 'DC', 'AC vs DC', 'rms voltage', 'mains electricity'],
    discipline: 'physics',
    taxonomy: [...EM, 'electric-circuits'],
    summary: 'DC flows one way at a steady value; AC reverses direction many times a second, and is quoted by its rms value.',
    levels: {
      foundational: {
        body: [
          'Direct current (DC) flows in one direction only, like the current from a battery. Alternating current (AC) keeps reversing direction, many times every second.',
          'Power systems use AC because generators naturally produce it and transformers can easily step its voltage up or down. Phones and tablets run on DC, so their chargers convert it to DC.',
        ],
      },
      intermediate: {
        body: [
          'A sinusoidal AC voltage alternates in polarity, reaching a positive peak and then a negative peak each cycle. Its effective or rms (root-mean-square) value puts the average AC power in a resistor in the same form as DC power. Household voltages are quoted as effective (rms) values; US household supply is about 120 volts effective.',
          'Transformers work only with changing current (they rely on induction), which is why AC dominates power grids: high voltage for transmission, low voltage for use.',
        ],
      },
      advanced: {
        body: [
          'For V(t) = V_peak sin(ωt), the mean of sin² over a cycle is ½, so V_rms = V_peak/√2. Average power is P = V_rms·I_rms·cos φ, where φ is the phase difference between voltage and current (cos φ is the power factor).',
          'In AC circuits with capacitors or inductors, current and voltage do not peak together, so phasor diagrams are used. Validity: the rms-to-peak ratio is for pure sine waves; distorted waveshapes do not follow the same ratios.',
        ],
      },
    },
    equations: [
      { expr: 'V(t) = V_peak · sin(2π f t)', name: 'Sinusoidal AC', variables: [
        { symbol: 'V_peak', meaning: 'peak voltage', unit: 'V' }, { symbol: 'f', meaning: 'frequency', unit: 'Hz' }, { symbol: 't', meaning: 'time', unit: 's' }] },
      { expr: 'V_rms = V_peak / √2', name: 'rms value of a sine wave', variables: [{ symbol: 'V_rms', meaning: 'root-mean-square voltage', unit: 'V' }], validity: 'Pure sinusoid only.' },
      { expr: 'P_avg = V_rms · I_rms · cos φ', name: 'Average AC power', variables: [
        { symbol: 'I_rms', meaning: 'rms current', unit: 'A' }, { symbol: 'φ', meaning: 'phase angle between V and I', unit: 'rad' }] },
    ],
    misconceptions: [
      { claim: 'AC delivers no energy on average because it averages to zero.', correction: 'Power in a resistor depends on the square of the current, and the average of a sine squared over a cycle is ½, not zero.' },
    ],
    prerequisites: ['current-voltage-resistance'],
    related: ['faradays-law-of-induction', 'rc-circuit-time-constant', 'electrical-power-dissipation'],
    simulations: ['ac-dc'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['rms-value', 'alternating-current', 'direct-current'],
    sources: ['hyperphysics-ac-power', 'utexas-fitzpatrick-circuits', 'hyperphysics-ac-resistor', 'kuphaldt-ac-ch1',
      'hyperphysics-household-wiring', 'hyperphysics-ac-phase', 'physics-info-alternating-current', 'usafa-ece315-ac-to-dc'],
    keywords: ['mains', 'transformer', 'sine wave', 'power factor', 'rectifier'],
  },
  {
    slug: 'magnetic-field-of-a-current',
    title: 'Magnetic field of a current (Biot–Savart law)',
    aliases: ['Biot–Savart law', 'Biot-Savart', 'field around a wire', 'right-hand grip rule', 'Ampère’s law', 'electromagnetism'],
    discipline: 'physics',
    taxonomy: [...EM, 'magnetism'],
    summary: 'Electric currents make magnetic fields, which circle a straight wire; Biot–Savart gives each current element’s contribution.',
    levels: {
      foundational: {
        body: [
          'A magnetic field is defined by the force it exerts on a moving charge; its field lines map the magnetic influence of a source in the space around it. Electric currents, which are moving charges, produce magnetic fields.',
          'Hold a compass near a wire carrying a current and the needle is deflected. Around a straight wire the field lines are circles centred on the wire.',
        ],
      },
      intermediate: {
        body: [
          'Right-hand rule: point your thumb along the (conventional) current; your curled fingers show the direction of the field circling the wire.',
          'The field of a long straight wire is proportional to the current and falls off as 1/r with distance from the wire. Bend the wire into a loop and the fields from every part add up through the middle, making a stronger field there.',
        ],
      },
      advanced: {
        body: [
          'Biot–Savart law: each current element I·dl contributes dB = (μ₀/4π) I dl × r̂ / r², perpendicular to both dl and r̂. Integrating over a long straight wire gives B = μ₀I/(2πr); Ampère’s law ∮B·dl = μ₀I_enc gives the same result directly for symmetric cases.',
          'μ₀ ≈ 1.2566 × 10⁻⁶ N/A² (CODATA 2022 value). Validity: steady currents (magnetostatics); for changing fields Maxwell’s displacement current must be added.',
          'Measurement: Hall probes, which use the Hall effect, measure magnetic field-strength.',
        ],
      },
    },
    equations: [
      { expr: 'dB = (μ₀/4π) · I · dl × r̂ / r²', name: 'Biot–Savart law', variables: [
        { symbol: 'dB', meaning: 'field contribution from one current element', unit: 'T' },
        { symbol: 'μ₀', meaning: 'vacuum permeability', unit: 'N/A²' },
        { symbol: 'I', meaning: 'current', unit: 'A' },
        { symbol: 'dl', meaning: 'element of wire, in the direction of current', unit: 'm' },
        { symbol: 'r̂', meaning: 'unit vector from the element to the field point', unit: '1' },
        { symbol: 'r', meaning: 'distance from the element to the field point', unit: 'm' }], validity: 'Steady currents.' },
      { expr: 'B = μ₀ · I / (2π r)', name: 'Long straight wire', variables: [
        { symbol: 'B', meaning: 'magnetic flux density', unit: 'T' }, { symbol: 'r', meaning: 'perpendicular distance from the wire', unit: 'm' }],
        validity: 'Long straight wire (the formula is for an infinitely long wire).' },
    ],
    analogy: { text: 'Like a whirlpool around a drain: the field swirls around the current.', limits: 'The field lines around a wire are a map of the magnetic influence of the current in the space surrounding it.' },
    misconceptions: [
      { claim: 'Magnetic field lines start at north and end at south poles.', correction: 'Magnetic field lines never end; they form closed loops (there are no isolated magnetic poles).' },
    ],
    prerequisites: ['current-voltage-resistance'],
    related: ['solenoid-magnetic-field', 'faradays-law-of-induction', 'electric-field'],
    simulations: ['magnetic-field'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['magnetic-field', 'tesla', 'right-hand-rule'],
    sources: ['hyperphysics-biot-savart', 'hyperphysics-wire-field', 'codata-2018', 'utexas-fitzpatrick-ampere-experiments',
      'utexas-fitzpatrick-gauss-magnetic', 'utexas-fitzpatrick-em-biot-savart', 'utexas-fitzpatrick-hall-effect',
      'utexas-fitzpatrick-maxwell', 'hyperphysics-current-loop', 'nist-codata-mu0', 'hyperphysics-magnetic-field',
      'hyperphysics-magnets-electromagnets'],
    keywords: ['compass', 'Oersted', 'Ampere', 'permeability', 'Hall probe'],
  },
  {
    slug: 'solenoid-magnetic-field',
    title: 'Solenoids and electromagnets',
    aliases: ['solenoid', 'electromagnet', 'coil field', 'B = μnI'],
    discipline: 'physics',
    taxonomy: [...EM, 'magnetism'],
    summary: 'A long coil of wire makes a nearly uniform magnetic field inside, B = μ₀nI, much like a bar magnet outside.',
    levels: {
      foundational: {
        body: [
          'A solenoid is a wire wound into a long coil. When current flows, the coil makes a strong, nearly uniform field along its inside.',
          'Put an iron core inside the coil and you have an electromagnet with a much stronger field.',
        ],
      },
      intermediate: {
        body: [
          'Inside a long solenoid the field depends on the current and on how tightly the turns are packed (turns per metre). Outside, the field is far weaker, and overall it looks like that of a bar magnet.',
          'An iron core multiplies the field because the iron itself becomes magnetised.',
        ],
      },
      advanced: {
        body: [
          'From Ampère’s law on a rectangular path, B = μ₀nI inside an ideal (infinitely long) solenoid, with n = N/L. With a core of relative permeability μ_r, B ≈ μ_r μ₀ n I until the core saturates.',
          'Validity: a good approximation at the centre of a coil much longer than its diameter. Iron cores saturate and show hysteresis.',
        ],
      },
    },
    equations: [
      { expr: 'B = μ₀ · n · I', name: 'Long solenoid (air core)', variables: [
        { symbol: 'B', meaning: 'magnetic flux density inside', unit: 'T' },
        { symbol: 'μ₀', meaning: 'vacuum permeability', unit: 'N/A²' },
        { symbol: 'n', meaning: 'turns per unit length N/L', unit: 'm⁻¹' },
        { symbol: 'I', meaning: 'current', unit: 'A' }], validity: 'Long coil, field near the centre, field outside negligible.' },
    ],
    misconceptions: [
      { claim: 'A wider coil gives a stronger field.', correction: 'For a long solenoid the inside field is set by the turns per metre and the current.' },
    ],
    prerequisites: ['magnetic-field-of-a-current'],
    related: ['faradays-law-of-induction'],
    simulations: ['magnetic-field'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['solenoid', 'electromagnet'],
    sources: ['hyperphysics-solenoid', 'utexas-fitzpatrick-solenoid', 'hyperphysics-electromagnets', 'hyperphysics-ferromagnetism'],
    keywords: ['coil', 'iron core', 'relay', 'MRI magnet', 'Ampère'],
  },
  {
    slug: 'faradays-law-of-induction',
    title: 'Faraday’s law and electromagnetic induction',
    aliases: ['electromagnetic induction', 'Lenz’s law', 'induced EMF', 'generator principle'],
    discipline: 'physics',
    taxonomy: [...EM, 'electromagnetic-induction'],
    summary: 'A changing magnetic field through a coil induces a voltage; this is the key to generators, motors and transformers.',
    levels: {
      foundational: {
        body: [
          'Move a magnet in and out of a coil of wire and a voltage (emf) is induced in the coil. This is electromagnetic induction.',
          'Generators use it: turning a magnet past stationary coils produces AC voltage across the coils. A bicycle can spin a small generator to light bulbs in the same way.',
        ],
      },
      intermediate: {
        body: [
          'The induced voltage (EMF) depends on how fast the magnetic flux through the coil changes and on the number of turns. Flux is the loop area times the part of the field perpendicular to the loop.',
          'Lenz’s law: the induced current flows so that its own magnetic field opposes the change that caused it.',
        ],
      },
      advanced: {
        body: [
          'EMF = −N dΦ_B/dt with Φ_B = ∫B·dA. The minus sign expresses Lenz’s law: the induced current’s magnetic field opposes the change that produces it. In Maxwell’s form, ∮E·dl = −dΦ_B/dt: a changing magnetic field creates a circulating electric field.',
          'Validity: the law holds for any closed loop in space, not just conducting circuits. Applications: transformers, which use Faraday’s law to raise or lower AC voltages.',
        ],
      },
    },
    equations: [
      { expr: 'ε = −N · dΦ_B/dt', name: 'Faraday’s law', variables: [
        { symbol: 'ε', meaning: 'induced EMF', unit: 'V' }, { symbol: 'N', meaning: 'number of turns', unit: '1' },
        { symbol: 'Φ_B', meaning: 'magnetic flux through one turn', unit: 'Wb = T·m²' }, { symbol: 't', meaning: 'time', unit: 's' }] },
      { expr: 'Φ_B = B · A · cos θ', name: 'Flux through a flat loop in a uniform field', variables: [
        { symbol: 'A', meaning: 'loop area', unit: 'm²' }, { symbol: 'θ', meaning: 'angle between B and the loop normal', unit: 'rad' }] },
    ],
    misconceptions: [
      { claim: 'A strong stationary magnet inside a coil makes a current.', correction: 'Any change in the magnetic flux through a coil induces an EMF.' },
    ],
    history: [{ text: 'Michael Faraday reported his induction experiments in the Philosophical Transactions in 1832.', source: 'alkhalili-2015-faraday-induction' }],
    prerequisites: ['magnetic-field-of-a-current'],
    related: ['solenoid-magnetic-field', 'alternating-and-direct-current'],
    simulations: ['induction'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['magnetic-flux', 'emf'],
    sources: ['hyperphysics-faraday', 'faraday-1832', 'faraday-1852', 'utexas-fitzpatrick-faraday',
      'utexas-fitzpatrick-induction', 'alkhalili-2015-faraday-induction', 'kuphaldt-ac-ch1', 'hyperphysics-transformer', 'vuw-bicycle-generator'],
    keywords: ['generator', 'dynamo', 'transformer', 'flux', 'Lenz'],
  },

  // ─────────────────────────── MODERN PHYSICS ───────────────────────────
  {
    slug: 'photoelectric-effect',
    title: 'Photons and the photoelectric effect',
    aliases: ['photon', 'light quanta', 'work function', 'wave–particle duality'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'quantum-physics'],
    summary: 'Light delivers energy in packets (photons) of size h·f; only photons above a threshold frequency can knock electrons out of a metal.',
    levels: {
      foundational: {
        body: [
          'Shine light on a metal and electrons can be knocked out. Surprisingly, dim violet light can do it while bright red light cannot.',
          'The explanation is that light arrives in tiny packets of energy called photons. Each photon gives all of its energy to an electron, and a red photon does not carry enough. Digital camera detectors rely on individual photons freeing electrons.',
        ],
      },
      intermediate: {
        body: [
          'The photon energy is E = hf, so it depends on frequency, not brightness. Brighter light means more photons, which ejects more electrons — but each with the same maximum energy.',
          'The minimum energy needed to free an electron from the surface is the work function φ. Below the threshold frequency f₀ = φ/h, no electrons are emitted however bright the light.',
        ],
      },
      advanced: {
        body: [
          'K_max = hf − φ. K_max is measured with the stopping voltage V_s, where eV_s = K_max; plotting K_max against f gives a straight line of slope h.',
          'Light shows both wave-like and particle-like properties; which one is seen depends on how the instrument senses it.',
        ],
      },
    },
    equations: [
      { expr: 'K_max = h·f − φ', name: 'Einstein’s photoelectric equation', variables: [
        { symbol: 'K_max', meaning: 'maximum kinetic energy of emitted electrons', unit: 'J' },
        { symbol: 'h', meaning: 'Planck constant', unit: 'J·s' },
        { symbol: 'f', meaning: 'light frequency', unit: 'Hz' },
        { symbol: 'φ', meaning: 'work function of the surface', unit: 'J' }], validity: 'Each photon gives all its energy to one electron.' },
      { expr: 'e · V_s = K_max', name: 'Stopping voltage', variables: [
        { symbol: 'e', meaning: 'elementary charge', unit: 'C' }, { symbol: 'V_s', meaning: 'stopping voltage', unit: 'V' }] },
    ],
    misconceptions: [
      { claim: 'Brighter light gives the electrons more energy.', correction: 'Brightness changes the number of electrons; frequency and the surface material set their maximum energy.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['atomic-energy-levels', 'blackbody-radiation', 'heisenberg-uncertainty-principle'],
    simulations: [],
    views: [{ label: 'Semiconductors', route: '#/engineering/semiconductors' }, { label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['photon', 'work-function'],
    sources: ['hyperphysics-photoelectric', 'hyperphysics-photoelectric-observations', 'physics-info-photoelectric',
      'nasa-ems-anatomy', 'nist-codata-e'],
    keywords: ['Einstein', 'quantum', 'threshold frequency', 'solar cell'],
  },
  {
    slug: 'heisenberg-uncertainty-principle',
    title: 'Heisenberg uncertainty principle',
    aliases: ['uncertainty principle', 'Δx Δp ≥ ħ/2', 'indeterminacy'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'quantum-physics'],
    summary: 'A particle’s position and momentum cannot both be known with unlimited precision — a property of nature, not of instruments.',
    levels: {
      foundational: {
        body: [
          'In the quantum world — the world of atoms and electrons — you cannot know exactly where a particle is and exactly how fast it is moving at the same time. The more precisely one is fixed, the fuzzier the other becomes.',
          'This is not about clumsy measuring tools. It comes from particles behaving like waves: a wave squeezed into a small space must be made of many wavelengths, so its momentum is spread out.',
        ],
      },
      intermediate: {
        body: [
          'Momentum is mass times velocity. A confined particle, such as an electron in an atom, can never rest at the bottom of its potential, since then both its position and momentum would be fixed.',
          'A similar relation links energy and time: short-lived states have a spread of energies, which broadens spectral lines.',
        ],
      },
      advanced: {
        body: [
          'Δx·Δp ≥ ħ/2, where Δ denotes the standard deviation of repeated measurements on identically prepared systems. It follows from the non-commutation [x, p] = iħ. Validity: exact within quantum mechanics.',
          'The energy–time relation is of a different character, because time is not an operator; it is usually stated for lifetimes and line widths.',
        ],
      },
    },
    equations: [
      { expr: 'Δx · Δp ≥ ħ / 2', name: 'Position–momentum uncertainty', variables: [
        { symbol: 'Δx', meaning: 'standard deviation of position', unit: 'm' },
        { symbol: 'Δp', meaning: 'standard deviation of momentum', unit: 'kg·m/s' },
        { symbol: 'ħ', meaning: 'reduced Planck constant h/2π', unit: 'J·s' }] },
    ],
    misconceptions: [
      { claim: 'The uncertainty comes from the measurement disturbing the particle.', correction: 'The principle is more basic than disturbance: position and momentum cannot both be fixed at the same time.' },
    ],
    openQuestions: ['What quantum theory\'s success tells us about the physical world (its interpretation) is still debated; the theory itself works very well.'],
    prerequisites: ['photoelectric-effect'],
    related: ['particle-in-a-box', 'quantum-tunnelling'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction'],
    sources: ['hyperphysics-uncertainty', 'lancaster-phys223-waves-particles', 'lancaster-phys223-uncertainty',
      'lancaster-phys223-measurement', 'hyperphysics-momentum', 'sep-qt-uncertainty', 'sep-qt-issues'],
    keywords: ['Heisenberg', 'quantum', 'momentum', 'position', 'wave packet'],
  },
  {
    slug: 'particle-in-a-box',
    title: 'Quantised energy: the particle in a box',
    aliases: ['quantum well', 'energy quantisation', 'infinite square well', 'standing matter waves'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'quantum-physics'],
    summary: 'A particle trapped in a small space can only have certain energies, because its matter wave must fit the space.',
    levels: {
      foundational: {
        body: [
          'In quantum physics, particles such as electrons behave like waves. Trap one in a tiny box and its wave must fit neatly between the walls, like a guitar string that can only vibrate at certain notes.',
          'So the trapped particle can only have certain energies — its energy is quantised (comes in steps). The wave nature of electrons is also why atoms have discrete energy levels.',
        ],
      },
      intermediate: {
        body: [
          'Allowed waves have a whole number n of half-wavelengths across the box. Shorter wavelengths mean higher momentum (de Broglie: λ = h/p), so energy rises as n².',
          'The lowest energy is not zero: a confined particle always jiggles (zero-point energy). Smaller boxes give bigger gaps between levels — which is why smaller quantum dots glow at shorter wavelengths.',
        ],
      },
      advanced: {
        body: [
          'Solving the time-independent Schrödinger equation with ψ = 0 at the walls allows only kₙ = nπ/L (n a positive integer), giving Eₙ = n²h²/(8mL²).',
          'Validity: idealised infinitely high walls; in real (finite) wells the wave leaks into the walls and the levels are lower (see tunnelling).',
        ],
      },
    },
    equations: [
      { expr: 'Eₙ = n² · h² / (8 m L²)', name: 'Infinite square well levels', variables: [
        { symbol: 'Eₙ', meaning: 'energy of level n', unit: 'J' }, { symbol: 'n', meaning: 'quantum number 1, 2, 3 …', unit: '1' },
        { symbol: 'h', meaning: 'Planck constant', unit: 'J·s' }, { symbol: 'm', meaning: 'particle mass', unit: 'kg' }, { symbol: 'L', meaning: 'box width', unit: 'm' }],
        validity: 'Infinitely high walls, one dimension.' },
      { expr: 'λ = h / p', name: 'de Broglie wavelength', variables: [{ symbol: 'p', meaning: 'momentum', unit: 'kg·m/s' }] },
    ],
    analogy: { text: 'A guitar string fixed at both ends can only play its fundamental note and the harmonics.', limits: 'The string’s wave is a physical displacement; for the quantum wave function, |ψ|² gives the probability density of finding the particle.' },
    misconceptions: [
      { claim: 'The particle bounces back and forth inside the box like a ball.', correction: 'The particle has no definite position: measurements find it at random places, with probability density |ψ|².' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength', 'heisenberg-uncertainty-principle'],
    related: ['quantum-tunnelling', 'atomic-energy-levels'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction', 'quantisation'],
    sources: ['mott-1930', 'schrodinger-1928', 'debroglie-1930', 'lancaster-phys223-square-well',
      'lancaster-phys223-schrodinger', 'lancaster-phys223-waves-particles', 'lancaster-phys223-uncertainty',
      'hyperphysics-particle-in-box', 'hyperphysics-debroglie', 'hyperphysics-momentum', 'cu-boulder-quantum-dots'],
    keywords: ['Schrödinger', 'quantum dot', 'energy levels', 'zero-point'],
  },
  {
    slug: 'quantum-tunnelling',
    title: 'Quantum tunnelling',
    aliases: ['tunnelling', 'tunneling', 'barrier penetration'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'quantum-physics'],
    summary: 'A quantum particle can pass through an energy barrier it classically could not climb, with a probability that drops steeply with barrier width.',
    levels: {
      foundational: {
        body: [
          'A ball rolled at a hill too high for it always rolls back. A quantum particle, such as an electron, sometimes appears on the other side instead — it “tunnels” through.',
          'This is not common sense, but it is real: it explains how some radioactive nuclei emit alpha particles.',
        ],
      },
      intermediate: {
        body: [
          'Because the particle is described by a wave, the wave does not stop dead at a barrier; it decays inside it. If the barrier is thin enough, a little of the wave survives on the far side, giving a chance of passing through.',
          'The chance falls roughly exponentially with barrier width and with the square root of how far the barrier exceeds the particle’s energy.',
        ],
      },
      advanced: {
        body: [
          'For a rectangular barrier of height V₀ > E and width a, inside the barrier ψ ∝ e^(−κx) with κ = √(2m(V₀ − E))/ħ; for κa ≫ 1 the transmission T ≈ 16(E/V₀)(1 − E/V₀)e^(−2κa).',
          'Gurney and Condon (1928) explained alpha decay as tunnelling, accounting for half-lives that range over many orders of magnitude.',
        ],
      },
    },
    equations: [
      { expr: 'T ≈ 16 (E/V₀)(1 − E/V₀) · e^(−2κa),  κ = √(2m(V₀ − E)) / ħ', name: 'Thick rectangular barrier', variables: [
        { symbol: 'T', meaning: 'transmission probability', unit: '1' }, { symbol: 'E', meaning: 'particle energy', unit: 'J' },
        { symbol: 'V₀', meaning: 'barrier height', unit: 'J' }, { symbol: 'a', meaning: 'barrier width', unit: 'm' },
        { symbol: 'm', meaning: 'particle mass', unit: 'kg' }, { symbol: 'ħ', meaning: 'reduced Planck constant', unit: 'J·s' }],
        validity: 'One dimension, E < V₀, κa ≫ 1.' },
    ],
    analogy: { text: 'Gurney and Condon said the tunnelling alpha particle “slips away almost unnoticed”.', limits: 'A figure of speech from the original paper, not a mechanism.' },
    misconceptions: [
      { claim: 'Tunnelling lets particles gain energy for free.', correction: 'Energy is conserved; the particle leaves the barrier with the same energy it came in with.' },
    ],
    history: [{ text: 'Gurney and Condon proposed in 1928 that alpha decay happens by tunnelling.', source: 'nature-gurney-condon-1928-page' }],
    prerequisites: ['particle-in-a-box'],
    related: ['radioactive-decay-and-half-life'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction'],
    sources: ['condon-morse-1929', 'gurney-condon-1928', 'lancaster-phys223-tunnelling', 'hyperphysics-barrier-penetration',
      'hyperphysics-alpha-tunneling', 'nature-gurney-condon-1928-page', 'lancaster-phys223-schrodinger',
      'lancaster-phys223-waves-particles'],
    keywords: ['barrier', 'alpha decay', 'STM', 'scanning tunnelling microscope'],
  },
  {
    slug: 'radioactive-decay-and-half-life',
    title: 'Radioactive decay and half-life',
    aliases: ['half-life', 'radioactivity', 'decay constant', 'exponential decay', 'stochastic decay'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'nuclear-physics'],
    summary: 'Unstable nuclei decay at random; for a large sample half of them decay in each half-life, giving exponential decay.',
    levels: {
      foundational: {
        body: [
          'Some atoms have unstable nuclei (cores). Sooner or later each one changes into a different nucleus, giving out radiation. When any single nucleus will decay is completely unpredictable.',
          'With huge numbers of nuclei, though, a fixed fraction decays in each interval. The half-life is the time for half of them to decay. It is like popcorn: you cannot say which kernel pops next, but you can say how fast the bag pops overall.',
        ],
      },
      intermediate: {
        body: [
          'Each nucleus has the same chance per second of decaying (the decay constant λ), regardless of its age. That is why the number remaining falls exponentially: after one half-life ½ remain, after two ¼, after three ⅛.',
          'Main decay types: alpha (a helium nucleus), beta (an electron) and gamma (an electromagnetic ray).',
          'For example, plutonium-238, used to power space missions, has a half-life of about 88 years.',
        ],
      },
      advanced: {
        body: [
          'N(t) = N₀e^(−λt); mean lifetime τ = 1/λ; half-life t½ = ln 2/λ ≈ 0.693τ. Activity A = λN (becquerels).',
          'Decay is made of discrete random events; only because their number is so large can it be treated as a smooth exponential.',
          'Validity: half-lives are independent of temperature, pressure and chemistry; only direct nuclear interactions with outside particles change them. Measured by counting decays, for example with Geiger counters, which give a pulse for each ionizing event.',
        ],
      },
    },
    equations: [
      { expr: 'N(t) = N₀ · e^(−λ t)', name: 'Exponential decay', variables: [
        { symbol: 'N(t)', meaning: 'nuclei remaining at time t', unit: '1' }, { symbol: 'N₀', meaning: 'initial number', unit: '1' },
        { symbol: 'λ', meaning: 'decay constant', unit: 's⁻¹' }, { symbol: 't', meaning: 'time', unit: 's' }],
        validity: 'Large N (many decays, treated as a continuum).' },
      { expr: 't½ = ln 2 / λ = 0.693 τ', name: 'Half-life', variables: [
        { symbol: 't½', meaning: 'half-life', unit: 's' }, { symbol: 'τ', meaning: 'mean lifetime 1/λ', unit: 's' }] },
      { expr: 'A = λ · N', name: 'Activity', variables: [{ symbol: 'A', meaning: 'decays per second', unit: 'Bq' }] },
    ],
    analogy: { text: 'Popcorn in a pan, or a crowd each flipping a coin every minute and leaving on heads.', limits: 'Popcorn pops more as it heats; a nucleus is almost totally unaffected by its surroundings.' },
    misconceptions: [
      { claim: 'After two half-lives the material is all gone.', correction: 'After two half-lives a quarter remains; the amount halves again in each half-life.' },
      { claim: 'An old nucleus is “due” to decay.', correction: 'The decay probability per second is the same for every nucleus of a kind, whatever its age.' },
    ],
    prerequisites: [],
    related: ['quantum-tunnelling', 'rc-circuit-time-constant', 'stellar-nuclear-fusion', 'exponential-growth-decay', 'probability-basics'],
    simulations: ['radioactive-decay'],
    views: [{ label: 'Nuclei', route: '#/atomic/nuclei' }],
    terms: ['half-life', 'decay-constant', 'isotope'],
    sources: ['hyperphysics-half-life', 'nubase2020', 'doe-std-1128', 'hyperphysics-half-life-basics',
      'hyperphysics-radioactivity', 'hyperphysics-radiation-risk', 'hyperphysics-geiger', 'nasa-rps-faq',
      'nature-gurney-condon-1928-page'],
    keywords: ['alpha', 'beta', 'gamma', 'becquerel', 'Geiger', 'carbon dating', 'nuclide'],
  },
  {
    slug: 'special-relativity-time-dilation',
    title: 'Special relativity and time dilation',
    aliases: ['time dilation', 'special relativity', 'Lorentz factor', 'moving clocks run slow'],
    discipline: 'physics',
    taxonomy: [...MODERN, 'relativity'],
    summary: 'The speed of light is the same for every observer, so moving clocks tick slowly and lengths contract along the motion.',
    levels: {
      foundational: {
        body: [
          'Einstein’s special relativity starts from one surprising fact: everyone measures the same speed for light, however fast they are moving.',
          'A consequence is that a moving clock runs slow compared with yours — time dilation. At everyday speeds the effect is tiny, but atomic clocks flown around the world on airliners detect it.',
        ],
      },
      intermediate: {
        body: [
          'The two postulates: the laws of physics are the same in every inertial frame, and the speed of light in vacuum is the same for all observers. Together they force time and space measurements to depend on relative motion.',
          'Consequences include time dilation, the relativity of simultaneity and length contraction along the motion, which grows with speed. Nothing with mass can reach light speed.',
        ],
      },
      advanced: {
        body: [
          'A clock moving at speed v records proper time τ = t√(1 − v²/c²) = t/γ. Momentum becomes p = γmv and energy E = γmc², reducing to E = mc² at rest.',
          'Validity: inertial frames without significant gravity; general relativity adds gravitational time dilation. Tested with fast muons, which survive long enough to reach the ground, and with atomic clocks flown on aircraft.',
        ],
      },
    },
    equations: [
      { expr: 'τ = t · √(1 − v²/c²) = t / γ', name: 'Time dilation', variables: [
        { symbol: 'τ', meaning: 'time on the moving clock (proper time)', unit: 's' },
        { symbol: 't', meaning: 'time in the observer’s frame', unit: 's' },
        { symbol: 'v', meaning: 'relative speed', unit: 'm/s' }, { symbol: 'c', meaning: 'speed of light', unit: 'm/s' },
        { symbol: 'γ', meaning: 'Lorentz factor 1/√(1 − v²/c²)', unit: '1' }], validity: 'Inertial frames; gravity adds its own time dilation.' },
      { expr: 'E = γ · m · c²', name: 'Total energy', variables: [{ symbol: 'm', meaning: 'rest mass', unit: 'kg' }, { symbol: 'E', meaning: 'total energy', unit: 'J' }] },
    ],
    misconceptions: [
      { claim: 'Time dilation is just an illusion of signal delay.', correction: 'Moving clocks really do record less elapsed time: a clock carried from A to B lags behind one that stayed at B.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['universal-gravitation'],
    simulations: [],
    views: [{ label: 'Relativity', route: '#/cosmic/relativity' }, { label: 'Tests of general relativity', route: '#/cosmic/grtests' }],
    terms: ['lorentz-factor'],
    sources: ['einstein-1905', 'einstein-1916', 'physics-info-space-time', 'physics-info-mass-energy',
      'hyperphysics-time-dilation', 'hyperphysics-hafele-keating', 'hyperphysics-muon-experiment',
      'hyperphysics-relativistic-energy', 'nasa-glossary'],
    keywords: ['Einstein', 'E = mc²', 'length contraction', 'spacetime'],
  },
];
