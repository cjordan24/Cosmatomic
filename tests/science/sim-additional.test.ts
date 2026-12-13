/**
 * T-C5 additional simulations: each model reproduces an analytic result.
 */
import { describe, expect, it } from 'vitest';
import { integrate, logisticDeriv, logisticExact, logisticInflectionTime, lvDeriv, lvEquilibrium, lvInvariant, lvSmallOscillationPeriod } from '@/modes/sim/evolution/populationModel';
import { hardyWeinberg, hwChiSquare, meanFitness, runSelection, selectOnce } from '@/modes/sim/evolution/selectionModel';
import { decayConstant, expectedRemaining, remainingStdDev, runDecay } from '@/modes/sim/physics/decayModel';
import { R_GAS, applyChange, meanKineticEnergy, pressure, temperature, vRms, volume, workByGas, K_B } from '@/modes/sim/physics/idealGasModel';
import { arrhenius, equilibrium, equilibriumConstant, firstOrder, reactionQuotient, scaleVolume, stepKinetics, type Conc } from '@/modes/sim/chemistry/kineticsModel';
import { bernoulliP2, buoyantForce, continuityV2, floatState, G_STANDARD, torricelli, venturiV1 } from '@/modes/sim/physics/bernoulliModel';
import { BOUNDARIES, plateDisplacementKm } from '@/modes/sim/earth/plateModel';
import { SPECS } from '@/modes/sim/additional/specs';

describe('population dynamics', () => {
  const p = { r: 0.5, K: 1000 };
  it('RK4 logistic matches the closed form', () => {
    const run = integrate(logisticDeriv(p), [10], 0, 30, 0.05);
    for (const s of run.filter((_, i) => i % 50 === 0)) expect(s.y[0]).toBeCloseTo(logisticExact(10, p, s.t), 5);
  });
  it('logistic equilibrium is K (from below and above)', () => {
    expect(integrate(logisticDeriv(p), [10], 0, 80, 0.05).at(-1)!.y[0]).toBeCloseTo(1000, 6);
    expect(integrate(logisticDeriv(p), [1500], 0, 80, 0.05).at(-1)!.y[0]).toBeCloseTo(1000, 6);
  });
  it('the population is K/2 at the inflection time', () => {
    expect(logisticExact(10, p, logisticInflectionTime(10, p))).toBeCloseTo(500, 9);
  });
  const lv = { alpha: 1.0, beta: 0.1, gamma: 1.5, delta: 0.075 };
  it('Lotka–Volterra equilibrium (γ/δ, α/β) is stationary', () => {
    const [x, y] = lvEquilibrium(lv);
    expect([x, y]).toEqual([20, 10]);
    const end = integrate(lvDeriv(lv), [x, y], 0, 20, 0.01).at(-1)!.y;
    expect(end[0]).toBeCloseTo(20, 9); expect(end[1]).toBeCloseTo(10, 9);
  });
  it('Lotka–Volterra conserves V along an orbit (RK4, dt = 0.01)', () => {
    const run = integrate(lvDeriv(lv), [10, 5], 0, 40, 0.01);
    const V0 = lvInvariant(lv, 10, 5);
    for (const s of run) expect(Math.abs(lvInvariant(lv, s.y[0], s.y[1]) - V0) / Math.abs(V0)).toBeLessThan(1e-6);
  });
  it('small oscillations have period 2π/√(αγ)', () => {
    const T = lvSmallOscillationPeriod(lv);
    const run = integrate(lvDeriv(lv), [20 * 1.01, 10], 0, T, 0.001).at(-1)!.y;
    expect(run[0]).toBeCloseTo(20.2, 2); expect(run[1]).toBeCloseTo(10, 2);
  });
});

