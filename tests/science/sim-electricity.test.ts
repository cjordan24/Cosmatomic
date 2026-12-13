/**
 * Expansion T-C3 — electricity simulations reproduce analytic results.
 */
import { describe, expect, it } from 'vitest';
import { buildTopology, equivalentResistance, parallelR, seriesR, solveLinear, solveNetwork, type Network } from '@/modes/sim/electricity/circuit';
import { MU0, solenoidB, turnsPerMetre, wireB, wireBVector } from '@/modes/sim/electricity/magnetic';
import { chargeDisplacement, currentAt, meanPower, numericMean, powerAt, rms, voltageAt } from '@/modes/sim/electricity/acdc';
import { curve, current, stepEuler, stepRC, tau, vAnalytic, type RCState } from '@/modes/sim/electricity/rc';
import { flowDirection } from '@/modes/sim/electricity/flow';
import { SPECS } from '@/modes/sim/electricity/specs';
import { CONSTANTS } from '@/core/constants/constants';

describe('series / parallel equivalents', () => {
  it('series adds, parallel adds conductances', () => {
    expect(seriesR([100, 220, 330])).toBe(650);
    expect(parallelR([100, 100])).toBeCloseTo(50, 12);
    expect(parallelR([2, 3])).toBeCloseTo(6 / 5, 12); // R1R2/(R1+R2)
  });
  it('nodal solve of a series chain: R_eq = ΣR, same current everywhere, divider voltages', () => {
    const net = buildTopology('series', 12, [100, 200, 300]);
    const s = solveNetwork(net);
    expect(equivalentResistance(net, s)).toBeCloseTo(600, 9);
    for (const id of ['R1', 'R2', 'R3']) expect(s.i[id]).toBeCloseTo(0.02, 12);
    expect(s.v[2]).toBeCloseTo(12 * (500 / 600), 9); // voltage divider
    expect(s.i.B).toBeCloseTo(-0.02, 12); // source current flows − → + inside the battery
  });
  it('nodal solve of a parallel bank: R_eq = (Σ1/R)⁻¹, each branch I = V/R', () => {
    const net = buildTopology('parallel', 9, [100, 200, 300]);
    const s = solveNetwork(net);
    expect(equivalentResistance(net, s)).toBeCloseTo(parallelR([100, 200, 300]), 9);
    expect(s.i.R2).toBeCloseTo(9 / 200, 12);
  });
  it('mixed network: R1 + (R2 ∥ R3)', () => {
    const net = buildTopology('mixed', 10, [50, 100, 100]);
    const s = solveNetwork(net);
    expect(equivalentResistance(net, s)).toBeCloseTo(100, 9);
    expect(s.i.R2).toBeCloseTo(s.i.R3, 12);
    expect(s.i.R1).toBeCloseTo(s.i.R2 + s.i.R3, 12); // KCL at node 2
  });
  it('balanced Wheatstone bridge carries no current in the middle arm (R1/R2 = R3/R4)', () => {
    const s = solveNetwork(buildTopology('bridge', 5, [100, 200, 300, 600, 47]));
    expect(Math.abs(s.i.R5)).toBeLessThan(1e-12);
  });
  it('unbalanced bridge satisfies KCL at every node and power balance', () => {
    const net = buildTopology('bridge', 5, [100, 220, 330, 470, 1000]);
    const s = solveNetwork(net);
    expect(s.i.R1).toBeCloseTo(s.i.R2 + s.i.R5, 12);
    expect(s.i.R3 + s.i.R5).toBeCloseTo(s.i.R4, 12);
    const total = Object.values(s.p).reduce((a, b) => a + b, 0);
    expect(Math.abs(total)).toBeLessThan(1e-12); // Tellegen: Σ absorbed power = 0
  });
  it('linear solver and singular detection', () => {
    expect(solveLinear([[2, 1], [1, 3]], [3, 5])).toEqual([0.8, 1.4].map((x) => expect.closeTo(x, 12)));
    const floating: Network = { nodes: 3, elements: [{ kind: 'V', id: 'B', a: 1, b: 0, volts: 1 }, { kind: 'R', id: 'R1', a: 1, b: 0, ohms: 1 }] };
    expect(() => solveNetwork(floating)).toThrow(/singular/);
  });
});

describe('magnetic fields', () => {
  it('μ₀ = 1/(ε₀c²) ≈ 4π × 10⁻⁷ N/A² to better than 1 part in 10⁹', () => {
    expect(Math.abs(MU0 / (4 * Math.PI * 1e-7) - 1)).toBeLessThan(1e-9);
    expect(MU0 * CONSTANTS.eps0.value * CONSTANTS.c.value ** 2).toBeCloseTo(1, 14);
  });
  it('straight wire B = μ₀I/(2πr): 1 A at 1 m, and 1/r scaling', () => {
    expect(wireB(1, 1)).toBeCloseTo(MU0 / (2 * Math.PI), 20);
    expect(wireB(10, 0.01) / wireB(10, 0.02)).toBeCloseTo(2, 12);
    expect(wireB(-3, 0.5)).toBe(wireB(3, 0.5));
  });
  it('field vector is tangential (φ̂), counter-clockwise for current out of the page, reversed with I', () => {
    const [bx, by] = wireBVector(2, 0.1, 0);
    expect(bx).toBeCloseTo(0, 20);
    expect(by).toBeGreaterThan(0);
    expect(Math.hypot(bx, by)).toBeCloseTo(wireB(2, 0.1), 18);
    const [bx2, by2] = wireBVector(-2, 0.1, 0);
    expect(by2).toBeCloseTo(-by, 18);
    expect(bx2).toBeCloseTo(0, 20);
    const [cx, cy] = wireBVector(1, 0.3, 0.4);
    expect(cx * 0.3 + cy * 0.4).toBeCloseTo(0, 20); // B ⟂ r
  });
  it('ideal solenoid B = μ₀nI', () => {
    const n = turnsPerMetre(500, 0.25);
    expect(n).toBe(2000);
    expect(solenoidB(n, 2)).toBeCloseTo(MU0 * 4000, 15);
  });
});

