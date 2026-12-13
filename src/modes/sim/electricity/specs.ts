import type { SimulationSpec } from '@/shared/knowledge/schema';

/**
 * Electricity simulations (Expansion T-C3). Sources: 'johnson-fundamentals-ee' (Johnson, Fundamentals of EE I,
 * LibreTexts, §§3.4, 3.6, 3.8, 3.11, 3.15) and 'ellingson-2018-vol1' (Ellingson, Electromagnetics Vol. 1, §§7.5–7.6),
 * both opened 2026-12-13. μ₀ and e come from src/core/constants (CODATA 2018).
 */
export const SPECS: SimulationSpec[] = [
  {
    slug: 'circuit-builder',
    title: 'DC circuit builder: series, parallel and bridge networks',
    discipline: 'physics',
    summary: 'Pick a resistor network and battery voltage; a nodal solve gives every node voltage, branch current and power. Toggle conventional current vs electron flow.',
    fidelity: 'quantitative',
    limitations: [
      'Ideal components: the battery has no internal resistance, wires have zero resistance, resistors are exactly linear and do not heat up.',
      'Steady DC only — no switching transients, capacitance or inductance.',
      'Moving markers show the direction of flow and a speed proportional to the current; they are not the real electron drift speed, which is not modelled.',
      'Topologies are chosen from a fixed list rather than wired freely.',
    ],
    equations: [
      { expr: 'I = (V_a − V_b) / R', name: "Ohm's law for each resistor", variables: [
        { symbol: 'I', meaning: 'current through the resistor, from a to b', unit: 'A' },
        { symbol: 'V_a, V_b', meaning: 'node voltages at its two ends', unit: 'V' },
        { symbol: 'R', meaning: 'resistance', unit: 'Ω' }] },
      { expr: 'Σ I_leaving = 0 at every node', name: "Kirchhoff's current law (node method)", variables: [
        { symbol: 'I_leaving', meaning: 'each current leaving the node', unit: 'A' }] },
      { expr: 'R_s = R₁ + R₂ + …;  1/R_p = 1/R₁ + 1/R₂ + …', name: 'series and parallel equivalents', variables: [
        { symbol: 'R_s', meaning: 'series equivalent resistance', unit: 'Ω' },
        { symbol: 'R_p', meaning: 'parallel equivalent resistance', unit: 'Ω' }] },
    ],
    concepts: ['current-voltage-resistance', 'kirchhoffs-circuit-rules', 'ohms-law-engineering', 'kirchhoff-circuit-laws', 'series-parallel-resistors'],
    keywords: ['circuit', 'resistor', 'series', 'parallel', 'kirchhoff', 'node', 'nodal analysis', 'wheatstone bridge', 'electron flow', 'conventional current', 'voltage divider'],
    sources: ['johnson-fundamentals-ee'],
    load: () => import('./CircuitBuilderView'),
  },
  {
    slug: 'magnetic-field',
    title: 'Magnetic field of a straight wire and a solenoid',
    discipline: 'physics',
    summary: 'Field circles around a current-carrying wire, B = μ₀I/(2πr), and the uniform field inside a long solenoid, B = μ₀nI. Reverse the current and watch the field reverse.',
    fidelity: 'quantitative',
    limitations: [
      'The wire is infinitely long and thin; real wires of finite length give a weaker field near their ends.',
      'The solenoid formula holds deep inside a long, closely wound coil (length ≫ radius); end fringing and the field outside are not computed.',
      'Vacuum (or air treated as vacuum): no magnetic materials or iron cores.',
      'Static (DC) fields only.',
    ],
    equations: [
      { expr: 'B = μ₀ I / (2π r)', name: 'infinitely long straight wire', validity: 'outside a long straight wire, r measured perpendicular to it', variables: [
        { symbol: 'B', meaning: 'magnetic flux density', unit: 'T' },
        { symbol: 'μ₀', meaning: 'vacuum magnetic permeability = 1/(ε₀c²)', unit: 'N A⁻²' },
        { symbol: 'I', meaning: 'current', unit: 'A' },
        { symbol: 'r', meaning: 'perpendicular distance from the wire', unit: 'm' }] },
      { expr: 'B = μ₀ n I,  n = N / l', name: 'ideal long solenoid', validity: 'deep inside a long coil, l ≫ radius', variables: [
        { symbol: 'n', meaning: 'turns per unit length', unit: 'm⁻¹' },
        { symbol: 'N', meaning: 'number of turns' },
        { symbol: 'l', meaning: 'coil length', unit: 'm' }] },
    ],
    concepts: ['magnetic-field-of-a-current', 'solenoid-magnetic-field'],
    keywords: ['biot-savart', 'ampere', 'right-hand rule', 'solenoid', 'coil', 'electromagnet', 'magnetic flux density', 'tesla'],
    sources: ['ellingson-2018-vol1'],
    load: () => import('./MagneticFieldView'),
  },
  {
    slug: 'ac-dc',
    title: 'AC vs DC through a resistor',
    discipline: 'physics',
    summary: 'Compare a steady DC supply with a sinusoidal AC supply: voltage, current and power over time, rms values, and charges that drift one way versus oscillate.',
    fidelity: 'quantitative',
    limitations: [
      'Purely resistive load: no capacitance or inductance, so voltage and current stay in phase (power factor 1).',
      'Time is slowed down enormously so the mains-frequency oscillation is visible; the clock shows simulated seconds.',
      'Charge markers show direction and relative displacement only, not the physical drift speed.',
      'Ideal sinusoidal source with no harmonics or internal resistance.',
    ],
    equations: [
      { expr: 'v(t) = V₀ sin(2π f t)', name: 'sinusoidal AC voltage', variables: [
        { symbol: 'V₀', meaning: 'peak voltage', unit: 'V' }, { symbol: 'f', meaning: 'frequency', unit: 'Hz' }, { symbol: 't', meaning: 'time', unit: 's' }] },
      { expr: 'V_rms = V₀ / √2', name: 'rms of a sinusoid', variables: [{ symbol: 'V_rms', meaning: 'root-mean-square voltage', unit: 'V' }] },
      { expr: '⟨P⟩ = V_rms² / R (AC),  P = V² / R (DC)', name: 'power in a resistor', variables: [
        { symbol: 'P', meaning: 'power', unit: 'W' }, { symbol: 'R', meaning: 'resistance', unit: 'Ω' }] },
    ],
    concepts: ['alternating-and-direct-current', 'electrical-power-dissipation'],
    keywords: ['alternating current', 'direct current', 'rms', 'root mean square', 'mains', 'sine wave', 'frequency', 'hertz'],
    sources: ['johnson-fundamentals-ee'],
    load: () => import('./AcDcView'),
  },
  {
    slug: 'rc-capacitor',
    title: 'Charging and discharging a capacitor (RC circuit)',
    discipline: 'physics',
    summary: 'A battery charges a capacitor through a resistor, then the capacitor discharges. Voltage and current follow exponentials with time constant τ = RC.',
    fidelity: 'quantitative',
    limitations: [
      'Ideal capacitor (no leakage), ideal resistor and ideal battery; switching is instantaneous.',
      'Wire resistance and inductance are ignored.',
      'The plotted curve is the exact solution of RC dv/dt + v = V_in for a constant source.',
    ],
    equations: [
      { expr: 'RC dv/dt + v = V_in', name: 'series RC circuit', variables: [
        { symbol: 'v', meaning: 'capacitor voltage', unit: 'V' }, { symbol: 'V_in', meaning: 'source voltage (0 while discharging)', unit: 'V' },
        { symbol: 'R', meaning: 'resistance', unit: 'Ω' }, { symbol: 'C', meaning: 'capacitance', unit: 'F' }] },
      { expr: 'v(t) = V_in + (v(0) − V_in) e^(−t/τ),  τ = RC', name: 'solution for a constant source', variables: [
        { symbol: 'τ', meaning: 'time constant', unit: 's' }] },
    ],
    concepts: ['rc-circuit-time-constant', 'rc-time-constant', 'exponential-growth-decay'],
    keywords: ['capacitor', 'rc circuit', 'time constant', 'tau', 'charging', 'discharging', 'exponential'],
    sources: ['johnson-fundamentals-ee'],
    load: () => import('./RcCapacitorView'),
  },
];