describe('natural selection', () => {
  it('Hardy–Weinberg genotype frequencies sum to 1 (p = 0.3 → 0.09 : 0.42 : 0.49)', () => {
    const g = hardyWeinberg(0.3);
    expect(g.AA).toBeCloseTo(0.09, 12); expect(g.Aa).toBeCloseTo(0.42, 12); expect(g.aa).toBeCloseTo(0.49, 12);
  });
  it('equal fitness leaves p unchanged (HW equilibrium)', () => {
    expect(selectOnce(0.37, { wAA: 1, wAa: 1, waa: 1 })).toBeCloseTo(0.37, 14);
  });
  it('lethal recessive: q_t = q₀/(1 + t·q₀)', () => {
    const q0 = 0.5, run = runSelection(1 - q0, { wAA: 1, wAa: 1, waa: 0 }, 20);
    for (const { generation: t, p } of run) expect(1 - p).toBeCloseTo(q0 / (1 + t * q0), 12);
  });
  it('heterozygote advantage converges to p* = t/(s+t)', () => {
    const s = 0.2, t = 0.1; // wAA = 1 − s, waa = 1 − t
    const end = runSelection(0.1, { wAA: 1 - s, wAa: 1, waa: 1 - t }, 500).at(-1)!.p;
    expect(end).toBeCloseTo(t / (s + t), 6);
  });
  it('mean fitness never falls under selection (Fisher, constant fitness)', () => {
    const w = { wAA: 1, wAa: 0.9, waa: 0.7 };
    const run = runSelection(0.05, w, 100);
    for (let i = 1; i < run.length; i++) expect(meanFitness(run[i].p, w)).toBeGreaterThanOrEqual(meanFitness(run[i - 1].p, w) - 1e-12);
  });
  it('neutral drift keeps the expected allele frequency (seeded, 400 replicates)', () => {
    const finals = Array.from({ length: 400 }, (_, k) => runSelection(0.3, { wAA: 1, wAa: 1, waa: 1 }, 20, 50, k + 1).at(-1)!.p);
    const mean = finals.reduce((a, b) => a + b, 0) / finals.length;
    // Var(p_t) ≤ p(1−p) = 0.21 → SE of mean ≤ √(0.21/400) ≈ 0.023; allow 4 SE
    expect(Math.abs(mean - 0.3)).toBeLessThan(0.092);
  });
  it('chi-square is 0 for counts exactly in HW proportion', () => {
    expect(hwChiSquare(9, 42, 49).chi2).toBeCloseTo(0, 12);
  });
});

describe('radioactive decay (stochastic)', () => {
  it('λ = ln2/T½ halves the expectation each half-life', () => {
    const l = decayConstant(5);
    expect(expectedRemaining(1000, l, 5)).toBeCloseTo(500, 9);
    expect(expectedRemaining(1000, l, 15)).toBeCloseTo(125, 9);
  });
  it('mean of seeded runs matches N₀e^(−λt) within 4 standard errors', () => {
    const N0 = 1000, T = 10, l = decayConstant(T), dt = 0.5, steps = 60, runs = 100;
    const sums = new Array(steps + 1).fill(0);
    for (let r = 0; r < runs; r++) runDecay(N0, l, dt, steps, 1000 + r).forEach((n, i) => (sums[i] += n));
    for (let i = 0; i <= steps; i += 5) {
      const t = i * dt, mean = sums[i] / runs, se = remainingStdDev(N0, l, t) / Math.sqrt(runs);
      expect(Math.abs(mean - expectedRemaining(N0, l, t))).toBeLessThanOrEqual(4 * se + 1e-9);
    }
  });
  it('same seed gives the same run; counts never increase', () => {
    const a = runDecay(500, 0.1, 1, 30, 7), b = runDecay(500, 0.1, 1, 30, 7);
    expect(a).toEqual(b);
    for (let i = 1; i < a.length; i++) expect(a[i]).toBeLessThanOrEqual(a[i - 1]);
  });
});

