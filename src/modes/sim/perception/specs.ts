/**
 * Phase 31 PSYCHOLOGY & PERCEPTION simulations (Gate 31D). Each opens at #/perception/<slug> (and #/sim/<slug>).
 * Self-experiments keep results in component state only: nothing is stored or sent, and none is a clinical test.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

const PRIVATE = 'An educational demonstration, not a clinical or diagnostic test. Your results stay in this browser tab; nothing is stored or sent.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'reaction-time', title: 'Reaction time and the number of choices', discipline: 'psychology', fidelity: 'quantitative',
    summary: 'Press the matching key as fast as you can with 1, 2, 4 or 8 possible targets, and see your reaction time grow with log₂ of the number of choices.',
    limitations: [
      PRIVATE,
      'Browser and keyboard latency add tens of milliseconds that vary by device; compare your own conditions with each other, not with published numbers.',
      'A few trials from one person: a straight-line fit can be poor, and practice, fatigue and errors all matter.',
    ],
    equations: [{ expr: 'RT ≈ a + b·log₂(n)', name: 'Hick–Hyman relation (set-size effect)', variables: [{ symbol: 'n', meaning: 'number of equally likely choices' }, { symbol: 'b', meaning: 'extra time per doubling of choices', unit: 'ms' }] }],
    concepts: ['reaction-time-and-hicks-law', 'attention-and-inattentional-blindness'],
    keywords: ['reaction time', 'Hick', 'choice', 'response time', 'information', 'experiment'],
    sources: ['mcdougle-collins-2021-rt-model'],
    load: () => import('./ReactionTimeView'),
  },
  {
    slug: 'muller-lyer', title: 'Measure your own Müller-Lyer illusion', discipline: 'psychology', fidelity: 'quantitative',
    summary: 'Adjust one line until it looks as long as the other. The difference between what looks equal and what is equal measures the illusion for you.',
    limitations: [
      PRIVATE,
      'Screen size, viewing distance and fin angle all change the size of the illusion.',
      'Individual and cross-cultural differences in this illusion are debated; one person’s result says nothing about a group.',
    ],
    equations: [{ expr: 'illusion % = |standard − comparison| / standard × 100', name: 'illusion magnitude (adjustment task)', variables: [] }],
    concepts: ['visual-illusions', 'predictive-processing'],
    keywords: ['Muller-Lyer', 'illusion', 'line length', 'arrows', 'perception', 'experiment'],
    sources: ['msstate-epsych-muller-lyer', 'msstate-epsych-muller-lyer-intro', 'shaqiri-2018-sex-differences-vision'],
    load: () => import('./MullerLyerView'),
  },
  {
    slug: 'clustering-illusion', title: 'Which pattern is random? The clustering illusion', discipline: 'psychology', fidelity: 'quantitative',
    summary: 'Guess which of two dot patterns is random, then check with the Clark–Evans ratio: real randomness has clumps and gaps that look like pattern.',
    limitations: [
      'The “random” pattern is uniform random placement in a square; the “even” one is a jittered grid. Real-world patterns are neither.',
      'The random-pattern expectation is a Monte Carlo average of 150 random patterns, so the ratio carries a small sampling error.',
      'Your guesses are not recorded beyond this tab.',
    ],
    equations: [{ expr: 'R = r̄_observed / r̄_random', name: 'Clark–Evans ratio', variables: [{ symbol: 'r̄', meaning: 'mean nearest-neighbour distance' }] }],
    concepts: ['apophenia-and-the-clustering-illusion', 'probability-basics'],
    keywords: ['random', 'clustering illusion', 'apophenia', 'pattern', 'nearest neighbour', 'hot hand', 'Poisson'],
    sources: ['spatstat-clarkevans-doc', 'huebner-2022-position-biases'],
    load: () => import('./ClusteringView'),
  },
  {
    slug: 'sleep-hypnogram', title: 'A night of sleep, stage by stage', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'An illustrative hypnogram: NREM–REM cycles of 80–100 minutes, deep sleep early, longer REM towards morning.',
    limitations: [
      'Conceptual: the cycle length, number of cycles and the early-N3, late-REM pattern follow NHLBI and NINDS; the minute-by-minute stage lengths inside each cycle are illustrative.',
      'No stage percentages are shown (no readable source gave them). Not a sleep study, not a diagnosis.',
    ],
    concepts: ['sleep-stages', 'dreaming-rem-and-lucid-dreams', 'circadian-rhythms'],
    keywords: ['hypnogram', 'sleep stages', 'REM', 'NREM', 'deep sleep', 'sleep cycle', 'dreams'],
    sources: ['nhlbi-how-sleep-works-stages', 'ninds-brain-basics-sleep'],
    load: () => import('./HypnogramView'),
  },
  {
    slug: 'cultural-transmission', title: 'Copying the majority: cultural transmission', discipline: 'psychology', fidelity: 'quantitative',
    summary: 'Many groups each start with the same mix of two customs. Unbiased copying lets chance decide; conformist copying pulls each group to its local majority.',
    limitations: [
      'Two cultural variants, one trait, non-overlapping generations, every learner copies the previous generation; no migration, innovation or content bias.',
      'A model of a transmission rule, not of any particular culture or belief; it shows how a rule can preserve differences between groups, not that real groups follow it.',
      'Seeded random numbers.',
    ],
    equations: [{ expr: 'p′ = p + D·p(1 − p)(2p − 1)', name: 'conformist transmission', variables: [{ symbol: 'p', meaning: 'frequency of variant A' }, { symbol: 'D', meaning: 'conformity coefficient: 0 unbiased, > 0 conformist, < 0 anti-conformist (−2 < D < 1)' }] }],
    concepts: ['social-learning-and-cultural-transmission'],
    keywords: ['conformity', 'cultural evolution', 'social learning', 'transmission', 'tradition', 'drift', 'Boyd Richerson'],
    sources: ['denton-2020-conformity-anticonformity', 'denton-2021-random-conformity'],
    load: () => import('./TransmissionView'),
  },
  {
    slug: 'memory-room', title: 'Rebuild a room from memory', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'Study a 3D room of plain geometric objects, hide it and put the objects back from memory, then overlay the original to see what moved, turned, swapped or went missing. Two timing variants compare how long a scene felt with the clock.',
    limitations: [
      PRIVATE,
      'A puzzle for exploring reconstruction, not a memory test: it has no norms, and its counts describe one attempt at one room.',
      'Placements, estimates and differences are kept in React state only. They are not put in the address or in notebook snapshots.',
      'The rooms are seeded arrangements of original procedural shapes on a 5 × 5 floor; they model no real place or study.',
    ],
    concepts: ['reconstructive-memory-and-false-memory', 'subjective-time-perception', 'influences-on-felt-time'],
    keywords: ['memory', 'reconstruction', 'false memory', 'recall', 'room', 'felt time', 'duration estimate', 'experiment'],
    sources: [],
    load: () => import('./MemoryRoomView'),
  },
];
