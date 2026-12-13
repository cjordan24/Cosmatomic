import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'radioactive-decay', title: 'Radioactive decay (stochastic)', discipline: 'physics',
    summary: 'Each nucleus decays at random with a fixed probability per unit time; watch the count scatter around N₀·e^(−λt).',
    fidelity: 'quantitative',
    limitations: [
      'A single decay mode to a stable daughter; no decay chains or branching.',
      'The half-life is an input in arbitrary time units, not a particular isotope.',
      'Time is advanced in discrete steps; decay probability per step is 1 − e^(−λ·dt).',
      'Uses a seeded pseudo-random generator, so runs are reproducible rather than truly random.',
    ],
    equations: [
      { expr: 'N(t) = N₀·e^(−λt)', name: 'expected number remaining', variables: [{ symbol: 'N₀', meaning: 'initial number of nuclei' }, { symbol: 'λ', meaning: 'decay constant', unit: 'per time unit' }, { symbol: 't', meaning: 'time' }], validity: 'expectation over many nuclei; any one run fluctuates' },
      { expr: 'λ = ln 2 / T½', name: 'half-life', variables: [{ symbol: 'T½', meaning: 'half-life' }] },
    ],
    concepts: ['radioactive-decay-and-half-life', 'exponential-growth-decay', 'probability-basics'],
    keywords: ['half life', 'nuclear', 'exponential decay', 'random', 'stochastic', 'radioactivity'],
    sources: [],
    load: () => import('./DecayView'),
  },
  {
    slug: 'ideal-gas', title: 'Ideal gas in a piston', discipline: 'physics',
    summary: 'Change volume, temperature or pressure while holding another fixed; PV = nRT gives the third, and molecules speed up with T.',
    fidelity: 'quantitative',
    limitations: [
      'Ideal gas: point molecules with no attractions; real gases deviate at high pressure and low temperature.',
      'Processes are quasi-static (always in equilibrium); no heat-transfer rates or friction.',
      'The particle animation is 2-D and shows a small sample; its speeds are scaled for display, not to scale.',
    ],
    equations: [
      { expr: 'P·V = n·R·T', name: 'ideal gas law', variables: [{ symbol: 'P', meaning: 'pressure', unit: 'Pa' }, { symbol: 'V', meaning: 'volume', unit: 'm³' }, { symbol: 'n', meaning: 'amount of gas', unit: 'mol' }, { symbol: 'R', meaning: 'molar gas constant N_A·k_B', unit: 'J mol⁻¹ K⁻¹' }, { symbol: 'T', meaning: 'temperature', unit: 'K' }], validity: 'low density, far from condensation' },
      { expr: 'v_rms = √(3RT/M)', name: 'root-mean-square speed', variables: [{ symbol: 'M', meaning: 'molar mass', unit: 'kg mol⁻¹' }] },
      { expr: 'W = n·R·T·ln(V₂/V₁)', name: 'isothermal work by the gas', variables: [{ symbol: 'W', meaning: 'work done by the gas', unit: 'J' }] },
    ],
    concepts: ['ideal-gas-law'],
    keywords: ['Boyle', 'Charles', 'Gay-Lussac', 'pressure', 'piston', 'gas laws', 'PV=nRT'],
    sources: ['codata-2018'],
    load: () => import('./IdealGasView'),
  },
  {
    slug: 'bernoulli', title: 'Bernoulli flow and buoyancy', discipline: 'physics',
    summary: 'Ideal flow through a narrowing pipe (continuity and Bernoulli) and Archimedes’ principle for floating and sinking.',
    fidelity: 'quantitative',
    limitations: [
      'Ideal fluid: incompressible, inviscid, steady flow along one streamline; no friction losses or turbulence.',
      'Speeds and pressures are uniform across each pipe section.',
      'Buoyancy shows only the static equilibrium; no drag, waves or tipping stability.',
      'Densities are inputs; defaults are round illustrative values, not reference data.',
    ],
    equations: [
      { expr: 'A₁·v₁ = A₂·v₂', name: 'continuity', variables: [{ symbol: 'A', meaning: 'cross-section area', unit: 'm²' }, { symbol: 'v', meaning: 'flow speed', unit: 'm s⁻¹' }] },
      { expr: 'p₁ + ½ρv₁² + ρgh₁ = p₂ + ½ρv₂² + ρgh₂', name: 'Bernoulli equation', variables: [{ symbol: 'p', meaning: 'static pressure', unit: 'Pa' }, { symbol: 'ρ', meaning: 'fluid density', unit: 'kg m⁻³' }, { symbol: 'g', meaning: 'standard gravity 9.80665', unit: 'm s⁻²' }, { symbol: 'h', meaning: 'height', unit: 'm' }], validity: 'steady, incompressible, inviscid flow along a streamline' },
      { expr: 'F_b = ρ_fluid·V_disp·g', name: 'Archimedes’ principle', variables: [{ symbol: 'F_b', meaning: 'buoyant force', unit: 'N' }, { symbol: 'V_disp', meaning: 'displaced volume', unit: 'm³' }] },
    ],
    concepts: ['bernoulli-and-continuity', 'buoyancy-flotation'],
    keywords: ['Venturi', 'Archimedes', 'float', 'sink', 'continuity', 'fluid dynamics', 'density'],
    sources: [],
    load: () => import('./BernoulliView'),
  },
];