describe('ideal gas', () => {
  it('R = N_A·k_B = 8.314462618… J mol⁻¹ K⁻¹', () => { expect(R_GAS).toBeCloseTo(8.314462618, 8); });
  it('PV = nRT round-trips', () => {
    const P = pressure(2, 300, 0.05);
    expect(volume(2, 300, P)).toBeCloseTo(0.05, 12); expect(temperature(2, P, 0.05)).toBeCloseTo(300, 9);
  });
  it('Boyle: halving V at constant T doubles P', () => {
    const s = { n: 1, T: 300, V: 0.02, P: pressure(1, 300, 0.02) };
    expect(applyChange(s, 'V', 0.01, 'temperature').P).toBeCloseTo(2 * s.P, 9);
  });
  it('Charles: doubling T at constant P doubles V; Gay-Lussac: doubling T at constant V doubles P', () => {
    const s = { n: 1, T: 300, V: 0.02, P: pressure(1, 300, 0.02) };
    expect(applyChange(s, 'T', 600, 'pressure').V).toBeCloseTo(0.04, 12);
    expect(applyChange(s, 'T', 600, 'volume').P).toBeCloseTo(2 * s.P, 9);
  });
  it('isothermal work nRT ln 2 for a doubling; isochoric work 0', () => {
    const a = { n: 1, T: 300, V: 0.01, P: pressure(1, 300, 0.01) }, b = applyChange(a, 'V', 0.02, 'temperature');
    expect(workByGas('temperature', a, b)).toBeCloseTo(R_GAS * 300 * Math.LN2, 9);
    expect(workByGas('volume', a, applyChange(a, 'T', 400, 'volume'))).toBe(0);
  });
  it('kinetic theory: ½ m v_rms² = (3/2) k_B T', () => {
    const M = 0.028, m = M / (R_GAS / K_B), v = vRms(300, M);
    expect(0.5 * m * v * v).toBeCloseTo(meanKineticEnergy(300), 30);
    expect((0.5 * m * v * v) / meanKineticEnergy(300)).toBeCloseTo(1, 12);
  });
});

describe('reaction kinetics and equilibrium', () => {
  const k = { kf: 2, kr: 0.5 }; const K = equilibriumConstant(k);
  const run = (c: Conc, t: number, dt = 0.001) => { for (let i = 0; i < t / dt; i++) c = stepKinetics(c, k, dt); return c; };
  it('integrating the rate laws reaches Q = K_c = k_f/k_r', () => {
    const end = run({ A: 1, B: 1, C: 0 }, 30);
    expect(reactionQuotient(end)).toBeCloseTo(K, 6);
    const eq = equilibrium({ A: 1, B: 1, C: 0 }, K);
    expect(end.C).toBeCloseTo(eq.C, 6);
  });
  it('mass balance: [A] + [C] and [B] + [C] are conserved', () => {
    const end = run({ A: 1, B: 0.6, C: 0.1 }, 5);
    expect(end.A + end.C).toBeCloseTo(1.1, 9); expect(end.B + end.C).toBeCloseTo(0.7, 9);
  });
  it('Le Chatelier: adding A shifts toward C, and Q returns to K_c', () => {
    const eq1 = equilibrium({ A: 1, B: 1, C: 0 }, K);
    const eq2 = run({ ...eq1, A: eq1.A + 0.5 }, 30);
    expect(eq2.C).toBeGreaterThan(eq1.C); expect(eq2.B).toBeLessThan(eq1.B);
    expect(reactionQuotient(eq2)).toBeCloseTo(K, 6);
  });
  it('Le Chatelier: halving the volume shifts A + B ⇌ C toward the side with fewer particles', () => {
    const eq1 = equilibrium({ A: 1, B: 1, C: 0 }, K);
    const squeezed = scaleVolume(eq1, 0.5);
    expect(reactionQuotient(squeezed)).toBeCloseTo(K / 2, 9); // Q < K → forward
    const eq2 = equilibrium(squeezed, K);
    expect(eq2.C / (eq2.A + eq2.C)).toBeGreaterThan(eq1.C / (eq1.A + eq1.C));
  });
  it('Arrhenius: raising T raises k; ln(k₂/k₁) = (Eₐ/R)(1/T₁ − 1/T₂)', () => {
    const Ea = 50_000, k1 = arrhenius(1e10, Ea, 300), k2 = arrhenius(1e10, Ea, 310);
    expect(Math.log(k2 / k1)).toBeCloseTo((Ea / R_GAS) * (1 / 300 - 1 / 310), 12);
  });
  it('first-order decay halves at t = ln2/k', () => { expect(firstOrder(2, 0.3, Math.LN2 / 0.3)).toBeCloseTo(1, 12); });
});

