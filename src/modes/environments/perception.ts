/** PSYCHOLOGY & PERCEPTION environment (Gate 31D). Curates the knowledge registry; see ./types.ts. */
import type { EnvironmentSpec } from './types';

export const SPEC: EnvironmentSpec = {
  id: 'perception',
  lead: { label: 'Rebuild a room from memory', to: '#/perception/memory-room' },
  intro: [
    'This environment covers how sensing, memory and belief turn the physical world into experience. The demonstrations are for learning only. They are not clinical tests, they diagnose nothing, and your results stay in this browser tab: nothing is stored or sent.',
  ],
  distinctions: [
    { title: 'Findings and their limits', text: 'Each behavioural finding comes with notes on sample, replication and effect size. Correlation is not presented as causation.', action: { label: 'See what a study comparison can isolate', to: '#/perception/pattern-evidence?do=placebo' } },
    { title: 'Experience and explanation', text: 'A reported experience is real as a report. What explains it is a separate question with its own status.', action: { label: 'Set a report beside its candidate accounts', to: '#/perception/sleep-night?do=compare' } },
  ],
  sections: [
    {
      id: 'senses', title: 'Senses and signals',
      blurb: 'How receptors turn light, sound and touch into nerve signals.',
      concepts: ['sensory-transduction', 'sensory-adaptation', 'multisensory-integration', 'action-potential', 'synaptic-transmission', 'resting-membrane-potential', 'electromagnetic-spectrum'],
      gaps: ['evolution and development of the senses', 'an afterimage demonstration'],
      sims: ['sense-path', 'senses-and-signals', 'action-potential'],
      action: { label: 'Follow light from the eye to a nerve signal', to: '#/perception/sense-path' },
      actions: {
        'sensory-transduction': { label: 'Move the light and follow it to a signal', to: '#/perception/sense-path?do=light' },
        'sensory-adaptation': { label: 'Hold a stimulus on and watch it fade', to: '#/perception/sense-path?do=adapt' },
        'multisensory-integration': { label: 'Offset a flash and a beep in time', to: '#/perception/sense-path?do=sync' },
        'action-potential': { label: 'Change the current and send a spike', to: '#/perception/sense-path?do=spike' },
        'synaptic-transmission': { label: 'Step across a synapse', to: '#/perception/sense-path?do=synapse' },
        'resting-membrane-potential': { label: 'Change ion levels, compute the resting potential', to: '#/perception/sense-path?do=rest' },
        'electromagnetic-spectrum': { label: 'Find what the eye registers on the spectrum', to: '#/perception/sense-path?do=receptors' },
      },
      life: { preset: 'perception-senses', question: 'what does a coarse sensor register, and what does it miss?' },
      views: [
        { label: 'Nerves', route: '#/biologic/nerves' },
        { label: 'Acoustics', route: '#/spectral/acoustics' },
        { label: 'Geometric optics', route: '#/spectral/optics' },
      ],
    },
    { id: 'attention', title: 'Attention, illusions and reaction time', blurb: 'What we notice, what we miss, and how the brain’s inferences can be fooled.', concepts: ['attention-and-inattentional-blindness', 'visual-illusions', 'predictive-processing', 'reaction-time-and-hicks-law'], sims: ['attention-room', 'muller-lyer', 'reaction-time'], gaps: ['auditory illusions'],
      action: { label: 'Follow one ball while the shelves change', to: '#/perception/attention-room' },
      actions: {
        'attention-and-inattentional-blindness': { label: 'Count bounces while the shelves change', to: '#/perception/attention-room?do=track' },
        'visual-illusions': { label: 'Move the viewpoint to see the rods’ true lengths', to: '#/perception/attention-room?do=illusion' },
        'predictive-processing': { label: 'Guess the hidden shape before each reveal', to: '#/perception/attention-room?do=reveal' },
        'reaction-time-and-hicks-law': { label: 'Add response pads and plot your mean times', to: '#/perception/attention-room?do=hick' },
      },
      life: { preset: 'perception-attention', question: 'while you follow one glider, does anything else on the board change?' },
    },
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
    { id: 'sleep', title: 'Consciousness, sleep and altered states', blurb: 'Theories of consciousness, sleep stages, dreams, hallucinations and reported extraordinary experiences.', concepts: ['theories-of-consciousness', 'sleep-stages', 'dreaming-rem-and-lucid-dreams', 'hallucinations-and-altered-states'], sims: ['sleep-night', 'sleep-hypnogram', 'circadian-two-process'],
      action: { label: 'Scrub a night of sleep, stage by stage', to: '#/perception/sleep-night' },
      actions: {
        'theories-of-consciousness': { label: 'Switch theories on one brain schematic', to: '#/perception/sleep-night?do=theories' },
        'sleep-stages': { label: 'Scrub the night and read each stage', to: '#/perception/sleep-night?do=scrub' },
        'dreaming-rem-and-lucid-dreams': { label: 'Place dream reports beside the stages', to: '#/perception/sleep-night?do=reports' },
        'hallucinations-and-altered-states': { label: 'Compare an experience with its accounts', to: '#/perception/sleep-night?do=compare' },
      },
      life: { preset: 'perception-sleep', question: 'when two patterns are spliced, what survives from each?' },
    },
    { id: 'belief', title: 'Belief, expectation and culture', blurb: 'Confirmation bias, placebo, pattern-seeking, social learning and cultural transmission.', concepts: ['confirmation-bias-and-belief-formation', 'placebo-and-nocebo-effects', 'apophenia-and-the-clustering-illusion', 'agency-detection-and-magical-thinking', 'social-learning-and-cultural-transmission'], sims: ['pattern-evidence', 'clustering-illusion', 'cultural-transmission'],
      action: { label: 'Guess: random or clustered? Then measure', to: '#/perception/pattern-evidence' },
      actions: {
        'confirmation-bias-and-belief-formation': { label: 'Pick cards to uncover, then see the whole grid', to: '#/perception/pattern-evidence?do=select' },
        'placebo-and-nocebo-effects': { label: 'Toggle blinding and see what a comparison isolates', to: '#/perception/pattern-evidence?do=placebo' },
        'apophenia-and-the-clustering-illusion': { label: 'Judge a dot cloud, then check its spacing', to: '#/perception/pattern-evidence?do=cluster' },
        'agency-detection-and-magical-thinking': { label: 'Find which display hides a chase', to: '#/perception/pattern-evidence?do=motion' },
        'social-learning-and-cultural-transmission': { label: 'Raise conformity and compare groups', to: '#/perception/pattern-evidence?do=imitate' },
      },
      life: { preset: 'perception-belief', question: 'one board was seeded at random, the other in clumps: can you tell which?' },
      gaps: ['collective memory', 'imagination, creativity and storytelling', 'how dreams and inherited traditions shape art, film and worldbuilding'] },
  ],
};
