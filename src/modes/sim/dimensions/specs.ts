/**
 * Phase 31 ALTERNATE DIMENSIONS simulations (Gate 31C). Each opens at #/dimensions/<slug> (and #/sim/<slug>).
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'hypercube-projection', title: 'Shadows and slices of a four-dimensional cube', discipline: 'mathematics', fidelity: 'quantitative',
    summary: 'Rotate a tesseract in planes that include a fourth axis and watch its 3-D shadow turn inside out; slice it to see the cubes and other solids it passes through.',
    limitations: [
      'Pure geometry: the fourth axis here is a mathematical dimension, not a claim about physical space.',
      'The 3-D shadow is drawn on a flat screen, so two projections are stacked (4-D → 3-D → 2-D) and depth cues are approximate.',
      'Slices are computed exactly from the edges; faces are not shaded.',
    ],
    equations: [
      { expr: 'k-faces of the n-cube = C(n, k)·2^(n−k)', name: 'element counts (4-cube: 16, 32, 24, 8)', variables: [{ symbol: 'n', meaning: 'dimension' }, { symbol: 'k', meaning: 'face dimension' }] },
      { expr: '(x, w) → (x cos a − w sin a, x sin a + w cos a)', name: 'rotation in the x–w plane', variables: [{ symbol: 'a', meaning: 'angle', unit: 'rad' }] },
      { expr: 'p′ = p · d/(d − w)', name: 'perspective projection from 4-D to 3-D', variables: [{ symbol: 'd', meaning: 'viewpoint distance along w' }] },
    ],
    concepts: ['higher-dimensional-geometry', 'dimensions-and-degrees-of-freedom', 'vectors'],
    keywords: ['tesseract', 'hypercube', 'fourth dimension', '4D', 'projection', 'cross-section', 'Flatland', 'polytope'],
    sources: ['mpifr-freire-polychora', 'berkeley-hypercube-revealed'],
    load: () => import('./HypercubeView'),
  },
  {
    slug: 'electron-double-slit', title: 'Electrons through two slits, one at a time', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Single electrons land as single dots, yet thousands of them build interference fringes. Change voltage and slit geometry, or mark which slit each electron used.',
    limitations: [
      'Far-field (Fraunhofer) two-slit pattern for ideal slits and a perfectly coherent beam; no source size, energy spread or detector blur.',
      'Detection points are drawn at random from |ψ|² (Born rule); the simulation does not model how a detector registers an electron.',
      'Which-path marking is modelled as a fraction of electrons whose path is recorded: those form no fringes. Real which-path experiments can give partial information per electron; that is not modelled.',
      'Default slit sizes are illustrative, not the dimensions of a specific experiment. Wavelength uses the non-relativistic momentum unless the relativistic option is on.',
    ],
    equations: [
      { expr: 'λ = h/p = h/√(2 m_e e V)', name: 'electron wavelength', variables: [{ symbol: 'V', meaning: 'accelerating voltage', unit: 'V' }, { symbol: 'm_e', meaning: 'electron mass', unit: 'kg' }] },
      { expr: 'I(θ) = I₀ · sinc²(π a sinθ/λ) · cos²(π d sinθ/λ)', name: 'two-slit far-field intensity', variables: [{ symbol: 'a', meaning: 'slit width', unit: 'm' }, { symbol: 'd', meaning: 'slit separation', unit: 'm' }] },
      { expr: 'visibility = 1 − f', name: 'fringe visibility with a fraction f path-marked', variables: [{ symbol: 'f', meaning: 'fraction of electrons with recorded path' }] },
    ],
    concepts: ['wave-particle-duality-double-slit', 'superposition-and-probability-amplitudes', 'which-path-information-and-complementarity', 'quantum-decoherence'],
    keywords: ['double slit', 'electron', 'interference', 'wave particle duality', 'Tonomura', 'which path', 'de Broglie', 'single electron'],
    sources: ['compadre-pqp-section-5-4', 'mit-ashrstnv-interference-notes', 'york-davies-wave-properties', 'nobel-1929-de-broglie-facts', 'hitachi-double-slit', 'pnas-profile-tonomura', 'sep-qm-decoherence', 'sep-qm', 'codata-2018'],
    load: () => import('./DoubleSlitView'),
  },
  {
    slug: 'decoherence-qubit', title: 'Superposition, measurement and decoherence', discipline: 'physics', fidelity: 'qualitative',
    summary: 'A two-path system: tune the phase and watch interference, sample measurement outcomes with the Born rule, then let the environment wash the interference out.',
    limitations: [
      'A single two-level system described by a 2×2 density matrix. The environment is not modelled, only its effect on the coherence.',
      'The exponential fading of coherence is an illustrative choice: real decoherence rates and shapes depend on the system and environment.',
      'Decoherence removes the observable interference but does not, by itself, settle which outcome occurs; that is the measurement problem, shown as unresolved.',
      'No observer or consciousness plays any role in the model: “measurement” means recording the outcome in a detector.',
    ],
    equations: [
      { expr: 'P(bright) = ½ + |c|·cos(φ + arg c)', name: 'recombined two-path probability', variables: [{ symbol: 'c', meaning: 'off-diagonal element of ρ (coherence)' }, { symbol: 'φ', meaning: 'relative phase', unit: 'rad' }] },
      { expr: 'Pr(bᵢ) = |⟨bᵢ|ψ⟩|²', name: 'Born rule', variables: [] },
    ],
    concepts: ['superposition-and-probability-amplitudes', 'quantum-decoherence', 'quantum-measurement-problem', 'interpretations-of-quantum-mechanics'],
    keywords: ['decoherence', 'qubit', 'density matrix', 'Born rule', 'measurement', 'interference', 'coherence', 'environment'],
    sources: ['sep-qm', 'sep-qm-decoherence'],
    load: () => import('./DecoherenceView'),
  },
  {
    slug: 'schrodingers-cat', title: 'Schrödinger’s cat: a thought experiment, read five ways', discipline: 'philosophy', fidelity: 'conceptual',
    summary: 'Step through Schrödinger’s 1935 thought experiment and see how Copenhagen, many-worlds, pilot-wave, collapse and decoherence accounts each describe the same box.',
    limitations: [
      'A thought experiment, never performed with a cat. Nothing here is a model of a real experiment.',
      'The decay probability uses an illustrative half-life.',
      'Each interpretation is summarised in one or two sentences from its concept page; the summaries simplify and do not settle which (if any) is right.',
      'The standard interpretations make the same predictions for this experiment; the many-worlds branches are an interpretation, never observed.',
    ],
    equations: [{ expr: 'P(decayed by t) = 1 − e^(−t ln2 / T½)', name: 'decay probability', variables: [{ symbol: 'T½', meaning: 'illustrative half-life' }] }],
    concepts: ['schrodingers-cat', 'interpretations-of-quantum-mechanics', 'everett-many-worlds', 'quantum-measurement-problem', 'quantum-decoherence'],
    keywords: ['Schrodinger', 'cat', 'thought experiment', 'superposition', 'interpretation', 'many worlds', 'Copenhagen'],
    sources: ['sep-qm-copenhagen-faye', 'sep-qm-manyworlds-vaidman', 'sep-qm-bohm-goldstein', 'sep-qm-collapse-ghirardi-bassi', 'sep-qm-decoherence'],
    load: () => import('./CatView'),
  },
];