describe('Bernoulli and buoyancy', () => {
  it('continuity: halving the area doubles the speed', () => { expect(continuityV2(0.02, 3, 0.01)).toBeCloseTo(6, 12); });
  it('Bernoulli: faster flow at the same height has lower pressure by ½ρ(v₂² − v₁²)', () => {
    expect(bernoulliP2(200_000, 3, 0, 6, 0, 1000)).toBeCloseTo(200_000 - 0.5 * 1000 * 27, 9);
  });
  it('Venturi inverts Bernoulli + continuity', () => {
    const A1 = 0.02, A2 = 0.01, v1 = 3, rho = 1000;
    const dp = 200_000 - bernoulliP2(200_000, v1, 0, continuityV2(A1, v1, A2), 0, rho);
    expect(venturiV1(dp, A1, A2, rho)).toBeCloseTo(v1, 10);
  });
  it('Torricelli equals free-fall speed from the same height', () => { expect(torricelli(5)).toBeCloseTo(Math.sqrt(2 * G_STANDARD * 5), 12); });
  it('Archimedes: F_b = ρ V g; floating fraction = ρ_obj/ρ_fluid with weight = buoyancy', () => {
    expect(buoyantForce(1000, 0.001)).toBeCloseTo(9.80665, 12);
    const f = floatState(600, 1000, 0.002);
    expect(f.floats).toBe(true); expect(f.submergedFraction).toBeCloseTo(0.6, 12); expect(f.buoyancy).toBeCloseTo(f.weight, 12);
    const s = floatState(2000, 1000, 0.002);
    expect(s.floats).toBe(false); expect(s.netUp).toBeCloseTo(-1000 * 0.002 * G_STANDARD, 12);
  });
});

describe('plate tectonics (conceptual)', () => {
  it('every boundary type has ≥ 3 ordered stages with unique ids', () => {
    for (const b of BOUNDARIES) { expect(b.stages.length).toBeGreaterThanOrEqual(3); expect(new Set(b.stages.map((s) => s.id)).size).toBe(b.stages.length); }
  });
  it('kinematics: 1 cm/yr for 1 Myr is 10 km', () => { expect(plateDisplacementKm(1, 1)).toBeCloseTo(10, 12); });
});

describe('specs', () => {
  const slugs = ['population-dynamics', 'natural-selection', 'radioactive-decay', 'ideal-gas', 'reaction-kinetics', 'plate-tectonics', 'bernoulli'];
  it('registers exactly the seven T-C5 slugs, each with a loader and limitations', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual([...slugs].sort());
    for (const s of SPECS) { expect(typeof s.load).toBe('function'); expect(s.limitations.length).toBeGreaterThan(0); }
  });
  it('plate tectonics is conceptual; the rest are quantitative', () => {
    for (const s of SPECS) expect(s.fidelity).toBe(s.slug === 'plate-tectonics' ? 'conceptual' : 'quantitative');
  });
});

describe('Arrhenius reference form', () => {
  it('k(T_ref) = k_ref and the reference form equals A·e^(−Eₐ/RT)', async () => {
    const { arrheniusFromRef } = await import('@/modes/sim/chemistry/kineticsModel');
    expect(arrheniusFromRef(2, 40_000, 298.15, 298.15)).toBe(2);
    const A = 5e8, Ea = 60_000, kRef = arrhenius(A, Ea, 298.15);
    expect(arrheniusFromRef(kRef, Ea, 350, 298.15) / arrhenius(A, Ea, 350)).toBeCloseTo(1, 12);
  });
  it('van ’t Hoff: with Eₐ,f > Eₐ,r (endothermic) K_c rises with T', async () => {
    const { arrheniusFromRef } = await import('@/modes/sim/chemistry/kineticsModel');
    const K = (T: number) => arrheniusFromRef(1, 60_000, T, 298.15) / arrheniusFromRef(1, 40_000, T, 298.15);
    expect(K(350)).toBeGreaterThan(K(300));
    expect(Math.log(K(350) / K(300))).toBeCloseTo(-(20_000 / R_GAS) * (1 / 350 - 1 / 300), 10);
  });
});

describe('views render (server-side, initial state)', async () => {
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  for (const s of SPECS) {
    it(`${s.slug}: renders an accessible figure with no NaN`, async () => {
      const C = (await s.load!()).default;
      const html = renderToString(createElement(C));
      expect(html).toContain('role="img"');
      expect(html).toMatch(/aria-label="[^"]{20,}"/);
      expect(html).not.toContain('NaN');
    });
  }
});
