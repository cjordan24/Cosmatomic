/**
 * Phase 31 TIME simulations (Gate 31B). Each opens at #/time/<slug> (and #/sim/<slug>). Models are pure .ts files next to
 * the views, tested in tests/science/phase31-models.test.ts. Source ids: src/shared/knowledge/sources/p31.ts (verified).
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'relativistic-clocks', title: 'Clocks in motion and in gravity', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Compare clocks on the ground, in aircraft, in orbit and near compact stars: speed slows a clock, height in gravity speeds it up. GPS needs both corrections.',
    limitations: [
      'Non-rotating, spherical central mass (Schwarzschild exterior); Earth’s rotation, oblateness and the geoid are ignored, so the “ground” clock is a non-rotating clock at Earth’s equatorial radius.',
      'Speeds are tangential speeds in the non-rotating frame of the central mass. Clocks in circular orbit use v = √(GM/r).',
      'The split into a gravity part and a speed part is the weak-field approximation; the total uses the exact formula. The two agree to better than 0.01 µs/day for Earth clocks.',
      'Real GPS clocks are also corrected for orbit eccentricity and other effects that are not modelled here.',
      'Aircraft and neutron-star presets use illustrative round numbers, labelled as such.',
    ],
    equations: [
      { expr: 'dτ/dt = √(1 − r_s/r − v²/c²),  r_s = 2GM/c²', name: 'clock rate relative to a distant static clock', variables: [{ symbol: 'τ', meaning: 'time on the clock', unit: 's' }, { symbol: 't', meaning: 'time of a static clock far away', unit: 's' }, { symbol: 'r', meaning: 'distance from the centre of the mass', unit: 'm' }, { symbol: 'v', meaning: 'tangential speed', unit: 'm s⁻¹' }, { symbol: 'r_s', meaning: 'Schwarzschild radius', unit: 'm' }], validity: 'outside the mass, non-rotating mass, tangential motion' },
      { expr: 'γ = 1/√(1 − v²/c²)', name: 'Lorentz factor (speed alone, flat space)', variables: [{ symbol: 'v', meaning: 'speed', unit: 'm s⁻¹' }, { symbol: 'c', meaning: 'speed of light', unit: 'm s⁻¹' }] },
      { expr: '1 − dτ/dt ≈ GM/(rc²) + v²/(2c²)', name: 'weak-field split', variables: [{ symbol: 'GM', meaning: 'gravitational parameter', unit: 'm³ s⁻²' }], validity: 'GM/(rc²) ≪ 1 and v ≪ c' },
    ],
    concepts: ['special-relativity-time-dilation', 'gravitational-time-dilation', 'gps-relativistic-corrections'],
    keywords: ['twin', 'time dilation', 'GPS', 'satellite clock', 'gravity', 'relativity', 'clock', 'microseconds per day'],
    sources: ['einstein-1905', 'carroll-1997', 'stanford-gpb-time-dilation-faq', 'pogge-gps-relativity', 'esa-navipedia-relativistic-clock-correction', 'esa-navipedia-gps-space-segment', 'gps-gov-archive-space-segment'],
    load: () => import('./ClocksView'),
  },
  {
    slug: 'spacetime-diagram', title: 'Spacetime diagram: simultaneity and light cones', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Place events, change the observer’s speed and watch the Lorentz transformation tilt “now”; the light cone sorts every pair of events into could-cause and cannot-cause.',
    limitations: [
      'One space dimension and time (1 + 1 dimensions), flat spacetime, inertial observers only: no acceleration and no gravity.',
      'Units have c = 1: distances in light-seconds, times in seconds.',
    ],
    equations: [
      { expr: 't′ = γ(t − βx),  x′ = γ(x − βt)', name: 'Lorentz transformation (c = 1)', variables: [{ symbol: 'β', meaning: 'frame velocity as a fraction of c' }, { symbol: 'γ', meaning: '1/√(1 − β²)' }] },
      { expr: 's² = Δt² − Δx²', name: 'invariant interval (c = 1)', variables: [{ symbol: 's²', meaning: 'squared interval; > 0 timelike, 0 lightlike, < 0 spacelike' }] },
    ],
    concepts: ['spacetime-and-worldlines', 'relativity-of-simultaneity', 'light-cones-and-causality', 'special-relativity-time-dilation'],
    keywords: ['Minkowski', 'worldline', 'Lorentz', 'boost', 'simultaneity', 'light cone', 'causality', 'interval'],
    sources: ['einstein-1905', 'sep-spacetime-iframes', 'sep-being-becoming-modern-physics-savitt'],
    load: () => import('./SpacetimeView'),
  },
  {
    slug: 'entropy-urn', title: 'Entropy and the arrow of time (Ehrenfest urn)', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Particles hop at random between two halves of a box. The rule runs the same forwards and backwards, yet the gas spreads and entropy rises.',
    limitations: [
      'A stochastic toy model (the Ehrenfest urn), not a mechanical gas: particles have no positions within a half, speeds or collisions.',
      'Entropy is Boltzmann’s S = k ln W for the macrostate “n particles on the left”, in units of k.',
      'Reversing replays the recorded moves backwards exactly; it shows that the rule is reversible, not that a real gas could be reversed.',
      'No recurrence time is computed (no readable source for its formula was found); recurrence is described qualitatively only.',
      'Seeded random numbers: the same seed gives the same run.',
    ],
    equations: [
      { expr: 'S/k = ln W,  W = C(N, n)', name: 'Boltzmann entropy of a macrostate', variables: [{ symbol: 'N', meaning: 'number of particles' }, { symbol: 'n', meaning: 'particles in the left half' }] },
      { expr: '⟨n_t⟩ = N/2 + (n₀ − N/2)(1 − 2/N)^t', name: 'expected relaxation', variables: [{ symbol: 't', meaning: 'number of steps' }] },
      { expr: 'P(n) = C(N, n) / 2^N', name: 'equilibrium distribution (Binomial(N, ½))', variables: [] },
    ],
    concepts: ['arrow-of-time', 'second-law-of-thermodynamics', 'time-reversal-symmetry'],
    keywords: ['entropy', 'arrow of time', 'irreversibility', 'Boltzmann', 'Ehrenfest', 'dog flea', 'reversibility', 'equilibrium'],
    sources: ['lancaster-math332-ehrenfest', 'sep-statphys-boltzmann', 'sep-statphys-statmech'],
    load: () => import('./EntropyView'),
  },
  {
    slug: 'circadian-two-process', title: 'Body clock and sleep pressure (two-process model)', discipline: 'biology', fidelity: 'qualitative',
    summary: 'Sleep pressure builds while awake and drains while asleep; a daily rhythm moves the thresholds. Stay up late and see what the model predicts.',
    limitations: [
      'Borbély’s two-process model with the standard parameters quoted by Skeldon & Dijk (2025); it describes average tendencies, not any person.',
      'Process C is a plain sine wave; the published model uses a skewed waveform.',
      'No light exposure, naps, caffeine or individual differences; the model does not entrain to light.',
      'Not a sleep assessment or medical advice.',
    ],
    equations: [
      { expr: 'awake: S(t) = 1 − (1 − S₀)·e^(−t/χw);  asleep: S(t) = S₀·e^(−t/χs)', name: 'Process S', variables: [{ symbol: 'χw', meaning: 'rise time constant (18.2 h)', unit: 'h' }, { symbol: 'χs', meaning: 'decline time constant (4.2 h)', unit: 'h' }] },
      { expr: 'H(t) = H₀⁺ + a·C(t),  L(t) = H₀⁻ + a·C(t),  C(t) = sin(2π(t − φ)/24 h)', name: 'thresholds modulated by Process C', variables: [{ symbol: 'H₀⁺, H₀⁻', meaning: 'mean upper and lower thresholds (0.67, 0.17)' }, { symbol: 'a', meaning: 'circadian amplitude (0.12)' }] },
    ],
    concepts: ['circadian-rhythms', 'sleep-stages'],
    keywords: ['circadian', 'sleep pressure', 'Borbely', 'body clock', 'jet lag', 'all-nighter', 'sleep deprivation', 'adenosine'],
    sources: ['borbely-2022-two-process-beginnings', 'skeldon-dijk-2025-two-process-math', 'nigms-circadian'],
    load: () => import('./TwoProcessView'),
  },
  {
    slug: 'time-reproduction', title: 'How long was that? Reproducing durations', discipline: 'psychology', fidelity: 'quantitative',
    summary: 'Watch a flash, then hold a button for the same time. Your own results show the regression towards the middle that Vierordt described.',
    limitations: [
      'An educational demonstration, not a clinical or diagnostic test. Results stay in this browser tab; nothing is stored or sent.',
      'Browser timing has jitter of a few milliseconds and depends on the device and screen refresh.',
      'A handful of trials from one person is a tiny sample: the fitted slope can easily come out different from published group results.',
      'Durations are 0.4–2.0 s; other ranges and other senses (sound, touch) can behave differently.',
    ],
    equations: [
      { expr: 'reproduced ≈ a + b·target;  ρ = 1 − b', name: 'linear fit and regression index', variables: [{ symbol: 'b', meaning: 'slope; 1 = perfect, < 1 = central tendency' }, { symbol: 'ρ', meaning: 'regression index (0 veridical, 1 complete regression)' }] },
      { expr: 'CV = SD / mean', name: 'coefficient of variation (scalar property: roughly constant)', variables: [] },
    ],
    concepts: ['subjective-time-perception'],
    keywords: ['time perception', 'duration', 'Vierordt', 'central tendency', 'interval timing', 'scalar property', 'experiment'],
    sources: ['bangert-2010-dissecting-clock', 'cicchini-2012-percussionists', 'lewis-miall-2009-precision-temporal'],
    load: () => import('./TimeReproductionView'),
  },
];
