/** TIME environment (Gate 31B). Curates the knowledge registry; see ./types.ts. */
import type { EnvironmentSpec } from './types';

export const SPEC: EnvironmentSpec = {
  id: 'time',
  lead: { label: 'Race a GPS clock against a ground clock', to: '#/time/relativistic-clocks?do=gps' },
  intro: [
    'Time is studied by physics, astronomy, biology, psychology, history and philosophy, and each asks a different question. This environment keeps those questions apart and links them where a source connects them.',
  ],
  distinctions: [
    { title: 'Physical time', text: 'What clocks measure. In relativity it depends on the clock’s motion and on gravity, and the differences are measured.', action: { label: 'Compare two clocks in orbit and on the ground', to: '#/time/relativistic-clocks?do=gps' } },
    { title: 'Biological time', text: 'Rhythms kept by living cells, such as the roughly daily circadian cycle.' },
    { title: 'Experienced time', text: 'How long something feels. It changes with attention, emotion and memory, and does not change what any clock reads.' },
    { title: 'Philosophy of time', text: 'Questions such as whether only the present exists. Arguments, not measurements, decide these positions.' },
  ],
  sections: [
    {
      id: 'relativity', title: 'Spacetime, clocks and relativity',
      blurb: 'Moving clocks and clocks deep in gravity tick at different rates, and observers in relative motion disagree about what is simultaneous.',
      concepts: ['spacetime-and-worldlines', 'special-relativity-time-dilation', 'relativity-of-simultaneity', 'light-cones-and-causality', 'gravitational-time-dilation', 'time-near-black-holes'],
      sims: ['relativistic-clocks', 'spacetime-diagram', 'relativity-foundations', 'tests-of-general-relativity'],
      action: { label: 'Separate motion and gravity on an orbiting clock', to: '#/time/relativistic-clocks?do=gps' },
      actions: {
        'spacetime-and-worldlines': { label: 'Measure the proper time between two events', to: '#/time/spacetime-diagram?do=cause' },
        'special-relativity-time-dilation': { label: 'Speed up a clock with gravity switched off', to: '#/time/relativistic-clocks?do=speed' },
        'relativity-of-simultaneity': { label: 'Tilt the frame and watch “now” change', to: '#/time/spacetime-diagram?do=sim' },
        'light-cones-and-causality': { label: 'Drag an event across a light cone', to: '#/time/spacetime-diagram?do=cone' },
        'gravitational-time-dilation': { label: 'Raise a clock with speed switched off', to: '#/time/relativistic-clocks?do=gravity' },
        'time-near-black-holes': { label: 'Put a clock on a neutron star', to: '#/time/relativistic-clocks?body=ns&alt=0&circ=0&v=0&ref=far' },
      },
      life: { preset: 'time-relativity', question: 'does sampling a run less often change the run, or only the display?' },
      views: [
        { label: 'Black holes and compact objects', route: '#/cosmic/compact' },
      ],
    },
    {
      id: 'arrow', title: 'Entropy and the direction of time',
      blurb: 'The microscopic laws barely distinguish past from future. Entropy, which tends to rise, does.',
      concepts: ['arrow-of-time', 'second-law-of-thermodynamics', 'time-reversal-symmetry'],
      sims: ['entropy-urn'],
      gaps: ['quantum mechanics and time (the role of time in quantum theory)'],
      views: [{ label: 'Heat engines', route: '#/engineering/machines?tab=engines' }],
    },
    {
      id: 'cosmic', title: 'Cosmic time',
      blurb: 'The age of the universe and the expansion history it is measured from.',
      concepts: ['cosmic-time-and-age-of-universe', 'expanding-universe-hubble-law'],
      views: [
        { label: 'Expansion of the universe', route: '#/cosmic/universe' },
        { label: 'Cosmic microwave background', route: '#/cosmic/cmb' },
        { label: 'Deep time on Earth', route: '#/meteorology/deeptime' },
      ],
    },
    {
      id: 'keeping', title: 'Keeping time: clocks, calendars and standards',
      blurb: 'From the sky to atomic transitions: how the second, the day and the year are defined and kept.',
      concepts: ['atomic-clocks-and-the-si-second', 'coordinated-universal-time', 'gps-relativistic-corrections', 'calendars-and-chronology', 'history-of-mechanical-and-quartz-clocks'],
      sims: ['relativistic-clocks'],
      views: [{ label: 'Solar system clock', route: '#/cosmic', note: 'the app’s own simulation clock, in Julian days' }],
    },
    {
      id: 'body', title: 'Biological clocks',
      blurb: 'Body rhythms that track the day and the timing of sleep.',
      concepts: ['circadian-rhythms', 'sleep-stages'],
      sims: ['circadian-two-process', 'sleep-hypnogram'],
      gaps: ['the free-running period of the human clock (no readable source)'],
    },
    {
      id: 'mind', title: 'Experienced time',
      blurb: 'How long things feel, and why that differs from what a clock says.',
      concepts: ['subjective-time-perception', 'influences-on-felt-time', 'attention-and-inattentional-blindness'],
      sims: ['time-reproduction'],
    },
    {
      id: 'philosophy', title: 'What is time? Philosophical positions',
      blurb: 'Presentism, eternalism, time travel and whether time is fundamental.',
      concepts: ['presentism-eternalism-block-universe', 'closed-timelike-curves'],
      gaps: ['fundamental versus emergent time (covered only as open questions)'],
    },
  ],
};
