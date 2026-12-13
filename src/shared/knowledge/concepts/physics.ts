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
          'A force is a push or a pull. Newton’s first law says an object stays still, or keeps moving in a straight line at steady speed, unless an outside force acts on it. That is why a passenger lurches forward when a bus brakes: their body keeps going.',
          'The second law says a bigger net (total) force gives a bigger change in motion, and a heavier object needs more force for the same change. The third law says forces come in pairs: when you push on a wall, the wall pushes back on you just as hard.',
        ],
      },
      intermediate: {
        body: [
          'The first law defines an inertial frame: one in which a body with no net force on it moves at constant velocity. Inertia is the tendency of mass to resist changes in velocity.',
          'The second law applies to the net external force — the vector sum of all forces on the body. Acceleration is in the direction of the net force, not necessarily the direction of motion. The unit of force, the newton, is 1 kg·m/s².',
          'Third-law pairs act on different bodies, so they never cancel each other. The Earth pulls you down with your weight; you pull the Earth up with an equal force.',
        ],
        steps: ['Draw the body on its own.', 'Add every force acting on it (gravity, contact, tension, friction).', 'Add them as vectors to get the net force.', 'Divide by mass to get the acceleration.'],
      },
      advanced: {
        body: [
          'In its general form the second law is F = dp/dt, which reduces to F = ma when mass is constant. Combined with the third law it implies conservation of momentum for an isolated system.',
          'Validity: Newtonian mechanics holds in inertial frames, at speeds far below the speed of light and on scales where quantum effects are negligible. In rotating frames fictitious forces (centrifugal, Coriolis) must be added; near light speed special relativity replaces it; for atoms and electrons quantum mechanics does.',
          'Measurement: forces are measured with calibrated spring or load-cell balances; accelerations with accelerometers, timing gates or video tracking.',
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
    sources: ['hyperphysics-newton'],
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
          'Energy is the ability to make things happen — to move, heat or light something. It comes in forms: kinetic energy (energy of motion), potential energy (stored energy, such as a raised weight) and thermal energy (heat).',
          'Energy is never made or destroyed; it only changes form. On a playground swing, energy of height turns into energy of speed at the bottom and back again. The swing slowly stops because some energy becomes heat in the air and the chains — it is not lost, just spread out.',
        ],
      },
      intermediate: {
        body: [
          'Work is energy transferred by a force acting through a distance. Power is the rate of transfer (watts = joules per second).',
          'For a closed mechanical system with only conservative forces (gravity, ideal springs) the sum of kinetic and potential energy is constant. Friction and drag are non-conservative: they convert mechanical energy into thermal energy, but the total energy is still conserved.',
        ],
      },
      advanced: {
        body: [
          'The total energy of an isolated system is constant. In thermodynamics this is the first law, ΔU = Q − W. In special relativity mass is itself a form of energy (E = mc² for a body at rest), so conservation applies to mass–energy.',
          'Validity: exact for isolated systems in every tested regime. In an expanding universe globally defined energy is subtle, because general relativity does not provide a unique conserved total energy in general.',
          'Measurement: calorimetry (heat), dynamometers (mechanical work), electrical metering (V·I·t).',
        ],
      },
    },
    equations: [
      { expr: 'KE = ½·m·v²', name: 'Kinetic energy', variables: [
        { symbol: 'm', meaning: 'mass', unit: 'kg' }, { symbol: 'v', meaning: 'speed', unit: 'm/s' }], validity: 'Speeds ≪ c.' },
      { expr: 'PE = m·g·h', name: 'Gravitational potential energy near a surface', variables: [
        { symbol: 'g', meaning: 'gravitational field strength', unit: 'N/kg' }, { symbol: 'h', meaning: 'height above a reference level', unit: 'm' }],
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
    sources: ['hyperphysics-conservation'],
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
          'Momentum is “mass in motion”: mass times velocity (speed in a given direction). When objects only push on each other, their total momentum does not change.',
          'Stand on a skateboard and throw a heavy ball forward: you roll backward. The ball’s forward momentum is balanced by your backward momentum, so the total stays zero.',
        ],
      },
      intermediate: {
        body: [
          'Momentum is a vector. Internal forces between parts of a system come in third-law pairs, so they change the momenta of the parts by equal and opposite amounts and leave the total unchanged.',
          'In every collision momentum is conserved. Kinetic energy is conserved only in elastic collisions; in inelastic ones some becomes heat, sound or deformation.',
        ],
      },
      advanced: {
        body: [
          'From F_net = dp/dt, if the net external force is zero, dp_total/dt = 0. More deeply, momentum conservation follows from the uniformity of space (translation symmetry).',
          'Validity: holds in every tested regime; in relativity p = γmv, and in electromagnetism the field itself carries momentum.',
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
    sources: ['hyperphysics-conservation', 'hyperphysics-newton'],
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
          'G = 6.674 30 × 10⁻¹¹ m³ kg⁻¹ s⁻² (CODATA 2018) is one of the least precisely known constants. Astronomers usually use the product GM, which orbits measure far more precisely (e.g. GM⊕ = 3.986 004 × 10¹⁴ m³/s², IAU nominal).',
          'Validity: excellent for weak fields and slow speeds. General relativity is needed for strong fields, precise orbits near the Sun (Mercury’s perihelion advance) and light bending.',
          'Measurement: G with torsion balances (Cavendish type); GM from orbital periods and radii via Kepler’s third law.',
        ],
      },
    },
    equations: [
      { expr: 'F = G·m₁·m₂ / r²', name: 'Newton’s law of gravitation', variables: [
        { symbol: 'F', meaning: 'magnitude of the attractive force', unit: 'N' },
        { symbol: 'G', meaning: 'Newtonian constant of gravitation', unit: 'm³ kg⁻¹ s⁻²' },
        { symbol: 'm₁, m₂', meaning: 'the two masses', unit: 'kg' },
        { symbol: 'r', meaning: 'distance between centres', unit: 'm' }],
        validity: 'Weak fields, speeds ≪ c; point masses or spherically symmetric bodies.' },
    ],
    misconceptions: [
      { claim: 'There is no gravity on the International Space Station.', correction: 'Gravity there is only slightly weaker than at the ground; astronauts float because they and the station are falling around the Earth together.' },
      { claim: 'Heavier objects fall faster.', correction: 'Without air resistance all objects fall with the same acceleration; the larger force on a heavier object is matched by its larger inertia.' },
    ],
    openQuestions: ['Whether gravity on galaxy scales is fully described by general relativity plus dark matter, or needs modification, is still debated (see the Dark matter or modified gravity view).'],
    prerequisites: ['newtons-laws-of-motion'],
    related: ['keplers-laws-of-planetary-motion', 'orbital-and-escape-velocity'],
    simulations: ['n-body'],
    views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }, { label: 'Dark matter or modified gravity', route: '#/cosmic/models' }],
    terms: ['gravitational-constant'],
    sources: ['codata-2018', 'iau-2015-b3', 'moulton-1914'],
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
          'Squeeze a gas into less space and the particles hit the walls more often, so pressure rises. Heat it and they move faster and hit harder. That is why a bicycle tyre feels firmer on a hot day.',
        ],
      },
      intermediate: {
        body: [
          'Boyle’s law (fixed temperature): pressure is inversely proportional to volume. Charles’s law (fixed pressure): volume is proportional to absolute temperature. Both are special cases of PV = nRT.',
          'Temperatures must be absolute (kelvin) and pressures absolute (not gauge). The amount of gas can be counted in moles (n) or molecules (N).',
        ],
        steps: ['Convert temperature to kelvin.', 'Use absolute pressure.', 'Hold the quantities that are fixed; the rest must change together so PV/(nT) stays equal to R.'],
      },
      advanced: {
        body: [
          'Kinetic theory derives PV = NkT by treating molecules as point particles that interact only in elastic collisions; the mean translational kinetic energy per molecule is (3/2)kT.',
          'Validity: real gases deviate at high pressure (molecular volume matters) and at low temperature near condensation (attractions matter). Equations such as van der Waals or reference equations of state are used there.',
          'Measurement: pressure with manometers or gauges, temperature with calibrated thermometers, amount from mass and molar mass.',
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
        validity: 'Low density, temperatures well above condensation.' },
      { expr: 'P·V = N·k_B·T', name: 'Ideal gas law (molecular form)', variables: [
        { symbol: 'N', meaning: 'number of molecules', unit: '1' },
        { symbol: 'k_B', meaning: 'Boltzmann constant, 1.380 649 × 10⁻²³ J/K (exact)', unit: 'J/K' }] },
    ],
    analogy: { text: 'Balls bouncing in a box: more balls, faster balls or a smaller box all mean more hits on the walls.', limits: 'Real molecules have size and attract each other weakly; the simple picture ignores both, which is why it fails for dense or cold gases.' },
    misconceptions: [
      { claim: 'Doubling the temperature from 10 °C to 20 °C doubles the pressure.', correction: 'Only kelvin temperatures are proportional: 283 K → 293 K is a rise of about 3.5 %.' },
    ],
    prerequisites: [],
    related: ['second-law-of-thermodynamics', 'mole-and-avogadro-constant'],
    simulations: ['ideal-gas'],
    views: [{ label: 'Phases', route: '#/atomic/phases' }],
    terms: ['pressure', 'absolute-temperature', 'kelvin'],
    sources: ['hyperphysics-ideal-gas', 'codata-2018'],
    keywords: ['pressure', 'volume', 'temperature', 'kinetic theory', 'piston', 'Boyle', 'Charles'],
  },
  {
    slug: 'second-law-of-thermodynamics',
    title: 'Second law of thermodynamics and entropy',
    aliases: ['entropy', 'second law', 'arrow of time'],
    discipline: 'physics',
    taxonomy: [...THERMO, 'laws-of-thermodynamics'],
    summary: 'Heat flows on its own only from hot to cold, no engine turns all heat into work, and total entropy never decreases.',
    levels: {
      foundational: {
        body: [
          'Heat (energy moving because of a temperature difference) flows by itself only from hot things to cold things. A hot drink cools to room temperature; a cold room never warms the drink up.',
          'A fridge can move heat from cold to hot, but only by using energy from the plug. Entropy is a measure of how spread out energy is, and in a closed system it never goes down.',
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
          'For a reversible transfer dS = δQ/T. For an isolated system ΔS ≥ 0, with equality only for reversible processes. Statistically, S = k_B ln Ω, where Ω is the number of microscopic arrangements consistent with the macroscopic state.',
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
      { claim: 'Living things break the second law by creating order.', correction: 'They are open systems; they lower their own entropy by raising the entropy of their surroundings more (e.g. by releasing heat).' },
      { claim: 'Entropy simply means disorder.', correction: '“Disorder” is a loose picture. Entropy counts the microscopic arrangements available to a system; sometimes the higher-entropy state looks more ordered (e.g. some crystallisations).' },
    ],
    openQuestions: ['Why the early universe had such low entropy — the origin of the thermodynamic arrow of time — is an open question in cosmology.'],
    prerequisites: ['conservation-of-energy'],
    related: ['ideal-gas-law', 'blackbody-radiation', 'heat-engine-efficiency'],
    simulations: [],
    views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }],
    terms: ['entropy', 'heat'],
    sources: ['hyperphysics-second-law', 'carnot-1824'],
    keywords: ['heat engine', 'refrigerator', 'Carnot', 'Clausius', 'Kelvin'],
  },
  {
    slug: 'blackbody-radiation',
    title: 'Black-body (thermal) radiation',
    aliases: ['thermal radiation', 'Planck’s law', 'Wien’s law', 'Stefan–Boltzmann law', 'blackbody'],
    discipline: 'physics',
    taxonomy: [...THERMO, 'heat-temperature'],
    summary: 'Every object glows with light whose colour and brightness depend on its temperature; hotter means brighter and bluer.',
    levels: {
      foundational: {
        body: [
          'Everything warmer than absolute zero gives off light (electromagnetic radiation). Cool objects such as people glow in infrared, which our eyes cannot see. A stove ring heated enough glows red, then orange.',
          'A black body is an ideal object that absorbs all light falling on it. It is also the best possible emitter at each temperature.',
        ],
      },
      intermediate: {
        body: [
          'Wien’s displacement law: the wavelength of peak emission is inversely proportional to temperature. Stefan–Boltzmann law: the total power radiated per square metre grows as T⁴.',
          'Kirchhoff’s law: a good absorber at a wavelength is an equally good emitter at that wavelength.',
        ],
      },
      advanced: {
        body: [
          'Planck’s law gives the spectral radiance of a black body; it required the assumption that energy is exchanged in quanta hν, the start of quantum physics.',
          'Validity: real surfaces emit a fraction ε (emissivity) of the black-body value, often wavelength-dependent. The cosmic microwave background is the most perfect black body measured.',
          'Measurement: radiometers and spectrometers compare an object’s spectrum with Planck curves; this is how star and planet temperatures are found.',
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
        { symbol: 'σ', meaning: 'Stefan–Boltzmann constant', unit: 'W m⁻² K⁻⁴' }], validity: 'Ideal black body; multiply by emissivity ε for real surfaces.' },
    ],
    misconceptions: [
      { claim: 'Black bodies look black.', correction: 'Only when cold. A hot black body glows; the Sun is close to a black body.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['photoelectric-effect', 'stellar-spectral-classification'],
    simulations: [],
    views: [{ label: 'Thermal radiation', route: '#/spectral/thermal' }, { label: 'CMB', route: '#/cosmic/cmb' }],
    terms: ['black-body', 'emissivity'],
    sources: ['planck-1914', 'nasa-glossary', 'fixsen-2009'],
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
          'Transverse waves (light, waves on a string) vibrate across the direction of travel; longitudinal waves (sound in air) vibrate along it.',
          'The speed is set by the medium. When a wave enters a new medium its frequency stays the same and its wavelength changes. Amplitude (the size of the vibration) sets the energy carried, not the speed.',
          'Waves add where they overlap (superposition), producing interference, standing waves and beats.',
        ],
      },
      advanced: {
        body: [
          'A sinusoidal travelling wave is y(x,t) = A sin(kx − ωt) with k = 2π/λ and ω = 2πf, so v = ω/k = fλ. It solves the wave equation ∂²y/∂t² = v² ∂²y/∂x².',
          'For a string, v = √(T/μ) (tension over linear density). In dispersive media v depends on frequency, and the group velocity (speed of energy) differs from the phase velocity.',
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
    analogy: { text: 'A stadium “Mexican wave”: the wave goes round the stadium, but each person only stands up and sits down.', limits: 'People react to neighbours by choice and delay; physical waves follow from forces in the medium and obey superposition.' },
    misconceptions: [
      { claim: 'Higher-frequency sound travels faster.', correction: 'In air all audible frequencies travel at essentially the same speed; higher frequency means shorter wavelength.' },
    ],
    prerequisites: [],
    related: ['refraction-and-snells-law', 'electromagnetic-spectrum'],
    simulations: ['wave-lab'],
    views: [{ label: 'Wave laboratory', route: '#/spectral/lab' }, { label: 'Acoustics', route: '#/spectral/acoustics' }],
    terms: ['wavelength', 'frequency', 'amplitude'],
    sources: ['hyperphysics-wave-relation', 'rayleigh-1894-vol1'],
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
          'Entering a higher-index material, the refracted angle is smaller than the incident angle. Leaving a dense material at a steep enough angle, light cannot get out at all — total internal reflection, used in optical fibres.',
          'Because n depends slightly on wavelength (dispersion), prisms split white light into colours.',
        ],
      },
      advanced: {
        body: [
          'Snell’s law n₁ sin θ₁ = n₂ sin θ₂ follows from Fermat’s principle of least time or from the boundary conditions on electromagnetic fields. The critical angle is θ_c = arcsin(n₂/n₁) for n₁ > n₂.',
          'Validity: geometric optics applies when features are much larger than the wavelength; otherwise diffraction must be included. Indices are measured with refractometers or minimum-deviation prisms.',
        ],
      },
    },
    equations: [
      { expr: 'n = c / v', name: 'Refractive index', variables: [
        { symbol: 'n', meaning: 'refractive index', unit: '1' }, { symbol: 'c', meaning: 'speed of light in vacuum, 299 792 458 m/s (exact)', unit: 'm/s' }, { symbol: 'v', meaning: 'speed of light in the medium', unit: 'm/s' }] },
      { expr: 'n₁ · sin θ₁ = n₂ · sin θ₂', name: 'Snell’s law', variables: [
        { symbol: 'n₁, n₂', meaning: 'indices of the first and second media', unit: '1' },
        { symbol: 'θ₁, θ₂', meaning: 'angles from the normal, incident and refracted', unit: 'rad' }],
        validity: 'Smooth, isotropic interfaces; geometric-optics scale.' },
    ],
    misconceptions: [
      { claim: 'Light bends because it hits the surface at an angle and “slips”.', correction: 'Bending follows from the change of speed; at normal incidence the light slows but does not bend.' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength'],
    related: ['electromagnetic-spectrum'],
    simulations: ['geometric-optics'],
    views: [{ label: 'Ray optics', route: '#/spectral/optics' }, { label: 'Wave optics', route: '#/spectral/waveoptics' }],
    terms: ['refractive-index', 'total-internal-reflection'],
    sources: ['hyperphysics-refraction', 'southall-1910', 'huygens-1912'],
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
          'Light is one member of a family of electromagnetic waves — waves of electric and magnetic fields that can travel through empty space. The family runs from long radio waves through microwaves, infrared, visible light and ultraviolet to X-rays and gamma rays.',
          'They differ only in wavelength. Your phone uses radio waves, a microwave oven uses microwaves, and a hospital uses X-rays, but all travel at the speed of light.',
        ],
      },
      intermediate: {
        body: [
          'Shorter wavelength means higher frequency and more energy per photon. That is why ultraviolet can damage skin cells and X-rays can pass through soft tissue, while radio waves carry too little energy per photon to break chemical bonds.',
          'Earth’s atmosphere blocks much of the spectrum, which is why X-ray and much infrared astronomy is done from space.',
        ],
      },
      advanced: {
        body: [
          'In vacuum all electromagnetic waves travel at c = 299 792 458 m/s (exact by definition of the metre). Each photon carries E = hf.',
          'Band boundaries (e.g. where ultraviolet ends and X-rays begin) are conventions set by standards bodies rather than physical edges.',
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
      { claim: 'All “radiation” is radioactive and dangerous.', correction: 'Radiation just means energy travelling outward. Only short-wavelength (ionising) radiation can knock electrons off atoms.' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength'],
    related: ['blackbody-radiation', 'photoelectric-effect', 'refraction-and-snells-law'],
    simulations: ['wave-lab'],
    views: [{ label: 'Spectrum atlas', route: '#/spectral' }, { label: 'Light and atmosphere', route: '#/spectral/atmosphere' }],
    terms: ['photon', 'ionising-radiation'],
    sources: ['nasa-tour-ems', 'codata-2018'],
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
          'Rub a balloon on your hair and electrons move onto the balloon. Now it is negatively charged and sticks to a wall, and your hair stands up because each hair has the same charge and they repel.',
        ],
      },
      intermediate: {
        body: [
          'Charge is conserved and comes in whole multiples of the elementary charge e. Conductors (metals) let charges move freely; insulators (plastic, rubber) do not.',
          'The force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation.',
        ],
      },
      advanced: {
        body: [
          'In vacuum F = q₁q₂/(4πε₀r²). In a material, ε₀ is replaced by the permittivity ε, which weakens the force (water strongly so).',
          'Validity: exact for stationary point charges; moving charges also feel magnetic forces. Measured historically with torsion balances; today ε₀ is fixed by measured constants (CODATA).',
        ],
      },
    },
    equations: [
      { expr: 'F = q₁·q₂ / (4π·ε₀·r²)', name: 'Coulomb’s law', variables: [
        { symbol: 'F', meaning: 'force (positive = repulsive)', unit: 'N' },
        { symbol: 'q₁, q₂', meaning: 'charges', unit: 'C' },
        { symbol: 'ε₀', meaning: 'vacuum permittivity, 8.854 187 8128 × 10⁻¹² F/m', unit: 'F/m' },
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
    sources: ['ellingson-2018-vol1', 'codata-2018'],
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
          'An electric field is the region around a charge where other charges feel a push or pull. We draw it with field lines that point the way a positive charge would be pushed.',
          'A charged comb can lift scraps of paper without touching them: its field reaches out through the air.',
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
        { symbol: 'V', meaning: 'potential difference', unit: 'V' }, { symbol: 'd', meaning: 'distance along the field', unit: 'm' }], validity: 'Uniform field only (e.g. between large parallel plates).' },
    ],
    misconceptions: [
      { claim: 'Field lines are real strings or paths that charges follow.', correction: 'They are a drawing aid for the force direction; a moving charge can cross field lines because it has inertia.' },
    ],
    prerequisites: ['electric-charge-and-coulombs-law'],
    related: ['magnetic-field-of-a-current', 'rc-circuit-time-constant'],
    simulations: [],
    views: [{ label: 'Electric fields', route: '#/spectral/fields' }],
    terms: ['electric-field-strength', 'voltage'],
    sources: ['hyperphysics-electric-field', 'ellingson-2018-vol1'],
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
      { expr: 'P = V · I = I²R', name: 'Electrical power', variables: [
        { symbol: 'P', meaning: 'power', unit: 'W' }, { symbol: 'V', meaning: 'potential difference across the component', unit: 'V' },
        { symbol: 'I', meaning: 'current', unit: 'A' }, { symbol: 'R', meaning: 'resistance (I²R form: resistors only)', unit: 'Ω' }] },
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
    summary: 'Charge is conserved at every junction and energy around every loop; these two rules explain series and parallel circuits.',
    levels: {
      foundational: {
        body: [
          'In a series circuit components sit one after another in a single loop, so the same current passes through each. In a parallel circuit each component has its own branch, so each gets the full battery voltage.',
          'In a string of bulbs wired in series, one broken bulb opens the loop; an open circuit carries no current, so they all go out. Home sockets are wired in parallel, so switching off one lamp leaves the others on.',
        ],
      },
      intermediate: {
        body: [
          'Junction rule: the current flowing into any junction equals the current flowing out (charge is not created or lost). Loop rule: around any closed loop, the voltage rises from sources equal the voltage drops across components (energy per charge is conserved).',
          'Series resistances add: R = R₁ + R₂ + … Parallel resistances combine as 1/R = 1/R₁ + 1/R₂ + …, so adding a branch lowers the total resistance and raises the current drawn from the supply.',
        ],
        steps: ['Label a current in every branch.', 'Write the junction rule at every junction but one (the last one gives no new equation).', 'Write the loop rule for independent loops.', 'Solve the simultaneous equations (a negative answer just means the current runs the other way).'],
      },
      advanced: {
        body: [
          'Kirchhoff’s current law is charge conservation; the voltage law follows from the electrostatic field being conservative. Nodal analysis picks a ground (reference) node, writes the current law at every other node in terms of the unknown node voltages, and solves the linear system G·e = S (conductance matrix times node voltages equals the source terms).',
          'Validity: the rules hold for lumped circuits. MIT’s 6.002 course states the conditions (the lumped matter discipline): no changing magnetic flux outside the circuit elements and no net charge building up inside them. Under these constraints Maxwell’s equations reduce to the two algebraic rules.',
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
      { claim: 'Adding more bulbs in parallel makes each one dimmer.', correction: 'With an ideal supply each parallel bulb still gets the full voltage and keeps its brightness; the supply simply delivers more total current. A real battery has internal resistance, so in practice the bulbs do dim a little as more are added.' },
    ],
    history: [{ text: 'Gustav Kirchhoff stated the junction and loop laws in 1845.', source: 'kirchhoff-1845' }],
    prerequisites: ['current-voltage-resistance'],
    related: ['rc-circuit-time-constant', 'alternating-and-direct-current', 'kirchhoff-circuit-laws', 'series-parallel-resistors', 'voltage-divider'],
    simulations: ['circuit-builder'],
    views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }],
    terms: ['series-circuit', 'parallel-circuit'],
    sources: ['kirchhoff-1845', 'mit-6002-l2-kvl-kcl', 'mit-6002-l3-thevenin', 'mit-802-ch7-dc-circuits', 'hyperphysics-ohm',
      'hyperphysics-dc-series-parallel', 'hyperphysics-household-wiring', 'hyperphysics-batteries-bulbs'],
    crossField: [
      {
        discipline: 'engineering',
        concept: 'kirchhoff-circuit-laws',
        text: [
          'In engineering the same two rules are called KCL and KVL — Σi = 0 at every node, Σv = 0 round every loop — and are the starting point of systematic circuit analysis. MIT’s 6.002 course presents them as what Maxwell’s equations reduce to under the lumped matter discipline: no changing magnetic flux outside the circuit elements and no net charge building up inside them.',
          'Instead of labelling a current in every branch, engineers usually use the node method: pick a ground node, take the other node voltages as the unknowns, write KCL at every node except ground, and solve the linear system G·e = S (conductance matrix times node voltages equals the sources). Each element’s voltage and current are labelled so that current enters the + terminal, which makes v·i the power the element consumes.',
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
          'In a computer chip, each transistor’s gate behaves like a small capacitor, so a logic signal cannot switch instantly: it rises and falls gradually as the gate charges and discharges through the circuit’s resistance, delaying each stage. More resistance, or more capacitance, slows the charging and discharging down.',
        ],
      },
      intermediate: {
        body: [
          'Capacitance C = Q/V: the charge stored per volt, in farads. When a charged capacitor discharges through a resistor R, the voltage falls quickly at first and then more slowly, because the current is proportional to the remaining voltage.',
          'The product R·C has units of seconds and is called the time constant τ. After one τ the voltage has fallen to 1/e (about 37 %) of its starting value, and each further τ divides it by e again, so it approaches zero without ever quite reaching it.',
        ],
      },
      advanced: {
        body: [
          'The loop rule gives RC·dV/dt + V = 0 for discharge, so V(t) = V₀e^(−t/RC). Charging an initially uncharged capacitor from a source V_s: V(t) = V_s(1 − e^(−t/RC)). Stored energy is ½CV².',
          'Validity: ideal capacitor and resistor with constant R and C; a real capacitor passes a small leakage current through its dielectric. Because ln(V/V₀) = −t/RC during discharge, a plot of ln V against t is a straight line of slope −1/RC, so τ can be read from that slope or from the time the voltage takes to fall to V₀/e.',
        ],
      },
    },
    equations: [
      { expr: 'Q = C · V', name: 'Capacitance', variables: [
        { symbol: 'Q', meaning: 'charge on one plate', unit: 'C' }, { symbol: 'C', meaning: 'capacitance', unit: 'F' }, { symbol: 'V', meaning: 'voltage across the capacitor', unit: 'V' }] },
      { expr: 'V(t) = V₀ · e^(−t/τ),  τ = R·C', name: 'Discharge', variables: [
        { symbol: 'V₀', meaning: 'initial voltage', unit: 'V' }, { symbol: 't', meaning: 'time since discharge began', unit: 's' },
        { symbol: 'τ', meaning: 'time constant', unit: 's' }, { symbol: 'R', meaning: 'resistance in the loop', unit: 'Ω' }], validity: 'Ideal components, constant R and C.' },
      { expr: 'V(t) = V_s · (1 − e^(−t/τ))', name: 'Charging from a constant source', variables: [{ symbol: 'V_s', meaning: 'source voltage', unit: 'V' }],
        validity: 'Capacitor uncharged at t = 0; ideal components. From a starting voltage V₀ the general form is V(t) = V_s + (V₀ − V_s)·e^(−t/τ).' },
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
      'hyperphysics-capacitance', 'hyperphysics-parallel-plate', 'hyperphysics-dielectric', 'hyperphysics-capacitor-charging', 'hyperphysics-capacitor-energy'],
    crossField: [
      {
        discipline: 'engineering',
        concept: 'rc-time-constant',
        text: [
          'In engineering the RC time constant is a timing quantity. MIT’s 6.002 course introduces capacitors through a practical problem: the gate of a MOSFET behaves as a capacitor, so a chain of logic gates cannot switch instantly and each stage adds a delay set by RC charging.',
          'Engineers treat the capacitor as an ideal lumped element, i = C·dv/dt, and replace the rest of the circuit by its Thévenin equivalent — one source behind one resistance. Every such circuit then obeys RC·dv_C/dt + v_C = v_I, with the general step response v_C = V_I + (V₀ − V_I)·e^(−t/RC) covering charging and discharging alike. The engineering page works from this form.',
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
          'Mains electricity from a wall socket is AC because generators naturally produce it and transformers can easily change its voltage. Phones and laptops convert it to DC in their chargers.',
        ],
      },
      intermediate: {
        body: [
          'A sinusoidal AC voltage swings between +V_peak and −V_peak. Its effective or rms (root-mean-square) value is the steady DC voltage that would heat a resistor equally. Household voltages are quoted as rms values.',
          'Transformers work only with changing current (they rely on induction), which is why AC dominates power grids: high voltage for transmission, low voltage for use.',
        ],
      },
      advanced: {
        body: [
          'For V(t) = V_peak sin(ωt), the mean of sin² over a cycle is ½, so V_rms = V_peak/√2. Average power is P = V_rms·I_rms·cos φ, where φ is the phase difference between voltage and current (cos φ is the power factor).',
          'Capacitors and inductors have frequency-dependent impedance, so AC circuits need phasors. Validity: rms = peak/√2 holds only for pure sine waves.',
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
      { claim: 'AC delivers no energy on average because it averages to zero.', correction: 'The current averages to zero but power depends on current squared, which is always positive.' },
    ],
    prerequisites: ['current-voltage-resistance'],
    related: ['faradays-law-of-induction', 'rc-circuit-time-constant', 'electrical-power-dissipation'],
    simulations: ['ac-dc'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['rms-value', 'alternating-current', 'direct-current'],
    sources: ['hyperphysics-ac-power'],
    keywords: ['mains', 'transformer', 'sine wave', 'power factor', 'rectifier'],
  },
  {
    slug: 'magnetic-field-of-a-current',
    title: 'Magnetic field of a current (Biot–Savart law)',
    aliases: ['Biot–Savart law', 'Biot-Savart', 'field around a wire', 'right-hand grip rule', 'Ampère’s law', 'electromagnetism'],
    discipline: 'physics',
    taxonomy: [...EM, 'magnetism'],
    summary: 'Every electric current makes a magnetic field that circles it; Biot–Savart gives each bit of current’s contribution.',
    levels: {
      foundational: {
        body: [
          'A magnetic field is the region where magnets and moving charges feel a magnetic force. Moving electric charge — a current — always makes one.',
          'Hold a compass near a wire connected to a battery and the needle swings: the current’s field pushes it. Around a straight wire the field lines are circles centred on the wire.',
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
          'μ₀ = 1/(ε₀c²) ≈ 1.2566 × 10⁻⁶ N/A² (from the CODATA ε₀ and the exact c). Validity: steady currents (magnetostatics); for changing fields Maxwell’s displacement current must be added.',
          'Measurement: Hall-effect probes, search coils (via induction) or fluxgate magnetometers.',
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
        { symbol: 'r', meaning: 'distance from the element to the field point', unit: 'm' }], validity: 'Steady currents; vacuum or non-magnetic surroundings.' },
      { expr: 'B = μ₀ · I / (2π r)', name: 'Long straight wire', variables: [
        { symbol: 'B', meaning: 'magnetic flux density', unit: 'T' }, { symbol: 'r', meaning: 'perpendicular distance from the wire', unit: 'm' }],
        validity: 'Wire much longer than r.' },
    ],
    analogy: { text: 'Like a whirlpool around a drain: the field swirls around the current.', limits: 'Nothing flows around the wire; the field is a property of space that exerts forces on moving charges and magnets.' },
    misconceptions: [
      { claim: 'Magnetic field lines start at north and end at south poles.', correction: 'Magnetic field lines never end; they form closed loops (there are no isolated magnetic poles).' },
    ],
    prerequisites: ['current-voltage-resistance'],
    related: ['solenoid-magnetic-field', 'faradays-law-of-induction', 'electric-field'],
    simulations: ['magnetic-field'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['magnetic-field', 'tesla', 'right-hand-rule'],
    sources: ['hyperphysics-biot-savart', 'hyperphysics-wire-field', 'codata-2018'],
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
          'A solenoid is a wire wound into a long coil. When current flows, the small fields of all the turns add together into a strong, even field along the inside of the coil.',
          'Wrap the coil round an iron nail and you have an electromagnet: a magnet you can switch on and off, as in scrapyard cranes and door locks.',
        ],
      },
      intermediate: {
        body: [
          'Inside a long solenoid the field depends on the current and on how tightly the turns are packed (turns per metre), not on the coil’s width. Outside, the field is weak and looks like that of a bar magnet, with a north end and a south end.',
          'An iron core multiplies the field because the iron itself becomes magnetised.',
        ],
      },
      advanced: {
        body: [
          'From Ampère’s law on a rectangular path, B = μ₀nI inside an ideal (infinitely long) solenoid, with n = N/L. With a core of relative permeability μ_r, B ≈ μ_r μ₀ n I until the core saturates.',
          'Validity: a good approximation at the centre of a coil much longer than its diameter; near the ends the field falls to about half. Iron is non-linear (saturation, hysteresis).',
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
      { claim: 'A wider coil gives a stronger field.', correction: 'For a long solenoid the inside field depends on turns per metre and current, not on the diameter.' },
    ],
    prerequisites: ['magnetic-field-of-a-current'],
    related: ['faradays-law-of-induction'],
    simulations: ['magnetic-field'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['solenoid', 'electromagnet'],
    sources: ['hyperphysics-solenoid'],
    keywords: ['coil', 'iron core', 'relay', 'MRI magnet', 'Ampère'],
  },
  {
    slug: 'faradays-law-of-induction',
    title: 'Faraday’s law and electromagnetic induction',
    aliases: ['electromagnetic induction', 'Lenz’s law', 'induced EMF', 'generator principle'],
    discipline: 'physics',
    taxonomy: [...EM, 'electromagnetic-induction'],
    summary: 'A changing magnetic field through a coil induces a voltage; this runs every generator and transformer.',
    levels: {
      foundational: {
        body: [
          'Move a magnet in and out of a coil of wire and a current flows in the coil — but only while the magnet is moving. This is electromagnetic induction.',
          'Power stations use it: turbines spin magnets past coils (or coils past magnets) to generate electricity. A bicycle dynamo does the same on a small scale.',
        ],
      },
      intermediate: {
        body: [
          'The induced voltage (EMF) depends on how fast the magnetic flux through the coil changes and on the number of turns. Flux is the field strength times the area it passes through.',
          'Lenz’s law: the induced current flows so that its own magnetic field opposes the change that caused it. That is why it takes effort to turn a generator that is supplying current.',
        ],
      },
      advanced: {
        body: [
          'EMF = −N dΦ_B/dt with Φ_B = ∫B·dA. The minus sign expresses Lenz’s law and energy conservation. In Maxwell’s form, ∮E·dl = −dΦ_B/dt: a changing magnetic field creates a circulating electric field.',
          'Validity: classical electrodynamics, exact. Applications: transformers (V_s/V_p = N_s/N_p for ideal ones), induction cooktops, eddy-current brakes.',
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
      { claim: 'A strong stationary magnet inside a coil makes a current.', correction: 'Only a changing flux induces an EMF.' },
    ],
    history: [{ text: 'Michael Faraday reported his induction experiments in the Philosophical Transactions in 1832.', source: 'faraday-1832' }],
    prerequisites: ['magnetic-field-of-a-current'],
    related: ['solenoid-magnetic-field', 'alternating-and-direct-current'],
    simulations: ['induction'],
    views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }],
    terms: ['magnetic-flux', 'emf'],
    sources: ['hyperphysics-faraday', 'faraday-1832', 'faraday-1852'],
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
          'Shine light on a metal and electrons can be knocked out. Surprisingly, dim blue or ultraviolet light can do it while bright red light cannot.',
          'The explanation is that light arrives in tiny packets of energy called photons. Each electron absorbs one photon, and a red photon simply does not carry enough energy. Solar panels and camera sensors rely on light being absorbed photon by photon.',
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
          'K_max = hf − φ. K_max is measured with the stopping voltage V_s, where eV_s = K_max; plotting V_s against f gives a straight line of slope h/e.',
          'Light shows wave behaviour (interference) and particle behaviour (photon counting); quantum mechanics describes both with one theory. Validity: this simple model ignores multi-photon absorption at very high intensities.',
        ],
      },
    },
    equations: [
      { expr: 'K_max = h·f − φ', name: 'Einstein’s photoelectric equation', variables: [
        { symbol: 'K_max', meaning: 'maximum kinetic energy of emitted electrons', unit: 'J' },
        { symbol: 'h', meaning: 'Planck constant', unit: 'J·s' },
        { symbol: 'f', meaning: 'light frequency', unit: 'Hz' },
        { symbol: 'φ', meaning: 'work function of the surface', unit: 'J' }], validity: 'One photon per electron (ordinary intensities).' },
      { expr: 'e · V_s = K_max', name: 'Stopping voltage', variables: [
        { symbol: 'e', meaning: 'elementary charge', unit: 'C' }, { symbol: 'V_s', meaning: 'stopping voltage', unit: 'V' }] },
    ],
    misconceptions: [
      { claim: 'Brighter light gives the electrons more energy.', correction: 'Brightness changes the number of electrons; frequency sets their maximum energy.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['atomic-energy-levels', 'blackbody-radiation', 'heisenberg-uncertainty-principle'],
    simulations: [],
    views: [{ label: 'Semiconductors', route: '#/engineering/semiconductors' }, { label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['photon', 'work-function'],
    sources: ['hyperphysics-photoelectric', 'codata-2018'],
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
          'Momentum is mass times velocity. For an electron confined inside an atom, the uncertainty in momentum is large, which is why electrons cannot sit still at the nucleus and atoms have a size.',
          'A similar relation links energy and time: short-lived states have a spread of energies, which broadens spectral lines.',
        ],
      },
      advanced: {
        body: [
          'Δx·Δp ≥ ħ/2, where Δ denotes the standard deviation of repeated measurements on identically prepared systems. It follows from the non-commutation [x, p] = iħ.',
          'Validity: exact within quantum mechanics. The energy–time relation is of a different character, because time is not an operator; it is usually stated for lifetimes and line widths.',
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
      { claim: 'The uncertainty comes from the measurement disturbing the particle.', correction: 'Disturbance happens, but the principle is more basic: a quantum state does not have sharp values of both quantities at once.' },
    ],
    openQuestions: ['How to interpret the quantum state (what “really” happens in a measurement) remains debated; the predictions themselves are not in dispute.'],
    prerequisites: ['photoelectric-effect'],
    related: ['particle-in-a-box', 'quantum-tunnelling'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction'],
    sources: ['hyperphysics-uncertainty'],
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
          'So the trapped particle can only have certain energies — its energy is quantised (comes in steps). This is why atoms give out light of particular colours.',
        ],
      },
      intermediate: {
        body: [
          'Allowed waves have a whole number n of half-wavelengths across the box. Shorter wavelengths mean higher momentum (de Broglie: λ = h/p), so energy rises as n².',
          'The lowest energy is not zero: a confined particle always jiggles (zero-point energy). Smaller boxes give bigger gaps between levels — used in quantum-dot displays, where dot size sets the colour.',
        ],
      },
      advanced: {
        body: [
          'Solving the time-independent Schrödinger equation with ψ = 0 at the walls gives Eₙ = n²h²/(8mL²), n = 1, 2, 3 … with ψₙ = √(2/L) sin(nπx/L).',
          'Validity: idealised infinitely high walls; real (finite) wells have a finite number of bound states and waves that leak into the walls (see tunnelling).',
        ],
      },
    },
    equations: [
      { expr: 'Eₙ = n² · h² / (8 m L²)', name: 'Infinite square well levels', variables: [
        { symbol: 'Eₙ', meaning: 'energy of level n', unit: 'J' }, { symbol: 'n', meaning: 'quantum number 1, 2, 3 …', unit: '1' },
        { symbol: 'h', meaning: 'Planck constant', unit: 'J·s' }, { symbol: 'm', meaning: 'particle mass', unit: 'kg' }, { symbol: 'L', meaning: 'box width', unit: 'm' }],
        validity: 'Infinitely high walls, one dimension, non-relativistic.' },
      { expr: 'λ = h / p', name: 'de Broglie wavelength', variables: [{ symbol: 'p', meaning: 'momentum', unit: 'kg·m/s' }] },
    ],
    analogy: { text: 'A guitar string fixed at both ends can only play its fundamental note and the harmonics.', limits: 'The string’s wave is a physical displacement; the quantum wavefunction is a probability amplitude, and its square gives where the particle is likely to be found.' },
    misconceptions: [
      { claim: 'The particle bounces back and forth inside the box like a ball.', correction: 'In a stationary state the probability distribution does not move; the particle has no definite path.' },
    ],
    prerequisites: ['wave-speed-frequency-wavelength', 'heisenberg-uncertainty-principle'],
    related: ['quantum-tunnelling', 'atomic-energy-levels'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction', 'quantisation'],
    sources: ['mott-1930', 'schrodinger-1928', 'debroglie-1930'],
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
          'This is not common sense, but it is real and useful: it explains how some radioactive nuclei emit alpha particles, and it is how scanning tunnelling microscopes see individual atoms.',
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
    analogy: { text: 'Gurney and Condon compared it to a ball slipping through a mountain rather than over it.', limits: 'Nothing digs a hole; the particle is never “caught” inside the barrier with negative kinetic energy in any measurable way.' },
    misconceptions: [
      { claim: 'Tunnelling lets particles gain energy for free.', correction: 'Energy is conserved; the particle leaves the barrier with the same energy it came in with.' },
    ],
    history: [{ text: 'Gurney and Condon proposed in 1928 that alpha decay happens by tunnelling.', source: 'gurney-condon-1928' }],
    prerequisites: ['particle-in-a-box'],
    related: ['radioactive-decay-and-half-life'],
    simulations: ['quantum-wells'],
    views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }],
    terms: ['wavefunction'],
    sources: ['condon-morse-1929', 'gurney-condon-1928'],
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
          'Main decay types: alpha (a helium-4 nucleus), beta (an electron or positron) and gamma (a high-energy photon, often following alpha or beta).',
          'For example, plutonium-238, used to power deep-space probes, has a half-life of 87.7 years.',
        ],
      },
      advanced: {
        body: [
          'N(t) = N₀e^(−λt); mean lifetime τ = 1/λ; half-life t½ = ln 2/λ ≈ 0.693τ. Activity A = λN (becquerels).',
          'For small samples the number decaying in a fixed interval follows a binomial (≈ Poisson) distribution, so counts fluctuate by about √N; the smooth exponential is the average.',
          'Validity: decay constants are essentially independent of temperature, pressure and chemistry (tiny exceptions exist for electron capture in some ions). Measured by counting decays (Geiger–Müller, scintillation detectors) or, for very long half-lives, by measuring activity and the number of atoms.',
        ],
      },
    },
    equations: [
      { expr: 'N(t) = N₀ · e^(−λ t)', name: 'Exponential decay', variables: [
        { symbol: 'N(t)', meaning: 'nuclei remaining at time t', unit: '1' }, { symbol: 'N₀', meaning: 'initial number', unit: '1' },
        { symbol: 'λ', meaning: 'decay constant (probability per unit time)', unit: 's⁻¹' }, { symbol: 't', meaning: 'time', unit: 's' }],
        validity: 'Large N (the expected value); single isotope without in-growth.' },
      { expr: 't½ = ln 2 / λ = 0.693 τ', name: 'Half-life', variables: [
        { symbol: 't½', meaning: 'half-life', unit: 's' }, { symbol: 'τ', meaning: 'mean lifetime 1/λ', unit: 's' }] },
      { expr: 'A = λ · N', name: 'Activity', variables: [{ symbol: 'A', meaning: 'decays per second', unit: 'Bq' }] },
    ],
    analogy: { text: 'Popcorn in a pan, or a crowd each flipping a coin every minute and leaving on heads.', limits: 'Popcorn pops more as it heats; nuclei have a fixed chance per unit time that does not depend on age or surroundings.' },
    misconceptions: [
      { claim: 'After two half-lives the material is all gone.', correction: 'After two half-lives a quarter remains; the amount halves again in each half-life.' },
      { claim: 'An old nucleus is “due” to decay.', correction: 'The decay probability per second is the same for every nucleus of a kind, whatever its age.' },
    ],
    prerequisites: [],
    related: ['quantum-tunnelling', 'rc-circuit-time-constant', 'stellar-nuclear-fusion', 'exponential-growth-decay', 'probability-basics'],
    simulations: ['radioactive-decay'],
    views: [{ label: 'Nuclei', route: '#/atomic/nuclei' }],
    terms: ['half-life', 'decay-constant', 'isotope'],
    sources: ['hyperphysics-half-life', 'nubase2020', 'doe-std-1128'],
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
          'A consequence is that a moving clock runs slow compared with yours — time dilation. At everyday speeds the effect is tiny, but precise atomic clocks carried on fast aircraft and satellites detect it.',
        ],
      },
      intermediate: {
        body: [
          'The two postulates: the laws of physics are the same in every inertial frame, and the speed of light in vacuum is the same for all observers. Together they force time and space measurements to depend on relative motion.',
          'Effects grow with speed: time dilation, length contraction along the direction of motion, and the relativity of simultaneity. Nothing with mass can reach light speed.',
        ],
      },
      advanced: {
        body: [
          'A clock moving at speed v records proper time τ = t√(1 − v²/c²) = t/γ. Momentum becomes p = γmv and energy E = γmc², reducing to E = mc² at rest.',
          'Validity: inertial frames without significant gravity; general relativity adds gravitational time dilation. Tested with particle lifetimes in accelerators, atomic clocks flown on aircraft and satellites.',
        ],
      },
    },
    equations: [
      { expr: 'τ = t · √(1 − v²/c²) = t / γ', name: 'Time dilation', variables: [
        { symbol: 'τ', meaning: 'time on the moving clock (proper time)', unit: 's' },
        { symbol: 't', meaning: 'time in the observer’s frame', unit: 's' },
        { symbol: 'v', meaning: 'relative speed', unit: 'm/s' }, { symbol: 'c', meaning: 'speed of light', unit: 'm/s' },
        { symbol: 'γ', meaning: 'Lorentz factor 1/√(1 − v²/c²)', unit: '1' }], validity: 'Inertial frames, flat spacetime.' },
      { expr: 'E = γ · m · c²', name: 'Total energy', variables: [{ symbol: 'm', meaning: 'rest mass', unit: 'kg' }, { symbol: 'E', meaning: 'total energy', unit: 'J' }] },
    ],
    misconceptions: [
      { claim: 'Time dilation is just an illusion of signal delay.', correction: 'It remains after correcting for light travel time, and moving clocks really do record less elapsed time.' },
    ],
    prerequisites: ['electromagnetic-spectrum'],
    related: ['universal-gravitation'],
    simulations: [],
    views: [{ label: 'Relativity', route: '#/cosmic/relativity' }, { label: 'Tests of general relativity', route: '#/cosmic/grtests' }],
    terms: ['lorentz-factor'],
    sources: ['einstein-1905', 'einstein-1916', 'codata-2018'],
    keywords: ['Einstein', 'E = mc²', 'length contraction', 'spacetime'],
  },
];
