/**
 * Existing views that already ARE simulations (research/expansion/EXPANSION_MANIFEST.md D5, §4). Directory entries only: each has an
 * `existingRoute` handled in src/App.tsx and no `load`. Nothing is rebuilt.
 *
 * Summaries and limitations restate what each view's own header and on-screen notes say (checked 2026-12-13);
 * `sources` are ids already in src/shared/sources/sources.ts whose `usedFor` names the model shown.
 * `concepts` is left empty: concept slugs belong to the knowledge agents (T-B1..B4) and are linked from their side
 * (Concept.simulations) once they exist.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const EXISTING_SIMS: SimulationSpec[] = [
  {
    slug: 'wave-lab', title: 'Wave laboratory', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Nine wave demonstrations: travelling waves, superposition, beats, standing waves, packets, pulses, two-source interference, Doppler, attenuation.',
    limitations: [
      'Each demo uses one idealised model (for example a linear medium, an ideal string or a source moving through a medium at rest).',
      'In the interference demo spreading loss is ignored, so it shows the pattern only.',
      'The attenuation coefficient α is a user-chosen illustrative value.',
      'The "time scale" changes playback only; the physics advances in simulated time.',
    ],
    concepts: [], sources: ['rayleigh-1894-vol1', 'nasa-glenn-bga'],
    keywords: ['wave', 'interference', 'standing wave', 'harmonics', 'doppler', 'beats', 'dispersion'],
    existingRoute: '#/spectral/lab',
  },
  {
    slug: 'n-body', title: 'N-body gravity sandbox', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'An editable Newtonian N-body sandbox, integrated with a fourth-order symplectic scheme, separate from the real solar system.',
    limitations: [
      'Newtonian point masses: no tides and no general relativity (valid for v ≪ c and separations far larger than Schwarzschild radii).',
      'Collisions are perfectly inelastic mergers; the merged radius assumes equal density.',
    ],
    concepts: [], sources: ['yoshida-1990', 'chenciner-montgomery-2000', 'codata-2018'],
    keywords: ['orbit', 'gravity', 'three-body', 'figure-eight', 'kepler'],
    existingRoute: '#/cosmic/sandbox',
  },
  {
    slug: 'diffusion-osmosis', title: 'Diffusion, osmosis and enzyme kinetics', discipline: 'biology', fidelity: 'quantitative',
    summary: 'Diffusion times t = x²/2D, a 1-D Fick solver beside a random walk, van ’t Hoff osmotic pressure π = cRT and Michaelis–Menten rates.',
    limitations: [
      'Osmotic pressure uses the ideal dilute-solution law; sea water is far from dilute, so its value is only an upper-limit illustration.',
      'Diffusion is one-dimensional.',
      'The enzyme curve follows Michaelis and Menten’s assumption of a labile enzyme–substrate compound.',
    ],
    concepts: [], sources: ['fick-1855', 'einstein-brownian-1926', 'ict-1929', 'van-t-hoff-1887', 'michaelis-menten-1913'],
    keywords: ['diffusion', 'osmosis', 'fick', 'random walk', 'enzyme', 'michaelis menten'],
    existingRoute: '#/biologic/transport',
  },
  {
    slug: 'coriolis', title: 'Coriolis deflection', discipline: 'atmosphere', fidelity: 'qualitative',
    summary: 'A puck on a turntable: straight in the room, curved to the rotating observer; with Humphreys’ a = 2ωv sin φ and geostrophic balance.',
    limitations: [
      'The turntable shows the kinematics of straight-line motion seen from a rotating frame; it is an analogy for air over the rotating Earth, not a model of the atmosphere.',
      'The inertial-circle radius v/f assumes the Coriolis force is the only force acting.',
    ],
    concepts: [], sources: ['noaa-nos-coriolis', 'nws-glossary', 'nws-zhu-winds', 'humphreys-1920'],
    keywords: ['coriolis', 'rotation', 'deflection', 'geostrophic'],
    existingRoute: '#/meteorology/motion?tab=coriolis',
  },
  {
    slug: 'parcel-lifting', title: 'Parcel lifting and stability', discipline: 'atmosphere', fidelity: 'qualitative',
    summary: 'A parcel lifted at the dry rate (9.8 °C/km) to cloud base, then at a moist rate, against an environment lapse rate; classified by NWS definitions.',
    limitations: [
      'Straight-line lapse rates: a teaching model, not a real sounding.',
      'The moist rate is a user choice within the FAA’s range, not computed from temperature and pressure.',
      'One parcel, no mixing with the surrounding air (entrainment).',
      'Cloud base is estimated from the lifting condensation level rule.',
    ],
    concepts: [], sources: ['nws-glossary', 'faa-weather-theory', 'nws-btv-lcl', 'nws-epz-vapour'],
    keywords: ['parcel', 'lapse rate', 'stability', 'cloud base', 'lcl', 'adiabatic'],
    existingRoute: '#/meteorology/air?tab=stability',
  },
  {
    slug: 'quantum-wells', title: 'Quantum wells and tunnelling', discipline: 'physics', fidelity: 'quantitative',
    summary: 'The 1-D Schrödinger equation solved on a grid for box, oscillator, double and finite wells; transmission through a rectangular barrier.',
    limitations: [
      'One dimension, one particle (an electron), time-independent states.',
      'Each wavefunction is drawn on the line of its energy; its height is not to scale.',
      'Numerical energies come from a finite-difference grid; exact values are shown beside them where they exist.',
    ],
    concepts: [], sources: ['schrodinger-1928', 'mott-1930', 'condon-morse-1929', 'gurney-condon-1928'],
    keywords: ['schrodinger', 'particle in a box', 'harmonic oscillator', 'tunnelling', 'tunneling', 'barrier'],
    existingRoute: '#/atomic/quantum',
  },
  {
    slug: 'geometric-optics', title: 'Geometric optics: refraction, lenses, mirrors, prisms', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Ray tracing with Snell’s law through boundaries, spherical lenses, a concave mirror and a prism, with refractive indices n(λ) from data.',
    limitations: [
      'Ray (geometric) optics only: no diffraction or interference (see the wave-optics view).',
      'Indices are available only within each material source’s wavelength range.',
    ],
    concepts: [], sources: ['drude-1902', 'southall-1910', 'refractiveindex-info'],
    keywords: ['refraction', 'snell', 'lens', 'mirror', 'prism', 'dispersion', 'ray'],
    existingRoute: '#/spectral/optics',
  },
  {
    slug: 'induction', title: 'Electromagnetic induction: a coil in a field', discipline: 'physics', fidelity: 'quantitative',
    summary: 'A coil turning steadily in a magnetic field cuts the field lines at a varying rate: ε = N B A ω sin ωt (Faraday).',
    limitations: [
      'Uniform field and steady rotation; the open-circuit EMF only (no load current, losses or back-reaction on the coil).',
    ],
    concepts: [], sources: ['faraday-1832', 'faraday-1852'],
    keywords: ['induction', 'faraday', 'generator', 'emf', 'alternator', 'coil'],
    existingRoute: '#/engineering/machines?tab=grid',
  },
  // ---- other §4 views that are live models
  {
    slug: 'action-potential', title: 'Nerve action potential (Hodgkin–Huxley)', discipline: 'biology', fidelity: 'quantitative',
    summary: 'The Hodgkin–Huxley (1952) membrane action potential integrated live from their equations, with gates n, m, h and the Na and K currents.',
    limitations: [
      'The action potential is computed for the membrane alone; conduction along the fibre is a separate calculation from their eq. (34).',
      'Parameters are those of Hodgkin and Huxley’s squid giant axon.',
    ],
    concepts: [], sources: ['hodgkin-huxley-1952', 'hursh-1939'],
    keywords: ['action potential', 'neuron', 'hodgkin huxley', 'nerve impulse', 'ion channel'],
    existingRoute: '#/biologic/nerves',
  },
  {
    slug: 'pn-junction', title: 'p–n junction current–voltage curve', discipline: 'engineering', fidelity: 'quantitative',
    summary: 'Shockley’s 1949 ideal-diode equation drawn live: saturation current and temperature adjustable, forward and reverse bias.',
    limitations: [
      'Only Shockley\u2019s ideal-junction equation is drawn: no series resistance, recombination current or reverse breakdown.',
    ],
    concepts: [], sources: ['shockley-1949', 'tudelft-ocw-solar'],
    keywords: ['diode', 'semiconductor', 'p-n junction', 'shockley'],
    existingRoute: '#/engineering/semiconductors',
  },
  {
    slug: 'lennard-jones-fluid', title: 'Lennard-Jones fluid (molecular dynamics)', discipline: 'chemistry', fidelity: 'qualitative',
    summary: 'The Lennard-Jones potential and a live, qualitative Lennard-Jones fluid in argon units.',
    limitations: [
      'Qualitative: a small periodic box of particles (velocity Verlet), not a converged thermodynamic calculation.',
    ],
    concepts: [], sources: ['rahman-1964'],
    keywords: ['molecular dynamics', 'lennard-jones', 'phases', 'argon', 'intermolecular forces'],
    existingRoute: '#/atomic/phases/lj',
  },
  {
    slug: 'heat-engines', title: 'Heat engines: Carnot limit and the Otto cycle', discipline: 'engineering', fidelity: 'quantitative',
    summary: 'Carnot’s efficiency limit and NASA Glenn’s ideal Otto cycle.',
    limitations: [
      'Ideal cycles: no friction, heat leaks or real combustion.',
    ],
    concepts: [], sources: ['carnot-1824', 'rankine-1859', 'nasa-grc-otto'],
    keywords: ['carnot', 'otto cycle', 'efficiency', 'thermodynamics', 'engine'],
    existingRoute: '#/engineering/machines?tab=engines',
  },
  // ── Phase 31 (Gate 31A/F): existing views reused by the Time, Dimensions and Perception environments. Summaries and
  // limitations restate each view's own header and its core module's validity notes (read 2026-12-13).
  {
    slug: 'relativity-foundations', title: 'Relativity near a mass: clocks, orbits and light', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'Schwarzschild horizon, photon sphere and innermost stable orbit, clock rates and redshift of static observers, effective potentials and numerically integrated light paths.',
    limitations: [
      'Non-rotating, uncharged mass with a vacuum exterior; spin (Kerr) and charge are not modelled.',
      'Static or circular-orbit observers only; results inside the horizon are refused, not extrapolated.',
    ],
    concepts: ['gravitational-time-dilation', 'time-near-black-holes', 'special-relativity-time-dilation'],
    sources: ['carroll-1997', 'einstein-1905', 'narayan-bartelmann-1996'],
    keywords: ['black hole', 'Schwarzschild', 'horizon', 'redshift', 'photon sphere', 'ISCO', 'time dilation'],
    existingRoute: '#/cosmic/relativity',
  },
  {
    slug: 'tests-of-general-relativity', title: 'Tests of general relativity', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'Einstein’s 1916 perihelion and light-bending predictions computed for every planet and the Sun’s limb, and Gravity Probe B’s measured gyroscope drifts against the predictions.',
    limitations: ['Weak-field formulas from Einstein (1916); planetary elements from JPL. Gravity Probe B values are the published measurements, not simulated.'],
    concepts: ['gravitational-time-dilation'],
    sources: ['einstein-1916', 'gpb-stanford-2011'],
    keywords: ['Mercury', 'perihelion', 'light bending', 'Gravity Probe B', 'frame dragging', 'general relativity test'],
    existingRoute: '#/cosmic/grtests',
  },
  {
    slug: 'wave-optics-two-slit', title: 'Wave optics: two slits, single slit, gratings, thin films', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Interference and diffraction of light computed from Drude’s optics: two coherent sources, a single slit, multi-slit gratings with real spectral lines, and thin films.',
    limitations: ['Scalar wave optics for ideal apertures; the light here is a classical wave, the electron version is in the Alternate Dimensions environment.'],
    concepts: ['wave-particle-duality-double-slit', 'superposition-and-probability-amplitudes'],
    sources: ['drude-1902'],
    keywords: ['Young', 'double slit', 'interference', 'diffraction', 'grating', 'thin film', 'light'],
    existingRoute: '#/spectral/waveoptics',
  },
  {
    slug: 'dark-matter-evidence', title: 'Dark-matter evidence explorer', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'Galaxy rotation curves, lensing of the Bullet Cluster, cluster dynamics and the cosmic budget: each shows what was measured, what visible matter alone would do, and a model with dark matter.',
    limitations: ['Newtonian dynamics with published mass models; the dark-matter models are fits for comparison, not a statement of what dark matter is.'],
    concepts: ['dark-matter'],
    sources: ['lelli-2016-sparc', 'planck-2018-vi', 'eilers-2019', 'bland-hawthorn-gerhard-2016'],
    keywords: ['dark matter', 'rotation curve', 'Bullet Cluster', 'lensing', 'missing mass'],
    existingRoute: '#/cosmic/darkmatter',
  },
  {
    slug: 'senses-and-signals', title: 'Senses and signals', discipline: 'biology', fidelity: 'quantitative',
    summary: 'The eye as an optical system (Gullstrand’s reduced eye, diffraction blur), cone sensitivities, hearing levels and the ECG as a projected dipole.',
    limitations: ['Textbook models (reduced eye, Fletcher–Munson intensity level, Einthoven’s triangle) with their stated simplifications; not a vision, hearing or heart test.'],
    concepts: ['sensory-transduction'],
    sources: ['helmholtz-1924', 'stockman-sharpe-2000', 'fletcher-munson-1933', 'einthoven-1912'],
    keywords: ['eye', 'vision', 'cones', 'hearing', 'decibel', 'ECG', 'senses'],
    existingRoute: '#/biologic/senses',
  },
];