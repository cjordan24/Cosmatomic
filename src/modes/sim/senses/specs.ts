/**
 * Phase 32, Stage 7: Perception hub simulations for the senses and sleep sections. Each opens in place at
 * #/perception/<slug> (and at #/sim/<slug>).
 *
 * sense-path   computes with textbook models already in the repo (reduced eye, Hodgkin–Huxley 1952, Nernst and
 *              Hodgkin–Katz 1949, the ISO 21348 band table) and draws two schematic pieces (adaptation, synapse
 *              stepper) that are labelled illustrative. Statements about senses come from the concept pages.
 * sleep-night  reads the existing illustrative hypnogram; theories, dream text and accounts of hallucinations are
 *              pulled from the concept pages at run time. Invented dream reports are labelled as invented.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

const PRIVATE = 'Your own answers stay in this browser tab only: they are not put in the address, stored or sent.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'sense-path', title: 'From stimulus to signal', discipline: 'biology', fidelity: 'qualitative',
    summary: 'Follow a stimulus into a signal in 3D: light through a model eye to a photoreceptor, a held stimulus that fades, a flash and a beep on one time line, a nerve impulse along an axon, a synapse step by step, the resting potential from ion concentrations, and the part of the spectrum the eye registers.',
    limitations: [
      'The eye is Gullstrand’s reduced eye (one refracting surface, n = 4/3, r = 5.7 mm): it places the image, it does not model the lens, pupil or retina in detail. The light-to-signal curve is a schematic saturating curve I/(I + σ), not a measured photoreceptor response.',
      'The adaptation trace is ILLUSTRATIVE: a first-order equation chosen for this page (dA/dt = (S − A)/τ, R = S − 0.8·A). Its time constant is a slider, not a measured value, and its dip after offset is a property of the equation.',
      'The flash-and-beep entry only places two events on one time line. Browser timing (display refresh, audio latency) is approximate and the page cannot measure your device’s delays. It makes no claim about which offsets people judge simultaneous. Not a test.',
      'The impulse is the Hodgkin–Huxley (1952) squid-axon membrane model at 18.5 °C with a 0.5 ms current pulse; the travel along the axon is drawn as the same trace delayed by distance / velocity (their eq. 34 gives 18.8 m/s for their fibre), not a cable simulation. “Full spike” here means a peak above 50 mV from rest in this model.',
      'The synapse stepper is a sequence diagram of the steps named on the concept page; distances, timings and amounts are not to scale.',
      'Resting potential: Nernst and Hodgkin–Katz (1949) eq. (4) at 37 °C with R = N_A·k_B and F = N_A·e (exact SI). No pumps, no other ions, concentrations used for activities; Hodgkin and Katz call the equation “a rough approximation”. The default concentrations are typical textbook values, not from a concept page.',
      'Visible range: the visible category of the ISO 21348 table bundled with the spectral atlas (380–760 nm). The CIE notes that visible radiation has no precise limits.',
      PRIVATE,
    ],
    equations: [
      { name: 'Reduced eye: image position', expr: 'y = (f₂ − r) · tan θ', variables: [{ symbol: 'f₂ − r', meaning: 'nodal point to retina, 17.1 mm', unit: 'mm' }, { symbol: 'θ', meaning: 'angle of the source from the eye’s axis', unit: '°' }] },
      { name: 'Schematic adaptation (illustrative)', expr: 'dA/dt = (S − A)/τ,   R = S − 0.8·A', variables: [{ symbol: 'S', meaning: 'stimulus (arbitrary units)' }, { symbol: 'τ', meaning: 'time constant', unit: 's' }, { symbol: 'R', meaning: 'schematic response' }] },
      { name: 'Hodgkin–Huxley membrane (1952), eq. 26', expr: 'I = C_M dV/dt + ḡ_K n⁴(V − V_K) + ḡ_Na m³h(V − V_Na) + ḡ_l(V − V_l)', variables: [{ symbol: 'I', meaning: 'applied current density', unit: 'µA/cm²' }, { symbol: 'V', meaning: 'displacement from rest', unit: 'mV' }] },
      { name: 'Nernst', expr: 'E_ion = (RT/zF) ln(c_out / c_in)', variables: [{ symbol: 'R', meaning: 'molar gas constant N_A·k_B', unit: 'J/(mol·K)' }, { symbol: 'F', meaning: 'Faraday constant N_A·e', unit: 'C/mol' }, { symbol: 'T', meaning: '310.15 K (37 °C)', unit: 'K' }] },
      { name: 'Goldman–Hodgkin–Katz (Hodgkin & Katz 1949, eq. 4)', expr: 'V_m = (RT/F) ln[(P_K K_o + P_Na Na_o + P_Cl Cl_i) / (P_K K_i + P_Na Na_i + P_Cl Cl_o)]', variables: [{ symbol: 'P', meaning: 'relative permeability' }, { symbol: 'V_m', meaning: 'inside − outside', unit: 'mV' }] },
      { name: 'Photon', expr: 'f = c/λ,   E = h c/λ', variables: [{ symbol: 'c', meaning: '299 792 458 m/s (exact)', unit: 'm/s' }, { symbol: 'h', meaning: 'Planck constant (exact)', unit: 'J·s' }] },
    ],
    concepts: ['sensory-transduction', 'sensory-adaptation', 'multisensory-integration', 'action-potential', 'synaptic-transmission', 'resting-membrane-potential', 'electromagnetic-spectrum'],
    keywords: ['senses', 'transduction', 'photoreceptor', 'adaptation', 'multisensory', 'action potential', 'synapse', 'resting potential', 'Nernst', 'Goldman', 'spectrum'],
    sources: ['hodgkin-huxley-1952', 'hodgkin-katz-1949'],
    load: () => import('./SensePathView'),
  },
  {
    slug: 'sleep-night', title: 'Sleep stages and dream reports', discipline: 'psychology', fidelity: 'conceptual',
    summary: 'An illustrative night as a 3D ribbon: scrub through the stages, place dream-report markers beside the stage track, compare reported experiences with the accounts on the concept pages, and switch between theories of consciousness on one schematic.',
    limitations: [
      'The night is the illustrative hypnogram of “A night of sleep, stage by stage”: cycle length (80–100 min) and count (4–6) are the ranges on the sleep-stages concept page; the stage lengths inside each cycle are illustrative, not measured.',
      'Dream reports shown here are invented examples, labelled as such; they are not data.',
      'Every statement about theories, dreams and hallucinations is quoted from the concept pages. The brain-like shape and its regions are a schematic, not anatomy.',
      'Not a clinical tool: it diagnoses nothing and is not a sleep study.',
      PRIVATE,
    ],
    concepts: ['theories-of-consciousness', 'sleep-stages', 'dreaming-rem-and-lucid-dreams', 'hallucinations-and-altered-states'],
    keywords: ['sleep', 'hypnogram', 'REM', 'dreams', 'lucid', 'consciousness', 'global workspace', 'hallucination'],
    sources: ['nhlbi-how-sleep-works-stages', 'ninds-brain-basics-sleep'],
    load: () => import('./SleepNightView'),
  },
];
