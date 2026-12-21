/** PSYCHOLOGY & PERCEPTION environment (Gate 31D). Curates the knowledge registry; see ./types.ts. */
import type { EnvironmentSpec } from './types';

export const SPEC: EnvironmentSpec = {
  id: 'perception',
  lead: { label: 'Rebuild a room from memory', to: '#/perception/memory-room' },
  intro: [
    'This environment covers how sensing, memory and belief turn the physical world into experience. The demonstrations are for learning only. They are not clinical tests, they diagnose nothing, and your results stay in this browser tab: nothing is stored or sent.',
  ],
  distinctions: [
    { title: 'Findings and their limits', text: 'Each behavioural finding comes with notes on sample, replication and effect size. Correlation is not presented as causation.' },
    { title: 'Experience and explanation', text: 'A reported experience is real as a report. What explains it is a separate question with its own status.' },
  ],
  sections: [
    {
      id: 'senses', title: 'Senses and signals',
      blurb: 'How receptors turn light, sound and touch into nerve signals.',
      concepts: ['sensory-transduction', 'sensory-adaptation', 'multisensory-integration', 'action-potential', 'synaptic-transmission', 'resting-membrane-potential', 'electromagnetic-spectrum'],
      gaps: ['evolution and development of the senses', 'an interactive sensory-adaptation or afterimage demonstration'],
      sims: ['senses-and-signals', 'action-potential'],
      views: [
        { label: 'Nerves', route: '#/biologic/nerves' },
        { label: 'Acoustics', route: '#/spectral/acoustics' },
        { label: 'Geometric optics', route: '#/spectral/optics' },
      ],
    },
    { id: 'attention', title: 'Attention, illusions and reaction time', blurb: 'What we notice, what we miss, and how the brain’s inferences can be fooled.', concepts: ['attention-and-inattentional-blindness', 'visual-illusions', 'predictive-processing', 'reaction-time-and-hicks-law'], sims: ['muller-lyer', 'reaction-time'], gaps: ['auditory illusions'] },
    {
      id: 'memory', title: 'Memory and time',
      blurb: 'Memory is rebuilt each time it is recalled, and felt duration depends on what we attend to.',
      concepts: ['reconstructive-memory-and-false-memory', 'subjective-time-perception', 'influences-on-felt-time'],
      sims: ['memory-room', 'time-reproduction'],
      action: { label: 'Study a room, hide it, rebuild it from memory', to: '#/perception/memory-room' },
      actions: {
        'reconstructive-memory-and-false-memory': { label: 'Put the objects back and overlay the original', to: '#/perception/memory-room' },
        'subjective-time-perception': { label: 'Estimate a scene’s length, then replay it with the clock', to: '#/perception/memory-room?do=duration' },
        'influences-on-felt-time': { label: 'Compare a busy and a quiet scene of the same length', to: '#/perception/memory-room?do=density' },
      },
      life: { preset: 'perception-memory', question: 'after watching a board, can you repaint the part that was hidden?' },
      gaps: ['a dream-association experiment (planned with the sleep section)'],
    },
    { id: 'sleep', title: 'Consciousness, sleep and altered states', blurb: 'Theories of consciousness, sleep stages, dreams, hallucinations and reported extraordinary experiences.', concepts: ['theories-of-consciousness', 'sleep-stages', 'dreaming-rem-and-lucid-dreams', 'hallucinations-and-altered-states'], sims: ['sleep-hypnogram', 'circadian-two-process'] },
    { id: 'belief', title: 'Belief, expectation and culture', blurb: 'Confirmation bias, placebo, pattern-seeking, social learning and cultural transmission.', concepts: ['confirmation-bias-and-belief-formation', 'placebo-and-nocebo-effects', 'apophenia-and-the-clustering-illusion', 'agency-detection-and-magical-thinking', 'social-learning-and-cultural-transmission'], sims: ['clustering-illusion', 'cultural-transmission'], gaps: ['collective memory', 'imagination, creativity and storytelling', 'how dreams and inherited traditions shape art, film and worldbuilding'] },
  ],
};
