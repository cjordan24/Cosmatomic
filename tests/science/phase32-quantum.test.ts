/**
 * Phase 32, Stage 7: quantum-bench (dimensions/quantum). Exact checks of the pure model and a structure check of the spec.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { KNOWLEDGE_SOURCES, getConcept } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import { CONSTANTS } from '@/core/constants/constants';
import { SPECS } from '@/modes/sim/quantum/specs';
import { electronWavelength, intensity } from '@/modes/sim/dimensions/doubleSlitModel';
import {
  DEFAULTS, ENTRIES, ENTRY_CONCEPT, ENTRY_KEYS, HBAR, LHV_BOUND, TSIRELSON, boxEnergyEV, boxPsi, chsh, clampParam, clickSource, correlation,
  coherenceToMarked, densityMatrix, fringeSpacingUm, hitSource, histogram, pairSource, photoelectric, portAmplitudes, portProbabilities,
  purityOf, screenCurve, sigmaK, sigmaP, slitGeometry, sumAbs2, transmission, transmissionApprox, visibility,
} from '@/modes/sim/quantum/quantumModel';

const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
const DIR = 'src/modes/sim/quantum';
const ALL_SOURCE = readdirSync(DIR).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(`${DIR}/${f}`, 'utf8')).join('\n');
const VIEW = readFileSync(`${DIR}/QuantumBenchView.tsx`, 'utf8') + readFileSync(`${DIR}/quantumModel.ts`, 'utf8');

describe('quantum-bench: two slits (reuses doubleSlitModel)', () => {
  it('uses the 50 kV electron wavelength and λL/d for the fringe spacing', () => {
    const g = slitGeometry(250);
    expect(g.lambda).toBeCloseTo(electronWavelength(50e3), 20);
    expect(g.lambda).toBeGreaterThan(5.3e-12); expect(g.lambda).toBeLessThan(5.5e-12);
    expect(fringeSpacingUm(250)).toBeCloseTo((g.lambda * 1) / 250e-9 * 1e6, 9);
    expect(fringeSpacingUm(500)).toBeCloseTo(fringeSpacingUm(250) / 2, 9);
  });
  it('the predicted curve peaks at 1 at the centre and is symmetric', () => {
    const c = screenCurve(250, 0, 241);
    expect(c[120].u).toBeCloseTo(0, 12); expect(c[120].p).toBeCloseTo(1, 9);
    for (let i = 0; i < 120; i++) expect(c[i].p).toBeCloseTo(c[240 - i].p, 9);
  });
  it('the first dark fringe is at half the spacing with no marking, and is filled in with full marking', () => {
    const g = slitGeometry(250), y = (fringeSpacingUm(250) * 1e-6) / 2;
    expect(intensity(y, g, 0) / intensity(0, g, 0)).toBeLessThan(1e-3);
    expect(intensity(y, g, 1) / intensity(0, g, 1)).toBeGreaterThan(0.9);
  });
  it('hits are deterministic for a seed and follow the distribution', () => {
    const a = hitSource(250, 0, 42), b = hitSource(250, 0, 42);
    const ha = Array.from({ length: 200 }, a), hb = Array.from({ length: 200 }, b);
    expect(ha).toEqual(hb);
    for (const h of ha) { expect(Math.abs(h.u)).toBeLessThanOrEqual(1.001); expect(h.v).toBeGreaterThanOrEqual(0); expect(h.v).toBeLessThan(1); }
    const src = hitSource(250, 0, 7);
    const hist = histogram(Array.from({ length: 20000 }, () => src().u), 60);
    expect(hist.reduce((s, x) => s + x, 0)).toBe(20000);
    expect(hist[29] + hist[30]).toBeGreaterThan(hist[0] + hist[59]); // centre beats edge
  });
  it('visibility = 1 − f and coherence k maps to f = 1 − k', () => {
    expect(visibility(0)).toBe(1); expect(visibility(0.25)).toBe(0.75); expect(visibility(1)).toBe(0);
    expect(coherenceToMarked(1)).toBe(0); expect(coherenceToMarked(0.4)).toBeCloseTo(0.6, 12); expect(coherenceToMarked(0)).toBe(1);
  });
});

describe('quantum-bench: two-path interferometer', () => {
  it('P_A = cos²(φ/2), P_B = sin²(φ/2), and they match |a₁ + a₂|²', () => {
    for (const ph of [0, 30, 90, 135, 180, 270, 360]) {
      const P = portProbabilities(ph), amps = portAmplitudes(ph), r = (ph * Math.PI) / 180;
      expect(P.A).toBeCloseTo(Math.cos(r / 2) ** 2, 12);
      expect(P.A + P.B).toBeCloseTo(1, 12);
      expect(sumAbs2(amps.A)).toBeCloseTo(P.A, 12);
      expect(sumAbs2(amps.B)).toBeCloseTo(P.B, 12);
    }
    expect(portProbabilities(0).A).toBeCloseTo(1, 12);
    expect(portProbabilities(180).A).toBeCloseTo(0, 12);
    expect(portProbabilities(90).A).toBeCloseTo(0.5, 12);
  });
  it('seeded clicks are reproducible and near the model share', () => {
    const a = clickSource(90, 3), b = clickSource(90, 3);
    const xa = Array.from({ length: 4000 }, a), xb = Array.from({ length: 4000 }, b);
    expect(xa).toEqual(xb);
    expect(xa.filter((x) => x === 0).length / 4000).toBeGreaterThan(0.46);
    expect(xa.filter((x) => x === 0).length / 4000).toBeLessThan(0.54);
    expect(Array.from({ length: 100 }, clickSource(0, 1)).every((x) => x === 0)).toBe(true);
  });
});

describe('quantum-bench: density matrix', () => {
  it('diagonal fixed, off-diagonal k/2, purity from 1 to ½', () => {
    expect(densityMatrix(1)).toEqual([[0.5, 0.5], [0.5, 0.5]]);
    expect(densityMatrix(0)).toEqual([[0.5, 0], [0, 0.5]]);
    expect(densityMatrix(0.4)[0][1]).toBeCloseTo(0.2, 12);
    expect(purityOf(densityMatrix(1))).toBeCloseTo(1, 12);
    expect(purityOf(densityMatrix(0))).toBeCloseTo(0.5, 12);
    expect(densityMatrix(2)[0][1]).toBe(0.5);
  });
});

describe('quantum-bench: Bell / CHSH', () => {
  it('E(a, b) = −cos(a − b): −1 for equal axes, 0 at 90°, +1 at 180°', () => {
    expect(correlation(30, 30)).toBeCloseTo(-1, 12);
    expect(correlation(0, 90)).toBeCloseTo(0, 12);
    expect(correlation(0, 180)).toBeCloseTo(1, 12);
    expect(correlation(10, 70)).toBeCloseTo(correlation(70, 10), 12);
  });
  it('standard angles give |S| = 2√2; equal angles stay within the bound 2', () => {
    const s = chsh({ a: 0, a2: 90, b: 45, b2: 135 });
    expect(Math.abs(s.S)).toBeCloseTo(TSIRELSON, 12);
    expect(TSIRELSON).toBeCloseTo(2 * Math.SQRT2, 15);
    expect(Math.abs(chsh({ a: 0, a2: 0, b: 0, b2: 0 }).S)).toBeLessThanOrEqual(LHV_BOUND + 1e-12);
    expect(Math.abs(chsh(DEFAULTS).S)).toBeCloseTo(TSIRELSON, 12);
  });
  it('no setting on a 15° grid exceeds 2√2', () => {
    let max = 0;
    for (let a = 0; a <= 180; a += 15) for (let a2 = 0; a2 <= 180; a2 += 15) for (let b = 0; b <= 180; b += 15) for (let b2 = 0; b2 <= 180; b2 += 15)
      max = Math.max(max, Math.abs(chsh({ a, a2, b, b2 }).S));
    expect(max).toBeLessThanOrEqual(TSIRELSON + 1e-12);
    expect(max).toBeGreaterThan(2.8);
  });
  it('sampled pairs are seeded and estimate E', () => {
    const a = pairSource(0, 45, 9), b = pairSource(0, 45, 9);
    const xa = Array.from({ length: 20000 }, a);
    expect(xa.slice(0, 500)).toEqual(Array.from({ length: 500 }, b));
    const same = xa.filter(Boolean).length, est = (2 * same - 20000) / 20000;
    expect(est).toBeCloseTo(correlation(0, 45), 1);
  });
});

describe('quantum-bench: wave packet, box, barrier, photoelectric', () => {
  it('Gaussian packet: σx·σp = ħ/2 for any width; σk = 1/(2σx)', () => {
    for (const sx of [0.1, 0.5, 1.5]) { expect((sx * 1e-9 * sigmaP(sx * 1e-9)) / HBAR).toBeCloseTo(0.5, 12); expect(sigmaK(sx) * sx).toBeCloseTo(0.5, 12); }
    expect(HBAR).toBeCloseTo(CONSTANTS.h.value / (2 * Math.PI), 45);
  });
  it('box: E₁ for a 1 nm well is 0.376 eV; E ∝ n² and ∝ 1/L²; ψ has n − 1 nodes and is normalised', () => {
    expect(boxEnergyEV(1, 1)).toBeCloseTo(0.376, 3);
    expect(boxEnergyEV(3, 1) / boxEnergyEV(1, 1)).toBeCloseTo(9, 9);
    expect(boxEnergyEV(1, 0.5) / boxEnergyEV(1, 1)).toBeCloseTo(4, 9);
    for (const n of [1, 2, 3, 4]) {
      let norm = 0, signChanges = 0, prev = 0; const N = 4000;
      for (let i = 1; i < N; i++) { const v = boxPsi(n, i / N, 1); norm += v * v / N; if (prev && Math.sign(v) !== Math.sign(prev)) signChanges++; prev = v; }
      expect(norm).toBeCloseTo(1, 3); expect(signChanges).toBe(n - 1);
    }
    expect(boxPsi(2, -0.1, 1)).toBe(0); expect(boxPsi(2, 1.1, 1)).toBe(0);
  });
  it('barrier: known value, limits, approximation for thick barriers, continuity across E = V₀', () => {
    const t = transmission(5, 10, 0.3);
    expect(t.regime).toBe('below');
    expect(t.T).toBeGreaterThan(0.0035); expect(t.T).toBeLessThan(0.0047);
    expect(t.T + t.R).toBeCloseTo(1, 12);
    expect(transmission(5, 10, 0.6).T).toBeLessThan(t.T / 100);
    expect(transmission(5, 10, 1).T / transmissionApprox(5, 10, 1)!).toBeCloseTo(1, 3);
    expect(transmissionApprox(15, 10, 1)).toBeNull();
    const eq = transmission(10, 10, 0.3).T;
    expect(transmission(10, 10, 0.3).regime).toBe('equal');
    expect(Math.abs(transmission(9.9999, 10, 0.3).T - eq)).toBeLessThan(1e-3);
    expect(Math.abs(transmission(10.0001, 10, 0.3).T - eq)).toBeLessThan(1e-3);
    const above = transmission(15, 10, 0.3);
    expect(above.regime).toBe('above'); expect(above.T).toBeGreaterThan(0.5); expect(above.T).toBeLessThanOrEqual(1);
    // resonance: width = one wavelength inside the barrier region gives T = 1
    const k2 = Math.sqrt(2 * CONSTANTS.me.value * 5 * CONSTANTS.e.value) / HBAR;
    expect(transmission(15, 10, (Math.PI / k2) * 1e9).T).toBeCloseTo(1, 9);
    expect(transmission(5, 10, 5000).T).toBeGreaterThanOrEqual(0);
  });
  it('photoelectric: K_max = hf − φ, threshold f₀ = φ/h, nothing below threshold', () => {
    const r = photoelectric(400, 2.5);
    expect(r.photonEV).toBeCloseTo(3.0996, 3);
    expect(r.Kmax).toBeCloseTo(r.photonEV - 2.5, 12);
    expect(r.f0).toBeCloseTo((2.5 * CONSTANTS.e.value) / CONSTANTS.h.value, 0);
    expect(r.lambda0Nm).toBeCloseTo(495.9, 0);
    const red = photoelectric(700, 2.5);
    expect(red.emitted).toBe(false); expect(red.Kmax).toBe(0); expect(red.vMax).toBe(0);
  });
  it('parameters clamp to range and step', () => {
    expect(clampParam('d', 5000)).toBe(800); expect(clampParam('n', 2.4)).toBe(2); expect(clampParam('sx', 0.123)).toBe(0.1);
    for (const k of Object.keys(DEFAULTS) as (keyof typeof DEFAULTS)[]) expect(clampParam(k, DEFAULTS[k])).toBe(DEFAULTS[k]);
  });
});

describe('quantum-bench: structure', () => {
  const spec = SPECS.find((s) => s.slug === 'quantum-bench')!;
  it('one spec with a loader, real concepts and existing sources cited by those concepts', () => {
    expect(SPECS).toHaveLength(1);
    expect(spec.load).toBeTypeOf('function');
    expect(spec.limitations.length).toBeGreaterThan(3);
    const cited = new Set<string>();
    for (const c of spec.concepts) { const concept = getConcept(c); expect(concept, c).toBeDefined(); concept!.sources.forEach((s) => cited.add(s)); }
    for (const s of spec.sources) { expect(SOURCE_IDS.has(s), s).toBe(true); expect(cited.has(s), `${s} cited by a concept`).toBe(true); }
  });
  it('every entry maps to a concept of the spec and has address keys', () => {
    expect(ENTRIES).toEqual(['slit', 'phase', 'whichpath', 'decohere', 'bell', 'uncertainty', 'box', 'tunnel', 'photo']);
    for (const e of ENTRIES) { expect(spec.concepts).toContain(ENTRY_CONCEPT[e]); expect(ENTRY_KEYS[e].length).toBeGreaterThan(0); }
  });
  it('the view reads every do value and never uses storage or the network', () => {
    for (const e of ['slit', 'phase', 'whichpath', 'decohere', 'bell', 'uncertainty', 'box', 'tunnel', 'photo']) expect(VIEW).toContain(`'${e}'`);
    expect(VIEW).toContain("q.str('do', 'slit', ENTRIES)");
    for (const bad of ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket']) expect(ALL_SOURCE).not.toContain(bad);
    expect(ALL_SOURCE).toContain('data-testid="quantum-bench-scene"');
    expect(ALL_SOURCE).toContain("lazy(() => import('./QuantumBench3D'))");
    expect(ALL_SOURCE).toContain('autoplay: false');
  });
  it('does not edit the reused dimension models', () => {
    expect(ALL_SOURCE).toContain("from '@/modes/sim/dimensions/doubleSlitModel'");
    expect(ALL_SOURCE).toContain("from '@/modes/sim/dimensions/qubitModel'");
  });
});
