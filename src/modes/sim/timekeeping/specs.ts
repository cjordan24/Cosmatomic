/**
 * Phase 32, Stage 7: Time hub simulations for the sections time/keeping, time/body and time/philosophy. Each opens in
 * place at #/time/<slug> (and at #/sim/<slug>). Statements about the world are quoted at runtime from the concept pages;
 * the numbers are the arithmetic of the models named in `equations`.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'clock-chain', title: 'From oscillators to standards: following a second', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Five linked views of one clock chain: count an atomic oscillator up to a second, line up TAI, UTC and a GPS-style scale across a leap second, correct a satellite clock for relativity, move one date across calendars, and follow a single tick from a pendulum or a quartz crystal to the dial.',
    limitations: [
      'Second: the counter is an ideal one; a real atomic clock locks a microwave oscillator to the atoms and steers it, which is not modelled. Elapsed times are chosen on the slider, not measured.',
      'Time scales: the page quotes TAI − UTC = 37 s from 1 January 2017 from the concept page. Placing one inserted second just before that date, the 36 s before it, the negative leap second and the GPS-style offset (TAI − 19 s) are the mechanism’s arithmetic with ILLUSTRATIVE values; no leap-second table is reproduced.',
      'Satellite clock: the model of the relativistic-clocks page (non-rotating spherical Earth, circular orbit at 26 559.71 km, ground clock at the equatorial radius). One term alone uses its weak-field part; both together use the exact rate. Orbit eccentricity, Earth’s rotation and the geoid are ignored.',
      'Calendars: integer Julian Day Numbers (Fliegel–Van Flandern / Meeus) for the proleptic Gregorian and Julian calendars; astronomical year numbering (1 BCE = year 0). JDN is the Julian Date at noon of that civil day; time scales and time zones are not distinguished.',
      'Tick: small-swing pendulum with g = 9.80665 m s⁻² (standard gravity); no friction, temperature or amplitude effects. The 32 768 Hz crystal and its 15 halving stages are a common design used here as an ILLUSTRATION; the concept page does not state the frequency.',
      'This page computes models; the sources listed are those of the concept pages whose text it quotes.',
    ],
    equations: [
      { expr: '1 s = 9 192 631 770 periods of the Cs-133 hyperfine radiation;  seconds = ⌊N / 9 192 631 770⌋', name: 'counting to a second', variables: [{ symbol: 'N', meaning: 'whole cycles counted' }] },
      { expr: 'UTC = TAI − (TAI − UTC);  GPS-style = TAI − k', name: 'time scales', variables: [{ symbol: 'TAI − UTC', meaning: 'whole seconds; 37 s from 1 January 2017', unit: 's' }, { symbol: 'k', meaning: 'fixed offset of a scale without leap seconds (illustrative 19 s)', unit: 's' }] },
      { expr: 'dτ/dt = √(1 − r_s/r − v²/c²);  1 − dτ/dt ≈ GM/(rc²) + v²/(2c²)', name: 'satellite clock rate (relativistic-clocks model)', variables: [{ symbol: 'r', meaning: 'distance from Earth’s centre', unit: 'm' }, { symbol: 'v', meaning: 'orbital speed √(GM/r)', unit: 'm s⁻¹' }] },
      { expr: 'JDN = d + ⌊(153m′ + 2)/5⌋ + 365y′ + ⌊y′/4⌋ − ⌊y′/100⌋ + ⌊y′/400⌋ − 32045', name: 'Gregorian date → Julian Day Number (Fliegel & Van Flandern 1968)', variables: [{ symbol: 'y′, m′', meaning: 'year + 4800 − a and month + 12a − 3, a = ⌊(14 − month)/12⌋' }], validity: 'Julian calendar: drop the century terms and use − 32083' },
      { expr: 'T = 2π √(L / g);  dial gain per day = 86 400 (2/T − 1) s;  f_k = 32 768 Hz / 2^k', name: 'pendulum and divider', variables: [{ symbol: 'L', meaning: 'pendulum length', unit: 'm' }, { symbol: 'g', meaning: 'standard gravity 9.80665', unit: 'm s⁻²' }, { symbol: 'k', meaning: 'halving stages passed (0–15)' }], validity: 'small swings' },
    ],
    concepts: ['atomic-clocks-and-the-si-second', 'coordinated-universal-time', 'gps-relativistic-corrections', 'calendars-and-chronology', 'history-of-mechanical-and-quartz-clocks'],
    keywords: ['caesium', 'SI second', 'atomic clock', 'TAI', 'UTC', 'leap second', 'GPS', 'Julian Day', 'Gregorian', 'calendar', 'pendulum', 'escapement', 'quartz', 'divider'],
    sources: ['bipm-si-second', 'nist-si-second-intro', 'iers-bulletin-c-72', 'bipm-cgpm-2026-res5', 'bipm-cgpm-2022-res4', 'pogge-gps-relativity', 'usno-leap-years', 'usno-calendars', 'nist-wtt-early-clocks', 'nist-wtt-revolution'],
    load: () => import('./ClockChainView'),
  },
  {
    slug: 'day-cycle', title: 'Sleep and daily rhythm on a 24-hour ring', discipline: 'biology', fidelity: 'qualitative',
    summary: 'Several days drawn as rings: sleep pressure rises and falls as height, and the daily thresholds form bands. Shift the schedule or the body clock and see when pressure meets the threshold; pick a sleep stage and find it on the night.',
    limitations: [
      'Borbély’s two-process model with the standard parameters of the circadian-two-process page (time constants 18.2 h and 4.2 h, thresholds 0.67 and 0.17, amplitude 0.12, plain sine wave); it describes average tendencies, not any person.',
      'The sleeper here follows a fixed schedule; the model is not allowed to choose its own sleep times. The body-clock offset simply moves Process C against the local clock: no light, no re-entrainment over the days shown.',
      'The night of sleep stages is the illustrative night of the sleep-hypnogram page, not measured data; its minutes and shares describe that drawing, not a typical night.',
      'Not a sleep assessment and not medical advice.',
    ],
    equations: [
      { expr: 'awake: S ← 1 − (1 − S)·e^(−Δt/18.2 h);  asleep: S ← S·e^(−Δt/4.2 h)', name: 'Process S on a fixed schedule', variables: [{ symbol: 'S', meaning: 'sleep pressure (model units)' }] },
      { expr: 'H(t) = 0.67 + 0.12·C(t),  L(t) = 0.17 + 0.12·C(t),  C(t) = sin(2π(t − φ − Δ)/24 h)', name: 'thresholds with a body-clock offset', variables: [{ symbol: 'φ', meaning: 'phase of Process C (10 h)', unit: 'h' }, { symbol: 'Δ', meaning: 'body-clock offset against the local clock', unit: 'h' }] },
    ],
    concepts: ['circadian-rhythms', 'sleep-stages'],
    keywords: ['circadian', 'sleep pressure', 'jet lag', 'two-process', 'sleep stages', 'REM', 'N3', 'hypnogram', 'body clock'],
    sources: ['nigms-circadian', 'borbely-2022-two-process-beginnings', 'skeldon-dijk-2025-two-process-math', 'nhlbi-how-sleep-works-stages', 'ninds-brain-basics-sleep'],
    load: () => import('./DayCycleView'),
  },
  {
    slug: 'block-universe', title: 'Views of time: the present slice, the block and a loop', discipline: 'philosophy', fidelity: 'conceptual',
    summary: 'A block of invented events with time pointing up. Switch between presentism, the growing block and eternalism to see which events each view counts as existing; then trace an illustrative closed loop through tilted light cones and switch off the assumptions it needs.',
    limitations: [
      'The objects, their paths and the events are invented for this page; the diagram shows what each view says exists, not which view is right.',
      'The definitions of the views and the list of assumptions are quoted from the concept pages; the drawing adds no claim of its own.',
      'The loop diagram is ILLUSTRATIVE: light cones of 45° tilted by a chosen angle on a ring. It is not a solution of Einstein’s equations, and no closed timelike curve has been observed.',
      'This page computes no physical quantity; the sources listed are those of the concept pages it quotes.',
    ],
    concepts: ['presentism-eternalism-block-universe', 'closed-timelike-curves'],
    keywords: ['presentism', 'eternalism', 'block universe', 'growing block', 'now', 'closed timelike curve', 'time travel', 'Gödel', 'light cone'],
    sources: ['sep-presentism', 'iep-time', 'sep-time-travel-modern-physics'],
    load: () => import('./BlockUniverseView'),
  },
];
