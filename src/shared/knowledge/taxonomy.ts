/**
 * Textbook table of contents for the Index (#/index). T-K1 owns this file.
 *
 * Rules (checked by tests/science/knowledge.test.ts):
 *  - Every node id is kebab-case and unique across the WHOLE tree (not just among siblings), so a
 *    node id alone identifies a heading. Ids are stable once published; content files depend on them.
 *  - The 12 roots are exactly the schema `Discipline` values (Phase 31 added psychology, philosophy, anthropology, history).
 *  - A concept's `taxonomy` is the chain of ids from a root down to the node it sits under, e.g.
 *    ['biology', 'cell-biology', 'cell-reproduction'].
 *  - `views` point only at routes that src/App.tsx actually renders (manifest §4, STATUS_REPORT §3).
 */
import type { Discipline, TaxonomyNode } from './schema';

const DISCIPLINES: Discipline[] = ['physics', 'astronomy', 'chemistry', 'biology', 'earth', 'atmosphere', 'mathematics', 'engineering', 'psychology', 'philosophy', 'anthropology', 'history'];

export const TAXONOMY: TaxonomyNode[] = [
  // ───────────────────────────── PHYSICS ─────────────────────────────
  {
    id: 'physics', label: 'Physics', blurb: 'Matter, energy, motion and the forces between them.',
    children: [
      {
        id: 'mechanics', label: 'Mechanics', blurb: 'How and why things move.',
        children: [
          { id: 'motion-forces', label: 'Motion and forces' },
          { id: 'energy-work', label: 'Energy, work and power' },
          { id: 'gravitation', label: 'Gravitation', views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }] },
          { id: 'fluids', label: 'Fluids: pressure, buoyancy and flow' },
        ],
      },
      {
        id: 'thermodynamics', label: 'Heat and thermodynamics',
        children: [
          { id: 'heat-temperature', label: 'Heat and temperature', views: [{ label: 'Thermal radiation', route: '#/spectral/thermal' }] },
          { id: 'gas-laws', label: 'Gases and kinetic theory' },
          { id: 'laws-of-thermodynamics', label: 'Laws of thermodynamics', views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }] },
        ],
      },
      {
        id: 'waves-optics', label: 'Waves, sound and light',
        views: [{ label: 'Wave laboratory', route: '#/spectral/lab' }],
        children: [
          { id: 'wave-properties', label: 'Wave properties', views: [{ label: 'Wave laboratory', route: '#/spectral/lab' }] },
          { id: 'sound', label: 'Sound and acoustics', views: [{ label: 'Acoustics', route: '#/spectral/acoustics' }, { label: 'Room acoustics', route: '#/spectral/roomacoustics' }] },
          {
            id: 'light-optics', label: 'Light and optics',
            views: [
              { label: 'Ray optics', route: '#/spectral/optics' },
              { label: 'Wave optics', route: '#/spectral/waveoptics' },
              { label: 'Polarisation', route: '#/spectral/polarisation' },
            ],
          },
          { id: 'electromagnetic-spectrum', label: 'The electromagnetic spectrum', views: [{ label: 'Spectrum atlas', route: '#/spectral' }] },
        ],
      },
      {
        id: 'electricity-magnetism', label: 'Electricity and magnetism',
        children: [
          { id: 'electrostatics', label: 'Charge and electric fields', views: [{ label: 'Electric fields', route: '#/spectral/fields' }] },
          { id: 'electric-circuits', label: 'Current and circuits', views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }] },
          { id: 'magnetism', label: 'Magnetism and magnetic fields' },
          { id: 'electromagnetic-induction', label: 'Electromagnetic induction', views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }] },
        ],
      },
      {
        // Phase 31
        id: 'time-physics', label: 'Time', blurb: 'Time in physics: spacetime, clocks and the direction of time.', views: [{ label: 'Time', route: '#/time' }],
        children: [
          { id: 'spacetime-causality', label: 'Spacetime, simultaneity and causality', views: [{ label: 'Relativity', route: '#/cosmic/relativity' }] },
          { id: 'arrow-of-time', label: 'Entropy and the arrow of time' },
          { id: 'clocks-standards', label: 'Clocks and time standards' },
        ],
      },
      {
        id: 'modern-physics', label: 'Modern physics',
        children: [
          { id: 'quantum-physics', label: 'Quantum physics', views: [{ label: 'Quantum laboratory', route: '#/atomic/quantum' }] },
          { id: 'nuclear-physics', label: 'Nuclei and radioactivity', views: [{ label: 'Nuclei', route: '#/atomic/nuclei' }] },
          { id: 'particle-physics', label: 'Particle physics', views: [{ label: 'Standard Model particles', route: '#/atomic/particles' }] },
          { id: 'relativity', label: 'Relativity', views: [{ label: 'Relativity', route: '#/cosmic/relativity' }, { label: 'Tests of general relativity', route: '#/cosmic/grtests' }] },
          // Phase 31
          { id: 'quantum-foundations', label: 'Measurement, decoherence and entanglement', views: [{ label: 'Alternate Dimensions', route: '#/dimensions' }] },
          { id: 'extra-dimensions', label: 'Extra dimensions and unification', views: [{ label: 'Alternate Dimensions', route: '#/dimensions' }] },
        ],
      },
    ],
  },

  // ──────────────────────────── ASTRONOMY ────────────────────────────
  {
    id: 'astronomy', label: 'Astronomy', blurb: 'Planets, stars, galaxies and the universe as a whole.',
    children: [
      {
        id: 'solar-system', label: 'The Solar System', views: [{ label: 'Solar system', route: '#/cosmic' }],
        children: [
          { id: 'sun-planets', label: 'The Sun and planets', views: [{ label: 'Plasma and the solar wind', route: '#/cosmic/plasma' }] },
          { id: 'orbits', label: 'Orbits and Kepler’s laws', views: [{ label: 'N-body gravity sandbox', route: '#/cosmic/sandbox' }, { label: 'Orbits and transfers', route: '#/engineering/space' }] },
          { id: 'earth-moon-sky', label: 'Earth, Moon and the sky' },
        ],
      },
      {
        id: 'stars', label: 'Stars', views: [{ label: 'Stars', route: '#/cosmic/stars' }],
        children: [
          { id: 'stellar-properties', label: 'Properties of stars', views: [{ label: 'Hertzsprung–Russell diagram', route: '#/cosmic/stars/hr' }] },
          { id: 'stellar-evolution', label: 'Lives of stars' },
          { id: 'compact-objects', label: 'White dwarfs, neutron stars and black holes', views: [{ label: 'Compact objects', route: '#/cosmic/compact' }] },
          { id: 'exoplanets', label: 'Exoplanets', views: [{ label: 'Planets around other stars', route: '#/cosmic/stars/planets' }] },
        ],
      },
      {
        id: 'galaxies', label: 'Galaxies',
        children: [
          { id: 'galaxy-structure', label: 'Galaxies and the Milky Way', views: [{ label: 'Galaxies', route: '#/cosmic/galaxies' }] },
          { id: 'interstellar-medium', label: 'Nebulae and the interstellar medium', views: [{ label: 'Nebulae', route: '#/cosmic/nebulae' }] },
          { id: 'gravitational-lensing', label: 'Gravitational lensing', views: [{ label: 'Lensing', route: '#/cosmic/lensing' }] },
        ],
      },
      {
        id: 'cosmology', label: 'Cosmology', views: [{ label: 'Universe map', route: '#/cosmic/map' }],
        children: [
          { id: 'expanding-universe', label: 'The expanding universe', views: [{ label: 'Expansion', route: '#/cosmic/universe' }, { label: 'Distance ladder', route: '#/cosmic/ladder' }] },
          { id: 'cosmic-background', label: 'The cosmic microwave background', views: [{ label: 'CMB', route: '#/cosmic/cmb' }] },
          { id: 'dark-matter-energy', label: 'Dark matter and dark energy', views: [{ label: 'Dark matter', route: '#/cosmic/darkmatter' }, { label: 'Dark matter or modified gravity', route: '#/cosmic/models' }] },
          { id: 'gravitational-waves', label: 'Gravitational waves', views: [{ label: 'Gravitational waves', route: '#/cosmic/gw' }] },
          { id: 'multiverse-proposals', label: 'Multiverse proposals', blurb: 'Speculative ideas; none has been observed.', views: [{ label: 'Alternate Dimensions', route: '#/dimensions' }] }, // Phase 31
        ],
      },
      {
        id: 'observing', label: 'Observing the sky',
        children: [
          { id: 'telescopes', label: 'Telescopes', views: [{ label: 'Telescopes', route: '#/spectral/telescopes' }] },
          { id: 'cameras', label: 'Cameras', views: [{ label: 'Cameras: glass, sensor & film', route: '#/spectral/camera' }] },
          { id: 'spectroscopy', label: 'Spectroscopy', views: [{ label: 'Spectroscopy', route: '#/spectral/spectroscopy' }] },
        ],
      },
    ],
  },

  // ──────────────────────────── CHEMISTRY ────────────────────────────
  {
    id: 'chemistry', label: 'Chemistry', blurb: 'What substances are made of and how they change.',
    children: [
      {
        id: 'atomic-structure', label: 'Atoms and elements',
        children: [
          { id: 'atoms', label: 'Atomic structure' },
          { id: 'periodic-table', label: 'The periodic table', views: [{ label: 'Periodic table', route: '#/atomic' }] },
        ],
      },
      {
        id: 'bonding-structure', label: 'Bonding and structure',
        children: [
          { id: 'chemical-bonds', label: 'Chemical bonds', views: [{ label: 'Molecule viewer', route: '#/atomic/molecules' }] },
          { id: 'molecular-shape', label: 'Molecular shape and polarity', views: [{ label: 'Molecular laboratory', route: '#/atomic/lab' }] },
          { id: 'materials-chemistry', label: 'Crystals and materials', views: [{ label: 'Materials', route: '#/atomic/materials' }] },
        ],
      },
      {
        id: 'states-of-matter', label: 'States of matter',
        children: [
          { id: 'phases', label: 'Phases and phase changes', views: [{ label: 'Phases', route: '#/atomic/phases' }] },
          { id: 'solutions', label: 'Solutions and mixtures' },
        ],
      },
      {
        id: 'chemical-reactions', label: 'Chemical reactions', views: [{ label: 'Reactions', route: '#/atomic/reactions' }],
        children: [
          { id: 'reaction-basics', label: 'Equations and stoichiometry' },
          { id: 'reaction-energy', label: 'Energy in reactions' },
          { id: 'kinetics', label: 'Reaction rates' },
          { id: 'equilibrium', label: 'Chemical equilibrium' },
          { id: 'acids-bases', label: 'Acids and bases' },
          { id: 'redox', label: 'Oxidation and reduction' },
        ],
      },
      {
        id: 'organic-biochemistry', label: 'Organic and biological chemistry',
        children: [
          { id: 'organic-chemistry', label: 'Carbon compounds' },
          { id: 'biochemistry', label: 'Molecules of life', views: [{ label: 'Biomolecules', route: '#/biologic/molecules' }] },
        ],
      },
    ],
  },

  // ───────────────────────────── BIOLOGY ─────────────────────────────
  {
    id: 'biology', label: 'Biology', blurb: 'Living things, from molecules to ecosystems.',
    views: [{ label: 'Scale of life', route: '#/biologic' }],
    children: [
      {
        id: 'cell-biology', label: 'Cell biology',
        children: [
          { id: 'cell-structure', label: 'Cell structure', views: [{ label: 'Cells', route: '#/biologic/cells' }] },
          { id: 'membranes-transport', label: 'Membranes and transport', views: [{ label: 'Membranes', route: '#/biologic/membranes' }, { label: 'Diffusion, osmosis, enzymes', route: '#/biologic/transport' }] },
          { id: 'cell-energy', label: 'Cell energy: respiration and photosynthesis', views: [{ label: 'Plants and microbes', route: '#/biologic/plants' }] },
          { id: 'cell-reproduction', label: 'Cell reproduction' },
        ],
      },
      {
        id: 'molecular-biology', label: 'Molecular biology',
        children: [
          { id: 'biomolecules', label: 'Biomolecules', views: [{ label: 'Biomolecules', route: '#/biologic/molecules' }, { label: 'Protein structures', route: '#/biologic/proteins' }] },
          { id: 'dna-genes', label: 'DNA, genes and replication' },
          { id: 'gene-expression', label: 'Gene expression' },
        ],
      },
      {
        id: 'genetics', label: 'Genetics',
        children: [
          { id: 'inheritance', label: 'Inheritance' },
          { id: 'population-genetics', label: 'Population genetics' },
        ],
      },
      {
        id: 'evolution', label: 'Evolution',
        children: [
          { id: 'natural-selection', label: 'Natural selection and adaptation' },
          { id: 'evidence-for-evolution', label: 'Evidence for evolution' },
          { id: 'diversity-of-life', label: 'Diversity and classification of life' },
        ],
      },
      {
        id: 'ecology', label: 'Ecology',
        children: [
          { id: 'population-ecology', label: 'Populations' },
          { id: 'ecosystems', label: 'Ecosystems, energy flow and cycles' },
        ],
      },
      {
        id: 'organisms', label: 'Organisms and the human body', views: [{ label: 'Human body', route: '#/biologic/body' }],
        children: [
          { id: 'organ-systems', label: 'Organ systems', views: [{ label: 'Organ systems', route: '#/biologic/systems' }, { label: 'Movement', route: '#/biologic/movement' }] },
          { id: 'circulation-breathing', label: 'Circulation and breathing', views: [{ label: 'Circulation and breathing', route: '#/biologic/circulation' }] },
          { id: 'nervous-system', label: 'Nerves and senses', views: [{ label: 'Nerves', route: '#/biologic/nerves' }, { label: 'Senses and signals', route: '#/biologic/senses' }] },
          { id: 'plant-biology', label: 'Plants', views: [{ label: 'Plants and microbes', route: '#/biologic/plants' }] },
          { id: 'biological-clocks', label: 'Circadian rhythms and biological clocks', views: [{ label: 'Time', route: '#/time' }] }, // Phase 31
        ],
      },
    ],
  },

  // ───────────────────────────── EARTH ───────────────────────────────
  {
    id: 'earth', label: 'Earth science', blurb: 'The solid Earth, its oceans and its history.',
    children: [
      {
        id: 'earth-structure', label: 'Structure of the Earth',
        children: [
          { id: 'earth-interior', label: 'Crust, mantle and core' },
          { id: 'minerals-rocks', label: 'Minerals and rocks' },
          { id: 'rock-cycle', label: 'The rock cycle' },
        ],
      },
      {
        id: 'plate-tectonics', label: 'Plate tectonics',
        children: [
          { id: 'plate-motion', label: 'Plates and their boundaries' },
          { id: 'earthquakes-volcanoes', label: 'Earthquakes and volcanoes' },
          { id: 'mountain-building', label: 'Mountains and landforms' },
        ],
      },
      {
        id: 'earth-history', label: 'Earth history',
        views: [{ label: 'Climate through geological time', route: '#/meteorology/deeptime' }],
        children: [
          { id: 'geologic-time', label: 'Geologic time and dating' },
          { id: 'fossils', label: 'Fossils' },
        ],
      },
      {
        id: 'hydrosphere', label: 'Water and oceans',
        children: [
          { id: 'water-cycle', label: 'The water cycle', views: [{ label: 'Wind, clouds and water', route: '#/meteorology/motion' }] },
          { id: 'oceans', label: 'Oceans and ice', views: [{ label: 'Oceans, ice and biomes', route: '#/meteorology/oceans' }] },
          { id: 'surface-processes', label: 'Weathering, erosion and deposition' },
        ],
      },
    ],
  },

  // ─────────────────────────── ATMOSPHERE ────────────────────────────
  {
    id: 'atmosphere', label: 'Atmosphere and climate', blurb: 'Air, weather and climate.',
    children: [
      {
        id: 'atmospheric-structure', label: 'The atmosphere',
        children: [
          { id: 'composition-layers', label: 'Composition and layers', views: [{ label: 'Structure of the atmosphere', route: '#/meteorology' }] },
          { id: 'air-pressure', label: 'Air pressure and density' },
        ],
      },
      {
        id: 'radiation-energy', label: 'Sunlight and energy', views: [{ label: 'Sunlight, heat and greenhouse', route: '#/meteorology/radiation' }],
        children: [
          { id: 'energy-balance', label: 'Earth’s energy balance' },
          { id: 'greenhouse-effect', label: 'The greenhouse effect' },
          { id: 'seasons-insolation', label: 'Seasons and insolation', views: [{ label: 'Environmental sandbox', route: '#/meteorology/sandbox' }] },
        ],
      },
      {
        id: 'moisture-clouds', label: 'Moisture and clouds',
        children: [
          { id: 'humidity-stability', label: 'Humidity and stability', views: [{ label: 'Moist air and stability', route: '#/meteorology/air' }] },
          { id: 'clouds-precipitation', label: 'Clouds and precipitation', views: [{ label: 'Wind, clouds and water', route: '#/meteorology/motion' }] },
        ],
      },
      {
        id: 'atmospheric-motion', label: 'Wind and circulation',
        children: [
          { id: 'pressure-wind', label: 'Pressure and wind' },
          { id: 'coriolis-geostrophic', label: 'Coriolis effect and geostrophic wind', views: [{ label: 'Coriolis turntable', route: '#/meteorology/motion?tab=coriolis' }] },
          { id: 'convection', label: 'Convection', views: [{ label: 'Rayleigh convection', route: '#/meteorology/motion?tab=convection' }] },
          { id: 'global-circulation', label: 'Global circulation and jet streams' },
        ],
      },
      {
        id: 'weather-systems', label: 'Weather systems', views: [{ label: 'Storm laboratory', route: '#/meteorology/storms' }],
        children: [
          { id: 'air-masses-fronts', label: 'Air masses and fronts' },
          { id: 'cyclones', label: 'Cyclones and hurricanes' },
          { id: 'thunderstorms', label: 'Thunderstorms and tornadoes' },
        ],
      },
      {
        id: 'climate', label: 'Climate',
        children: [
          { id: 'climate-zones', label: 'Climate zones', views: [{ label: 'Regional climates', route: '#/meteorology/climates' }, { label: 'Earth weather atlas', route: '#/meteorology/atlas' }] },
          { id: 'climate-change', label: 'Climate change', views: [{ label: 'Temperature record', route: '#/meteorology/records' }, { label: 'Human activities', route: '#/meteorology/human' }, { label: 'Future climate', route: '#/meteorology/future' }] },
          { id: 'paleoclimate', label: 'Past climates', views: [{ label: 'Ice ages and the orbit', route: '#/meteorology/iceages' }] },
          { id: 'planetary-atmospheres', label: 'Atmospheres of other worlds', views: [{ label: 'Other worlds', route: '#/meteorology/planets' }] },
        ],
      },
    ],
  },

  // ─────────────────────────── MATHEMATICS ───────────────────────────
  {
    id: 'mathematics', label: 'Mathematics', blurb: 'The language science is written in.',
    children: [
      {
        id: 'numbers-algebra', label: 'Numbers and algebra',
        children: [
          { id: 'numbers-units', label: 'Numbers, units and scale', views: [{ label: 'Scale navigator', route: '#/scale' }] },
          { id: 'algebra-functions', label: 'Algebra and functions' },
          { id: 'exponentials-logarithms', label: 'Exponentials and logarithms' },
        ],
      },
      {
        id: 'geometry-trigonometry', label: 'Geometry and trigonometry',
        children: [
          { id: 'geometry', label: 'Geometry' },
          { id: 'trigonometry', label: 'Trigonometry' },
          { id: 'vectors', label: 'Vectors' },
          { id: 'higher-dimensions', label: 'Dimensions and higher-dimensional geometry', views: [{ label: 'Alternate Dimensions', route: '#/dimensions' }] }, // Phase 31
        ],
      },
      {
        id: 'calculus', label: 'Calculus',
        children: [
          { id: 'rates-of-change', label: 'Rates of change (derivatives)' },
          { id: 'accumulation', label: 'Accumulation (integrals)' },
          { id: 'differential-equations', label: 'Differential equations' },
        ],
      },
      {
        id: 'probability-statistics', label: 'Probability and statistics',
        children: [
          { id: 'probability', label: 'Probability' },
          { id: 'statistics', label: 'Statistics and data' },
        ],
      },
      {
        id: 'discrete-mathematics', label: 'Logic and information',
        children: [
          { id: 'logic-boolean', label: 'Logic and Boolean algebra', views: [{ label: 'Bits and logic', route: '#/engineering' }] },
          { id: 'information-theory', label: 'Information theory', views: [{ label: 'Information', route: '#/engineering/information' }] },
        ],
      },
    ],
  },

  // ─────────────────────────── ENGINEERING ───────────────────────────
  {
    id: 'engineering', label: 'Engineering', blurb: 'Applying science to build machines, circuits and systems.',
    views: [{ label: 'Build a system', route: '#/engineering/systems' }],
    children: [
      {
        id: 'electrical-engineering', label: 'Electrical engineering',
        children: [
          { id: 'circuit-analysis', label: 'Circuit analysis', views: [{ label: 'Circuits', route: '#/engineering/machines?tab=circuits' }] },
          { id: 'power-systems', label: 'Generators, power and the grid', views: [{ label: 'Generators and the grid', route: '#/engineering/machines?tab=grid' }] },
          { id: 'semiconductor-devices', label: 'Semiconductor devices', views: [{ label: 'Semiconductors', route: '#/engineering/semiconductors' }, { label: 'Chips', route: '#/engineering/chips' }, { label: 'Built for language models', route: '#/engineering/chips?tab=llm' }] },
        ],
      },
      {
        id: 'mechanical-engineering', label: 'Mechanical engineering', views: [{ label: 'Machines and electricity', route: '#/engineering/machines' }],
        children: [
          { id: 'machines-mechanisms', label: 'Machines and mechanisms' },
          { id: 'heat-engines', label: 'Heat engines', views: [{ label: 'Heat engines (Carnot, Otto)', route: '#/engineering/machines?tab=engines' }] },
          { id: 'fluid-systems', label: 'Fluid systems' },
          { id: 'control-systems', label: 'Feedback and control' },
        ],
      },
      {
        id: 'computing', label: 'Computing',
        children: [
          { id: 'digital-logic', label: 'Digital logic', views: [{ label: 'Bits and logic', route: '#/engineering' }] },
          { id: 'computer-architecture', label: 'Computer architecture', views: [{ label: 'Stored-program computer', route: '#/engineering/architecture' }, { label: 'Data centres', route: '#/engineering/datacentres' }, { label: 'What a data centre needs', route: '#/engineering/datacentres?tab=needs' }, { label: 'How a cloud like AWS runs', route: '#/engineering/datacentres?tab=cloud' }] },
          { id: 'networks', label: 'Networks and communication', views: [{ label: 'Networks', route: '#/engineering/network' }, { label: 'Radio frequency', route: '#/spectral/rf' }] },
          { id: 'artificial-intelligence', label: 'Artificial intelligence', views: [{ label: 'AI', route: '#/engineering/ai' }, { label: 'The AI race now', route: '#/engineering/ai?tab=race' }] },
        ],
      },
      {
        id: 'aerospace', label: 'Aerospace',
        children: [
          { id: 'rocketry', label: 'Rockets and propulsion', views: [{ label: 'Spacecraft and space systems', route: '#/engineering/space' }] },
          { id: 'spacecraft', label: 'Spacecraft systems', views: [{ label: 'Spacecraft and space systems', route: '#/engineering/space' }] },
        ],
      },
      {
        id: 'instrumentation', label: 'Measurement and media',
        children: [
          { id: 'sensors-imaging', label: 'Sensors and imaging', views: [{ label: 'Imaging the body', route: '#/biologic/imaging' }, { label: 'Production science', route: '#/engineering/production' }] },
        ],
      },
    ],
  },

  // ─────────────────── PSYCHOLOGY (Phase 31) ───────────────────
  {
    id: 'psychology', label: 'Psychology and neuroscience', blurb: 'How brains and minds sense, remember, believe and experience.',
    views: [{ label: 'Psychology & Perception', route: '#/perception' }],
    children: [
      {
        id: 'perception-senses', label: 'Sensation and perception', views: [{ label: 'Senses and signals', route: '#/biologic/senses' }],
        children: [
          { id: 'sensory-processing', label: 'Sensory processing', views: [{ label: 'Nerves', route: '#/biologic/nerves' }] },
          { id: 'illusions', label: 'Illusions' },
          { id: 'attention', label: 'Attention and reaction time' },
        ],
      },
      {
        id: 'cognition', label: 'Cognition and memory',
        children: [
          { id: 'memory', label: 'Memory' },
          { id: 'time-perception', label: 'Perceiving time', views: [{ label: 'Time', route: '#/time' }] },
          { id: 'reasoning-biases', label: 'Belief, reasoning and bias' },
        ],
      },
      {
        id: 'consciousness-states', label: 'Consciousness, sleep and altered states',
        children: [
          { id: 'consciousness', label: 'Consciousness' },
          { id: 'sleep-dreams', label: 'Sleep and dreams' },
          { id: 'altered-states', label: 'Hallucinations and altered states' },
        ],
      },
      {
        id: 'social-cultural', label: 'Social and cultural psychology',
        children: [
          { id: 'social-learning', label: 'Social learning and transmission' },
          { id: 'cognitive-science-religion', label: 'Cognitive science of religion', views: [{ label: 'Magic, Religion & Mysticism', route: '#/traditions' }] },
          { id: 'expectation-placebo', label: 'Expectation, placebo and nocebo' },
        ],
      },
    ],
  },

  // ─────────────────── PHILOSOPHY (Phase 31) ───────────────────
  {
    id: 'philosophy', label: 'Philosophy', blurb: 'Positions and arguments about time, physics and mind; not empirical findings.',
    children: [
      {
        id: 'metaphysics-time', label: 'Philosophy of time', views: [{ label: 'Time', route: '#/time' }],
        children: [
          { id: 'time-theories', label: 'Presentism, eternalism and the block universe' },
          { id: 'time-travel-paradoxes', label: 'Time travel and its paradoxes' },
        ],
      },
      {
        id: 'philosophy-physics', label: 'Philosophy of physics', views: [{ label: 'Alternate Dimensions', route: '#/dimensions' }],
        children: [
          { id: 'interpretations-qm', label: 'Interpretations of quantum mechanics' },
          { id: 'testability', label: 'Testability and falsifiability' },
        ],
      },
      {
        id: 'philosophy-mind', label: 'Philosophy of mind',
        children: [
          { id: 'mind-body', label: 'Mind and body' },
        ],
      },
    ],
  },

  // ─────────── ANTHROPOLOGY AND RELIGIOUS STUDIES (Phase 31) ───────────
  {
    id: 'anthropology', label: 'Anthropology and religious studies', blurb: 'Ritual, magic, religion and myth as people practise and record them.',
    views: [{ label: 'Magic, Religion & Mysticism', route: '#/traditions' }],
    children: [
      {
        id: 'ritual-practice', label: 'Ritual and practice',
        children: [
          { id: 'ritual', label: 'Ritual' },
          { id: 'shamanism-animism', label: 'Animism and shamanism' },
          { id: 'divination', label: 'Divination and astrology' },
        ],
      },
      {
        id: 'magic-religion', label: 'Magic, religion and sorcery',
        children: [
          { id: 'magic-sorcery', label: 'Magic and sorcery' },
          { id: 'witchcraft', label: 'Witchcraft' },
          { id: 'mysticism', label: 'Mysticism' },
          { id: 'religious-forms', label: 'Forms of religion' },
        ],
      },
      {
        id: 'myth-narrative', label: 'Myth and narrative',
        children: [
          { id: 'comparative-mythology', label: 'Comparative mythology' },
          { id: 'myth-in-fiction', label: 'Myth and magic in modern fiction' },
        ],
      },
      {
        id: 'religion-society', label: 'Religion and society',
        children: [
          { id: 'sacred-authority', label: 'Sacred authority and political power' },
          { id: 'persecution', label: 'Persecution and witch trials' },
          { id: 'religious-movements', label: 'Resistance, reform and mutual aid' },
        ],
      },
    ],
  },

  // ─────────────────── HISTORY (Phase 31) ───────────────────
  {
    id: 'history', label: 'History and chronology', blurb: 'How people measured time and how magic, science and technology shaped each other.',
    children: [
      {
        id: 'chronology', label: 'Calendars and chronology', views: [{ label: 'Time', route: '#/time' }],
        children: [
          { id: 'calendars', label: 'Calendars' },
          { id: 'timekeeping-history', label: 'History of timekeeping' },
        ],
      },
      {
        id: 'science-and-magic', label: 'Science, magic and technology', views: [{ label: 'Magic, Religion & Mysticism', route: '#/traditions' }],
        children: [
          { id: 'alchemy', label: 'Alchemy and chemistry' },
          { id: 'astrology-astronomy-history', label: 'Astrology and astronomy' },
          { id: 'healing-traditions', label: 'Traditional healing and medicine' },
          { id: 'stage-magic', label: 'Stage magic and misdirection' },
        ],
      },
    ],
  },
];

/** Discipline roots in display order (same order as TAXONOMY). */
export const DISCIPLINE_ORDER: Discipline[] = DISCIPLINES;