describe('AC vs DC', () => {
  const ac = { kind: 'ac' as const, V: 10, f: 50, R: 5 };
  const dc = { kind: 'dc' as const, V: 10, f: 50, R: 5 };
  it('DC is constant; AC averages to zero over one period', () => {
    expect(voltageAt(dc, 0.0123)).toBe(10);
    expect(Math.abs(numericMean((t) => voltageAt(ac, t), 0, 1 / 50))).toBeLessThan(1e-9);
  });
  it('rms of a sinusoid is V₀/√2 (numeric root-mean-square)', () => {
    const msq = numericMean((t) => voltageAt(ac, t) ** 2, 0, 1 / 50);
    expect(Math.sqrt(msq)).toBeCloseTo(rms(10), 9);
  });
  it('mean AC power V₀²/(2R) equals the DC power of a V_rms supply', () => {
    expect(numericMean((t) => powerAt(ac, t), 0, 1 / 50)).toBeCloseTo(meanPower(ac), 9);
    expect(meanPower(ac)).toBeCloseTo(meanPower({ ...dc, V: rms(10) }), 12);
    expect(currentAt(ac, 1 / 200)).toBeCloseTo(2, 12); // peak at quarter period
  });
  it('AC charge displacement returns to zero after a whole cycle; DC grows linearly', () => {
    expect(Math.abs(chargeDisplacement(ac, 1 / 50))).toBeLessThan(1e-12);
    expect(chargeDisplacement(dc, 2)).toBeCloseTo(2 * chargeDisplacement(dc, 1), 12);
  });
});

describe('RC capacitor', () => {
  const p = { R: 1000, C: 1e-3, Vs: 9 }; // τ = 1 s
  it('τ = RC and v(τ) = (1 − e⁻¹)V_s when charging', () => {
    expect(tau(p.R, p.C)).toBe(1);
    expect(vAnalytic(p, 'charge', 0, 1) / 9).toBeCloseTo(1 - Math.exp(-1), 12);
    expect(vAnalytic(p, 'discharge', 9, 1) / 9).toBeCloseTo(Math.exp(-1), 12);
    expect(current(p, 'charge', 0)).toBeCloseTo(9 / 1000, 12);
  });
  it('stepped exact update equals the analytic curve; forward Euler converges as dt → 0', () => {
    let s: RCState = { t: 0, vC: 0, mode: 'charge' };
    for (let k = 0; k < 300; k++) s = stepRC(p, s, 0.01);
    expect(s.vC).toBeCloseTo(vAnalytic(p, 'charge', 0, 3), 10);
    const eulerErr = (dt: number) => {
      let e: RCState = { t: 0, vC: 0, mode: 'charge' };
      for (let k = 0; k < Math.round(1 / dt); k++) e = stepEuler(p, e, dt);
      return Math.abs(e.vC - vAnalytic(p, 'charge', 0, 1));
    };
    expect(eulerErr(0.001)).toBeLessThan(eulerErr(0.01) / 5);
    expect(eulerErr(0.001)).toBeLessThan(5e-3);
  });
  it('sampled curve starts at v0 and approaches V_s', () => {
    const c = curve(p, 'charge', 0, 5);
    expect(c[0][1]).toBe(0);
    expect(c[c.length - 1][1]).toBeCloseTo(9 * (1 - Math.exp(-5)), 12);
  });
});

describe('conventional current vs electron flow', () => {
  it('electron drift is always opposite to conventional current', () => {
    expect(flowDirection(0.5, 'conventional')).toBe(1);
    expect(flowDirection(0.5, 'electron')).toBe(-1);
    expect(flowDirection(-0.5, 'conventional')).toBe(-1);
    expect(flowDirection(-0.5, 'electron')).toBe(1);
    expect(flowDirection(0, 'electron')).toBe(0);
  });
});

describe('specs', () => {
  it('four specs with the agreed slugs, honest fidelity, a loader each', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(['ac-dc', 'circuit-builder', 'magnetic-field', 'rc-capacitor']);
    for (const s of SPECS) {
      expect(s.discipline).toBe('physics');
      expect(s.fidelity).toBe('quantitative');
      expect(s.limitations.length).toBeGreaterThan(0);
      expect(typeof s.load).toBe('function');
      expect(s.existingRoute).toBeUndefined();
    }
  });
});
