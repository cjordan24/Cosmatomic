/** Phase 32, Stage 7 (cosmos): hidden-evidence, expansion-grid and entropy-box. Models and spec structure. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getConcept, KNOWLEDGE_SOURCES } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import { CONSTANTS } from '@/core/constants/constants';
import { loadSparc } from '@/modes/cosmic/galaxies/galaxies';
import {
  aAccel, aAtTime, age0, ageAt, decel, edsA, edsAge, flatLcdmA, flatLcdmAge, history, hubbleAt, hubbleRows, hubbleTimeGyr, lattice, slopeThroughOrigin,
} from '@/modes/sim/cosmos/cosmoModel';
import { GALAXIES, KPC_PER_MYR_PER_KMS, chi2, discrepancy, fitHalo, interpCurve, makeStars, omega, periodMyr, speedsAt, UPSILON_DEFAULT } from '@/modes/sim/cosmos/rotationModel';
import { PMT_COUNT, THETA_C, angleBetween, dirFrom, exitPoint, fitDirection, inRing, makeEvent, makePmts, pmtIndexAt, recordedHits, tally, toAzEl } from '@/modes/sim/cosmos/detectorModel';
import { AXIS, BANDS, GAMMA_EDGE, axisPos, coverage, detected, evOfLambda, hzOfLambda, lambdaOfEv } from '@/modes/sim/cosmos/bandsModel';
import { backConfig, configAt, entropy, equilibriumLopsided, lopsided, meanTrace, onwardConfig, returnFraction, reverseRuns, runUrn, stepFraction, trials } from '@/modes/sim/cosmos/urnModel';
import { expectedLeft } from '@/modes/sim/time/entropyModel';
import { SPECS } from '@/modes/sim/cosmos/specs';

const rel = (a: number, b: number) => Math.abs(a - b) / Math.abs(b);

describe('cosmos: Friedmann expansion model', () => {
  it('Hubble time uses the IAU parsec and the Julian year', () => {
    // 1/H0 for H0 = 100 km/s/Mpc is 9.7779 Gyr
    expect(hubbleTimeGyr(100)).toBeCloseTo(9.7779, 3);
  });
  it('matter only: the age integral equals 2/(3H0) and a(t) = (t/t0)^(2/3)', () => {
    for (const H0 of [50, 67.7, 73]) {
      const m = { H0, Om: 1, OL: 0 };
      expect(rel(age0(m), edsAge(H0))).toBeLessThan(1e-9);
      expect(rel(ageAt(0.25, m), edsAge(H0) * Math.pow(0.25, 1.5))).toBeLessThan(1e-9);
      const H = history(m);
      expect(aAtTime(edsAge(H0), H)).toBeCloseTo(1, 4);
      expect(aAtTime(edsAge(H0) / 8, H)).toBeCloseTo(edsA(edsAge(H0) / 8, H0), 4);
    }
  });
  it('flat ΛCDM: the integral matches t0 = 2/(3H0√ΩΛ)·asinh(√(ΩΛ/Ωm)) and the closed-form a(t)', () => {
    for (const [H0, Om] of [[67.7, 0.31], [67.15, 0.3175], [70, 0.2], [60, 0.6]]) {
      const m = { H0, Om, OL: 1 - Om };
      expect(rel(age0(m), flatLcdmAge(H0, Om))).toBeLessThan(1e-7);
      expect(flatLcdmA(flatLcdmAge(H0, Om), H0, Om)).toBeCloseTo(1, 9);
      const H = history(m);
      for (const t of [1, 5, 10]) expect(aAtTime(t, H)).toBeCloseTo(flatLcdmA(t, H0, Om), 4);
    }
    // typical inputs: about 13.9 Gyr
    expect(age0({ H0: 67.7, Om: 0.31, OL: 0.69 })).toBeCloseTo(13.79, 1);
  });
  it('a model with Λ is older than matter only for the same H0; acceleration starts at a = (Ωm/2ΩΛ)^(1/3)', () => {
    const m = { H0: 70, Om: 0.3, OL: 0.7 };
    expect(age0(m)).toBeGreaterThan(edsAge(70));
    const aa = aAccel(m)!;
    expect(decel(aa, m)).toBeCloseTo(0, 12);
    expect(decel(1, m)).toBeCloseTo(0.15 - 0.7, 12);
    expect(aAccel({ H0: 70, Om: 1, OL: 0 })).toBeNull();
    expect(hubbleAt(1, m)).toBeCloseTo(70, 10);
  });
  it('Hubble law on the lattice: v = H(a)·d for every point, from any observer', () => {
    const pts = lattice(5, 50), m = { H0: 67.7, Om: 0.31, OL: 0.69 };
    expect(pts).toHaveLength(125);
    for (const obs of [0, 62, 124]) for (const a of [0.3, 1]) {
      const rows = hubbleRows(pts, obs, a, m);
      expect(rows).toHaveLength(124);
      for (const r of rows) { expect(r.d).toBeCloseTo(a * r.chi, 9); expect(r.v / r.d).toBeCloseTo(hubbleAt(a, m), 9); }
      expect(slopeThroughOrigin(rows)).toBeCloseTo(hubbleAt(a, m), 9);
    }
  });
});

describe('cosmos: rotation-curve disk on SPARC data', () => {
  it('unit conversion: 1 km/s ≈ 1.0227 pc per Myr', () => {
    expect(KPC_PER_MYR_PER_KMS * 1000).toBeCloseTo(1.0227, 4);
    expect(periodMyr(200, 8)).toBeCloseTo((2 * Math.PI * 8) / (200 * KPC_PER_MYR_PER_KMS), 9);
    expect(omega(100, 10)).toBeCloseTo((100 * KPC_PER_MYR_PER_KMS) / 10, 12);
  });
  it('interpolation is exact at measured radii and clamps outside', () => {
    const c = [[1, 50, 5, 0, 0, 0], [2, 100, 5, 0, 0, 0], [4, 120, 5, 0, 0, 0]] as [number, number, number, number, number, number][];
    expect(interpCurve(c, 2, (p) => p[1])).toBe(100);
    expect(interpCurve(c, 3, (p) => p[1])).toBe(110);
    expect(interpCurve(c, 0, (p) => p[1])).toBe(50);
    expect(interpCurve(c, 9, (p) => p[1])).toBe(120);
  });
  it('every offered galaxy is in SPARC; visible mass alone falls short far out, the fitted halo comes closer', async () => {
    const sparc = await loadSparc();
    for (const g of GALAXIES) {
      const curve = sparc.curves[g];
      expect(curve?.length, g).toBeGreaterThan(5);
      const fit = fitHalo(curve, UPSILON_DEFAULT.disk, UPSILON_DEFAULT.bul);
      expect(fit, g).not.toBeNull();
      const R = curve[curve.length - 1][0];
      const vis = speedsAt(curve, R, 'visible', UPSILON_DEFAULT.disk, UPSILON_DEFAULT.bul, fit);
      const halo = speedsAt(curve, R, 'halo', UPSILON_DEFAULT.disk, UPSILON_DEFAULT.bul, fit);
      expect(vis.obs).toBe(halo.obs); // the same observed data in both models
      expect(vis.pred, g).toBeLessThan(vis.obs);
      expect(discrepancy(vis), g).toBeGreaterThan(1.5);
      expect(Math.abs(halo.pred - halo.obs), g).toBeLessThan(Math.abs(vis.pred - vis.obs));
      expect(chi2(curve, 'halo', 0.5, 0.7, fit), g).toBeLessThan(chi2(curve, 'visible', 0.5, 0.7, fit));
    }
  });
  it('stars are seeded and lie within the measured radii', async () => {
    const curve = (await loadSparc()).curves.NGC3198;
    const a = makeStars(curve, 200, 7), b = makeStars(curve, 200, 7);
    expect(a).toEqual(b);
    for (const s of a) { expect(s.R).toBeGreaterThanOrEqual(curve[0][0] - 1e-9); expect(s.R).toBeLessThanOrEqual(curve[curve.length - 1][0] + 1e-9); }
  });
});

describe('cosmos: water-Cherenkov tank (illustrative)', () => {
  const pmts = makePmts();
  it('sensor layout and look-up agree: each sensor maps to itself', () => {
    expect(pmts).toHaveLength(PMT_COUNT);
    pmts.forEach((p, i) => expect(pmtIndexAt(p.pos, p.part)).toBe(i));
  });
  it('Cherenkov angle cos θc = 1/n (n = 1.33) is about 41.2°', () => {
    expect((THETA_C * 180) / Math.PI).toBeCloseTo(41.25, 1);
  });
  it('rays leave through the wall or a cap', () => {
    expect(exitPoint([0, 0, 0], [1, 0, 0])!.p[0]).toBeCloseTo(1, 12);
    expect(exitPoint([0, 0, 0], [0, 0, 1])!.part).toBe('top');
    expect(exitPoint([0, 0, 0.5], [0, 0, -1])!.p[2]).toBeCloseTo(-1, 12);
    expect(toAzEl(dirFrom(123, -30))[0]).toBeCloseTo(123, 9);
    expect(toAzEl(dirFrom(123, -30))[1]).toBeCloseTo(-30, 9);
  });
  it('a seeded event is reproducible; more energy gives more hits; noise adds hits', () => {
    const a = makeEvent(11, 5, 30), b = makeEvent(11, 5, 30);
    expect([...a.signal]).toEqual([...b.signal]);
    expect(makeEvent(11, 10, 0).signal.size).toBeGreaterThan(makeEvent(11, 2, 0).signal.size);
    expect(recordedHits(a, true).length).toBeGreaterThan(recordedHits(a, false).length);
  });
  it('the true direction gathers the signal hits on the ring; the fit finds a direction near it', () => {
    for (const seed of [3, 11, 42]) {
      const ev = makeEvent(seed, 6, 40), hits = recordedHits(ev, true);
      const t = tally(pmts, hits, ev.vertex, ev.dir);
      const signal = hits.filter((h) => h.kind === 'signal').length;
      expect(t.inRingSignal / signal, `seed ${seed}`).toBeGreaterThan(0.8);
      const away = tally(pmts, hits, ev.vertex, [-ev.dir[0], -ev.dir[1], -ev.dir[2]]);
      expect(away.inRing).toBeLessThan(t.inRing);
      const f = fitDirection(pmts, hits, ev.vertex);
      expect((angleBetween(dirFrom(f.az, f.el), ev.dir) * 180) / Math.PI, `seed ${seed}`).toBeLessThan(10);
      expect(f.count).toBeGreaterThanOrEqual(t.inRing);
      expect(inRing(pmts[hits[0].index], ev.vertex, ev.dir)).toBeTypeOf('boolean');
    }
  });
});

describe('cosmos: bands on a log-wavelength axis', () => {
  it('E = hc/λ with CODATA constants; the gamma edge is 500 keV', () => {
    expect(evOfLambda(1e-6)).toBeCloseTo(1.23984, 4);
    expect(lambdaOfEv(500e3)).toBeCloseTo(2.4797e-12, 15);
    expect(GAMMA_EDGE).toBe(lambdaOfEv(500e3));
    expect(hzOfLambda(1)).toBe(CONSTANTS.c.value);
  });
  it('bands tile the axis without gaps or overlaps', () => {
    expect(BANDS[0].min).toBe(AXIS[0]);
    expect(BANDS[BANDS.length - 1].max).toBe(AXIS[1]);
    for (let i = 1; i < BANDS.length; i++) expect(BANDS[i].min).toBe(BANDS[i - 1].max);
    expect(axisPos(AXIS[0])).toBe(0);
    expect(axisPos(AXIS[1])).toBeCloseTo(1, 12);
  });
  it('coverage and gaps', () => {
    expect(coverage(BANDS.map((b) => b.id)).fraction).toBeCloseTo(1, 12);
    expect(coverage(BANDS.map((b) => b.id)).gaps).toEqual([]);
    const v = coverage(['visible']);
    expect(v.fraction).toBeCloseTo(Math.log10(7 / 4) / 19, 12);
    expect(v.gaps).toEqual([[AXIS[0], 400e-9], [700e-9, AXIS[1]]]);
    expect(coverage(['radio', 'gamma']).gaps).toEqual([[GAMMA_EDGE, 1]]);
    expect(detected(['visible']).seen).toEqual(['A', 'E']);
    expect(detected([]).hidden).toHaveLength(8);
    expect(detected(BANDS.map((b) => b.id)).hidden).toEqual([]);
  });
});

describe('cosmos: entropy box (Ehrenfest urn)', () => {
  it('seeded runs are reproducible and the configuration matches the counts', () => {
    const r = runUrn(40, 5, 300);
    expect(runUrn(40, 5, 300)).toEqual(r);
    for (const t of [0, 1, 17, 300]) expect(configAt(40, r.moves, t).filter(Boolean).length).toBe(r.counts[t]);
    expect(entropy(40, 40)).toBe(0);
    expect(entropy(4, 2)).toBeCloseTo(Math.log(6), 12);
  });
  it('the trial mean follows ⟨n_t⟩ = N/2 + (n0 − N/2)(1 − 2/N)^t', () => {
    const N = 50, tr = trials(N, 400, 150, 1), m = meanTrace(tr);
    for (const t of [0, 10, 50, 150]) expect(Math.abs(m[t] - expectedLeft(N, N, t))).toBeLessThan(1.2);
  });
  it('fluctuation probabilities: exact binomial tail; simulated frequency close to it after relaxation', () => {
    expect(equilibriumLopsided(10, 0.5)).toBeCloseTo(1, 12);
    expect(equilibriumLopsided(10, 1)).toBeCloseTo(2 / 1024, 12);
    expect(equilibriumLopsided(10, 0.8)).toBeCloseTo((2 * (1 + 10 + 45)) / 1024, 12);
    expect(lopsided(10, 2, 0.8)).toBe(true);
    expect(lopsided(10, 3, 0.8)).toBe(false);
    const N = 20, tr = trials(N, 200, 600, 9);
    expect(Math.abs(stepFraction(tr, N, 0.7, 100) - equilibriumLopsided(N, 0.7))).toBeLessThan(0.02);
    expect(returnFraction(tr, N, 0.5, 100)).toBe(1);
    expect(returnFraction(tr, N, 1, 100)).toBeLessThan(0.2);
  });
  it('replaying stored moves backward returns to the start exactly; carrying on forward does not', () => {
    for (const seed of [1, 2, 3]) {
      const r = reverseRuns(60, seed, 200);
      expect(r.back[200]).toBe(60);
      expect(backConfig(r, 200).every(Boolean)).toBe(true);
      expect(r.back).toEqual([...r.forward.counts].reverse());
      expect(r.onward[200]).toBeLessThan(60);
      expect(onwardConfig(r, 0)).toEqual(backConfig(r, 0));
      expect(onwardConfig(r, 50).filter(Boolean).length).toBe(r.onward[50]);
    }
  });
});

describe('cosmos: simulation specs', () => {
  const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
  const FORBIDDEN = ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket'];
  const DO: Record<string, { view: string; values: string[] }> = {
    'hidden-evidence': { view: 'HiddenEvidenceView.tsx', values: ['rotation', 'expansion', 'detector', 'bands'] },
    'expansion-grid': { view: 'ExpansionGridView.tsx', values: ['age', 'hubble'] },
    'entropy-box': { view: 'EntropyBoxView.tsx', values: ['urn', 'trials', 'reverse'] },
  };
  it('three specs with loaders, real concepts and resolvable sources', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(Object.keys(DO).sort());
    for (const s of SPECS) {
      expect(typeof s.load, s.slug).toBe('function');
      expect(s.limitations.length).toBeGreaterThan(0);
      for (const c of s.concepts) expect(getConcept(c), `${s.slug} → ${c}`).toBeDefined();
      for (const id of s.sources) expect(SOURCE_IDS.has(id), `${s.slug} → ${id}`).toBe(true);
    }
  });
  it('each view holds its do values and no storage or network call', () => {
    for (const [slug, { view, values }] of Object.entries(DO)) {
      const dir = 'src/modes/sim/cosmos/';
      const text = readFileSync(dir + view, 'utf8');
      for (const v of values) expect(text.includes(`'${v}'`), `${slug}: ${v}`).toBe(true);
      for (const f of ['specs.ts', view, view.replace('View.tsx', '3D.tsx')]) {
        const t = readFileSync(dir + f, 'utf8');
        for (const bad of FORBIDDEN) expect(t.includes(bad), `${f}: ${bad}`).toBe(false);
      }
    }
  });
});
