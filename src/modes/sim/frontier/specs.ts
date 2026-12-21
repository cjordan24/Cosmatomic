/**
 * Phase 32, Stage 7: frontier simulations for the Dimensions hub (interpretations, extra, multiverse). Each opens in
 * place at #/dimensions/<slug> (and at #/sim/<slug>).
 *
 * None cites a source of its own: every statement about a theory, an interpretation or an experiment is pulled at
 * runtime from the concept pages (which carry the sources), and the only numbers computed are labelled model
 * arithmetic or illustrative values.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

const QUOTED = 'Statements about theories, interpretations and experiments are quoted at runtime from the linked concept pages, which carry the sources; this page computes its drawing and cites nothing itself.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'measurement-chain', title: 'One experiment, several accounts', discipline: 'physics', fidelity: 'conceptual',
    summary: 'A source, a beam splitter, two detectors, a pointer and a written record, in 3D. Step along the chain to see what the formalism assigns at each stage, then lay different interpretations over the same apparatus.',
    limitations: [
      'An ideal lossless beam splitter and ideal detectors; phases are left out because they do not change |amplitude|². No noise, losses or timing.',
      'The overlays draw what each account says happens; they are pictures, not simulations of different physics. Where a collapse is drawn (Copenhagen at the apparatus, GRW at the pointer, QBism at the reader) the location is schematic.',
      'The pilot-wave overlay uses an illustrative stand-in for the guidance equation: a seeded start position below R takes arm A. It reproduces the Born frequencies over many seeds but is not Bohmian dynamics.',
      'Branching (many-worlds) is a hypothetical reading of the mathematics; it has never been observed. The box and the friend views are thought experiments; the half-life is illustrative and the recorded run is one seeded draw.',
      QUOTED,
    ],
    equations: [
      { expr: '|ψ⟩ → √R |A⟩ + √(1 − R) |B⟩', name: 'ideal beam splitter (phases omitted)', variables: [{ symbol: 'R', meaning: 'share sent to path A (reflectivity)' }] },
      { expr: 'P(A) = |√R|² = R,  P(B) = 1 − R', name: 'Born rule (the model’s calculation)', variables: [] },
      { expr: 'branches = 2ⁿ', name: 'hypothetical branch count after n two-outcome measurements', variables: [{ symbol: 'n', meaning: 'measurements in a row' }] },
      { expr: 'P(decayed by t) = 1 − 2^(−t/T½)', name: 'exponential decay', variables: [{ symbol: 'T½', meaning: 'half-life (illustrative)', unit: 'min' }, { symbol: 't', meaning: 'time the box stays closed', unit: 'min' }] },
    ],
    concepts: ['quantum-measurement-problem', 'interpretations-of-quantum-mechanics', 'everett-many-worlds', 'schrodingers-cat', 'wigners-friend', 'quantum-decoherence'],
    keywords: ['measurement problem', 'collapse', 'Copenhagen', 'many worlds', 'pilot wave', 'Bohm', 'GRW', 'QBism', 'decoherence', 'Wigner', 'cat', 'beam splitter'],
    sources: [],
    load: () => import('./MeasurementChainView'),
  },
  {
    slug: 'compact-dimension', title: 'Exploring a compact coordinate', discipline: 'physics', fidelity: 'conceptual',
    summary: 'A long thin tube looks like a line from far away. Zoom in to find the small circle, send a point walking around it, count the coordinates different theories use, and see what searches have constrained.',
    limitations: [
      'The tube is an analogy for compactification, not a model of space: its circumference (1 unit) and length (10⁶ units) are illustrative.',
      'The coordinate counts are read from the concept pages at runtime; where a page gives only a total, no split into space, time and compact coordinates is drawn.',
      'In the search view, the hypothetical circumference is yours to set; comparing it with a tested distance is arithmetic, not a statement of what is excluded.',
      QUOTED,
    ],
    equations: [
      { expr: 'apparent diameter / window = (C/π) / (L / 10^z)', name: 'zoom (the model’s calculation)', variables: [{ symbol: 'C', meaning: 'circumference (illustrative)', unit: 'unit' }, { symbol: 'L', meaning: 'tube length (illustrative)', unit: 'unit' }, { symbol: 'z', meaning: 'zoom, log₁₀ of magnification' }] },
      { expr: 'wraps = s sin θ / C', name: 'walk around the circle', variables: [{ symbol: 's', meaning: 'distance walked', unit: 'unit' }, { symbol: 'θ', meaning: 'heading from the tube’s length', unit: '°' }] },
    ],
    concepts: ['kaluza-klein-and-extra-dimensions', 'string-theory-and-m-theory', 'searches-for-extra-dimensions'],
    keywords: ['extra dimensions', 'compactification', 'Kaluza-Klein', 'string theory', 'M-theory', 'inverse-square law', 'LHC'],
    sources: [],
    load: () => import('./CompactDimensionView'),
  },
  {
    slug: 'testability-map', title: 'Testing speculative proposals', discipline: 'philosophy', fidelity: 'conceptual',
    summary: 'A hypothetical bubble-nucleation schematic in 3D with a small observable region inside one bubble, and a map of which proposed observations could tell which claims apart, if any.',
    limitations: [
      'The bubble picture is a schematic, not a calculation of eternal inflation: nucleation rate and expansion rate are dimensionless sliders, positions come from a seeded generator, and bubble walls grow as (1 − e^(−H·Δt))/H in box units.',
      'No other universe has been observed; the bubbles are hypothetical and labelled so.',
      'Which observation bears on which claim is read from the concept-page sentences shown beside it; where the pages give no such link, the page shows “none”.',
      QUOTED,
    ],
    equations: [
      { expr: 'r(t) = (1 − e^(−H (t − tₙ))) / H', name: 'schematic bubble radius (box units)', variables: [{ symbol: 'H', meaning: 'expansion rate (schematic)' }, { symbol: 'tₙ', meaning: 'nucleation time' }] },
      { expr: 'new bubbles per step ~ Poisson(λ · free volume · Δt)', name: 'seeded nucleation (schematic)', variables: [{ symbol: 'λ', meaning: 'nucleation rate (schematic)' }] },
    ],
    concepts: ['cosmological-multiverse-and-eternal-inflation', 'testability-and-falsifiability'],
    keywords: ['multiverse', 'eternal inflation', 'bubble universe', 'falsifiability', 'Popper', 'testability'],
    sources: [],
    load: () => import('./TestabilityMapView'),
  },
];
