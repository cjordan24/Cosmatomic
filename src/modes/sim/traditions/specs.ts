/**
 * Phase 32, Stage 6: Traditions hub simulations. Each opens in place at #/traditions/<slug> (and at #/sim/<slug>).
 * Both are pattern and geometry demonstrations written for this page. Neither cites a source, because neither makes a
 * claim about the world: cited statements on these subjects are in the evidence desk, from the research pipeline.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

const PRIVATE = 'Your readings and guesses stay in this browser tab only: they are not put in the address, stored or sent.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'agency-field', title: 'Who is after whom? Motion and the rule behind it', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'Plain shapes move over a floor in 3D, each by a simple hidden rule: chase, avoid, random turns, circling or bouncing. Say what each one seems to do, then reveal the rules and compare.',
    limitations: [
      'The rules are a few lines of steering arithmetic written for this page; they are not a model of animals, people or minds.',
      'Not a test: it measures nothing about you, and says nothing about agency detection in general or about anyone’s beliefs. Cited findings on agency detection are in the evidence desk.',
      PRIVATE,
    ],
    concepts: ['agency-detection-and-magical-thinking'],
    keywords: ['agency', 'intention', 'motion', 'chase', 'animacy', 'pattern', 'hidden rule'],
    sources: [],
    load: () => import('./AgencyFieldView'),
  },
  {
    slug: 'misdirection-stage', title: 'A tabletop move seen from two cameras', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'An invented tabletop apparatus of plain shapes: a token moves from one cup to the other behind a low wall while a bright cue rises. Watch from the audience seat, then replay from above or from the side.',
    limitations: [
      'An original geometric demonstration; it reproduces no published trick or performer’s method.',
      'The page computes line of sight only (what the wall and the cups block from the audience camera). It does not model attention or what a viewer notices; the cue is simply drawn at the same time as the move.',
      PRIVATE,
    ],
    concepts: ['stage-magic-and-misdirection'],
    keywords: ['misdirection', 'magic', 'occlusion', 'line of sight', 'camera', 'cups'],
    sources: [],
    load: () => import('./MisdirectionView'),
  },
];
