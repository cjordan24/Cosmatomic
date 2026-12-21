/**
 * Phase 32, Stage 7: perception/attention, time/mind and perception/belief simulations.
 *   attention-room    opens at #/perception/attention-room and #/time/attention-room (and #/sim/attention-room)
 *   pattern-evidence  opens at #/perception/pattern-evidence (and #/sim/pattern-evidence)
 * Both are demonstrations written for this page. Statements about attention, felt time, belief, placebo, agency or
 * transmission are shown only as text from the concept pages (getConcept), never written here.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

const PRIVATE = 'Not a test: it diagnoses nothing and measures nothing about you that is kept. Your counts, marks, guesses, times and estimates stay in this browser tab only: they are not put in the address, stored or sent.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'attention-room', title: 'An adjustable viewing room', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'One 3D room, several set-ups: follow a ball while shelf objects change, look down a corridor at two rods, guess an object as a screen slides away, respond to 1 to 8 pads, and watch then reproduce an interval with and without a busy room.',
    limitations: [
      PRIVATE,
      'The motions, changes, corridor and intervals are arithmetic written for this page (straight lines reflected off walls; a pinhole camera; seeded times). They are not a model of attention, perception or the sense of time.',
      'Projected lengths are the model’s calculation for a reference image 600 px tall with a 50° field of view; your screen shows the same picture at another size, so only the ratio carries over.',
      'Times are read with the browser clock (performance.now). Screen refresh, the 3D renderer and the keyboard or touch screen add delays of tens of milliseconds that vary by device: compare your own conditions with each other, not with published numbers.',
      'The page computes these set-ups and cites nothing itself, except the concept page source for the logarithmic choice relation. Findings are quoted from the concept pages, which hold the citations.',
    ],
    equations: [
      { expr: 'x(t) = reflect(x₀ + vₓ·t) within ±A', name: 'straight-line motion between walls (the model’s calculation)', variables: [{ symbol: 'A', meaning: 'half-size of the floor area', unit: 'scene units' }, { symbol: 'vₓ', meaning: 'speed along x', unit: 'scene units per second' }] },
      { expr: 'ℓ = f·L / d,  f = (H/2) / tan(θ/2)', name: 'pinhole projection of a rod lying across the line of sight (the model’s calculation)', variables: [{ symbol: 'L', meaning: 'true rod length', unit: 'scene units' }, { symbol: 'd', meaning: 'depth of the rod in front of the camera', unit: 'scene units' }, { symbol: 'H', meaning: 'reference image height (600)', unit: 'px' }, { symbol: 'θ', meaning: 'vertical field of view (50°)', unit: '°' }] },
      { expr: 'RT = a + b·log₂(N + 1)', name: 'straight line fitted to your own mean times (the page’s choice of axis)', variables: [{ symbol: 'N', meaning: 'number of response pads' }, { symbol: 'a', meaning: 'intercept', unit: 'ms' }, { symbol: 'b', meaning: 'slope', unit: 'ms per unit of log₂(N + 1)' }], validity: 'A least-squares line through a few trials of one person; the concept page states only that response time rises with the logarithm of the number of choices.' },
    ],
    concepts: ['attention-and-inattentional-blindness', 'visual-illusions', 'predictive-processing', 'reaction-time-and-hicks-law', 'subjective-time-perception', 'influences-on-felt-time'],
    keywords: ['attention', 'inattentional blindness', 'change blindness', 'tracking', 'illusion', 'Ponzo', 'perspective', 'occlusion', 'prediction', 'Hick', 'reaction time', 'interval', 'felt time', 'duration'],
    sources: ['martinos-kveraga-2002-hicks-law'],
    load: () => import('./AttentionRoomView'),
  },
  {
    slug: 'pattern-evidence', title: 'Patterns and expectation', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'Five small desks in 3D: uncover evidence cards, take apart a placebo study design, judge a dot cloud from several angles before a nearest-neighbour statistic, compare two motion displays, and copy the majority across seeded groups.',
    limitations: [
      PRIVATE,
      'Cards, dot clouds, movers and groups are seeded toy set-ups written for this page; the card hypothesis is a toy rule about these cards only.',
      'The study-design diagram shows which parts are present in each arm, not how large any effect is; its blocks are not data.',
      'Clark–Evans ratio: the textbook expectation 0.5/√λ ignores the square’s edges, where nearest neighbours are farther away, so it is shown beside a Monte Carlo expectation for random patterns in the same square (which includes the edges). No edge correction is applied to the observed distances.',
      'The copying model is the two-variant conformity recursion with binomial sampling, reused from the cultural-transmission page; no migration, innovation or other bias.',
      'The page computes these set-ups and cites only the source of the conformity recursion. Findings are quoted from the concept pages, which hold the citations.',
    ],
    equations: [
      { expr: 'R = r̄ / (0.5/√λ),  SE = 0.26136/√(n·λ)', name: 'Clark–Evans nearest-neighbour ratio (the model’s calculation)', variables: [{ symbol: 'r̄', meaning: 'mean nearest-neighbour distance', unit: 'side of the square' }, { symbol: 'λ', meaning: 'points per unit area' }, { symbol: 'n', meaning: 'number of points' }], validity: 'No edge correction; compare with the Monte Carlo expectation shown beside it.' },
      { expr: 'p′ = p + D·p(1 − p)(2p − 1)', name: 'conformist transmission', variables: [{ symbol: 'p', meaning: 'frequency of variant A' }, { symbol: 'D', meaning: 'conformity coefficient: 0 unbiased, > 0 conformist, < 0 anti-conformist' }] },
    ],
    concepts: ['confirmation-bias-and-belief-formation', 'placebo-and-nocebo-effects', 'apophenia-and-the-clustering-illusion', 'agency-detection-and-magical-thinking', 'social-learning-and-cultural-transmission'],
    keywords: ['confirmation bias', 'evidence', 'placebo', 'nocebo', 'study design', 'blinding', 'clustering illusion', 'apophenia', 'nearest neighbour', 'agency', 'chase', 'conformity', 'imitation', 'cultural transmission'],
    sources: ['denton-2020-conformity-anticonformity'],
    load: () => import('./PatternEvidenceView'),
  },
];
