/** Phase 32, Stage 8 — Meteorology "From atmosphere to storm": the idealised storm cross-section model. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  BASELINE, DALR, G0, MODEL_TOP_KM, TROPOPAUSE_KM, brnInSupercellRange, bulkRichardson, buoyancy, envTemp, flowLines, liftParcel,
  parcelSpeedAt, parcelTemp, stageGeometry, stageName, updraftDriftKm, updraftTiltDeg,
} from '@/core/meteorology/stormCross';
import { cloudBase } from '@/core/meteorology/atmosphere';

describe('parcel profile', () => {
  it('uses the USSA 1976 tropopause (11 km) and a 20 km model top', () => {
    expect(TROPOPAUSE_KM).toBe(11);
    expect(MODEL_TOP_KM).toBe(20);
  });
  it('cloud base is the FAA rule; the parcel cools at 9.8 °C/km below it and at the moist rate above', () => {
    const p = liftParcel(BASELINE);
    expect(p.lclKm).toBeCloseTo(cloudBase(30, 20) / 1000, 9);
    expect(p.lclKm).toBeCloseTo((10 * 1.8 / 4.4) * 0.3048, 6);
    expect(parcelTemp(BASELINE, 1)).toBeCloseTo(30 - DALR, 9);
    expect(parcelTemp(BASELINE, 5) - parcelTemp(BASELINE, 6)).toBeCloseTo(BASELINE.moistLapse, 9);
    expect(envTemp(BASELINE, 15)).toBeCloseTo(envTemp(BASELINE, 11), 9); // isothermal above the tropopause
  });
  it('baseline: LFC ≈ 3.15 km, EL ≈ 13 km, CAPE ≈ 2.3 kJ/kg, w_max = √(2·CAPE)', () => {
    const p = liftParcel(BASELINE);
    // analytic: 17.8 − 6(z − 1.247) = 30 − 7.5 z → z = 3.15 km; ΔT at 11 km = 1.5 × 7.85 → EL = 11 + ΔT / 6
    expect(p.lfcKm!).toBeCloseTo(3.15, 1);
    expect(p.elKm!).toBeCloseTo(12.97, 1);
    expect(p.cape).toBeGreaterThan(2100);
    expect(p.cape).toBeLessThan(2500);
    expect(p.wMax).toBeCloseTo(Math.sqrt(2 * p.cape), 9);
    expect(p.cin!).toBeGreaterThan(100);
    expect(p.cin!).toBeLessThan(200);
    expect(p.stability).toBe('condUnstable');
  });
  it('CAPE equals the integral of buoyancy from the LFC to the EL (independent trapezoid check)', () => {
    const p = liftParcel(BASELINE);
    let e = 0; const n = 4000, a = p.lfcKm!, b = p.elKm!, h = (b - a) / n;
    for (let k = 0; k < n; k++) e += ((buoyancy(BASELINE, a + k * h) + buoyancy(BASELINE, a + (k + 1) * h)) / 2) * h * 1000;
    expect(p.cape / e).toBeCloseTo(1, 2);
  });
  it('a stable column (environment cooling slower than the moist rate) has no LFC and no CAPE', () => {
    const p = liftParcel({ ...BASELINE, envLapse: 5 });
    expect(p.lfcKm).toBeNull();
    expect(p.cape).toBe(0);
    expect(p.wMax).toBe(0);
    expect(p.stability).toBe('absStable');
    expect(stageGeometry(p, 1).shallow).toBe(true);
  });
  it('steeper environment lapse → more CAPE; moister air → lower cloud base and more CAPE', () => {
    const b = liftParcel(BASELINE);
    expect(liftParcel({ ...BASELINE, envLapse: 8.5 }).cape).toBeGreaterThan(b.cape);
    const wet = liftParcel({ ...BASELINE, tdC: 24 });
    expect(wet.lclKm).toBeLessThan(b.lclKm);
    expect(wet.cape).toBeGreaterThan(b.cape);
  });
  it('parcel speed is 0 below the LFC, rises with height, and equals w_max at the EL', () => {
    const p = liftParcel(BASELINE);
    expect(parcelSpeedAt(p, 2)).toBe(0);
    expect(parcelSpeedAt(p, 6)).toBeGreaterThan(parcelSpeedAt(p, 4));
    expect(parcelSpeedAt(p, p.elKm!)).toBeCloseTo(p.wMax, 0);
    expect(buoyancy(BASELINE, 8)).toBeCloseTo((G0 * (parcelTemp(BASELINE, 8) - envTemp(BASELINE, 8))) / (envTemp(BASELINE, 8) + 273.15), 12);
  });
});

describe('shear and indices', () => {
  it('updraft drift x(z) = U z² / (2 H w̄): zero without shear, U H / (2 w̄) at the top', () => {
    expect(updraftDriftKm(0, 60, 12, 12)).toBe(0);
    expect(updraftDriftKm(20, 60, 12, 12)).toBeCloseTo((20 * 12000) / (2 * 30) / 1000, 9);
    expect(updraftDriftKm(20, 60, 12, 6)).toBeCloseTo(updraftDriftKm(20, 60, 12, 12) / 4, 9);
    expect(updraftTiltDeg(20, 60, 12)).toBeCloseTo((Math.atan(20 / 60) * 180) / Math.PI, 9);
  });
  it('Bulk Richardson Number CAPE / (½ ΔU²); baseline lies in the NWS 15–35 range, strong shear falls below it', () => {
    const p = liftParcel(BASELINE);
    const brn = bulkRichardson(p.cape, 15);
    expect(brn).toBeCloseTo(p.cape / 112.5, 9);
    expect(brnInSupercellRange(brn)).toBe(true);
    expect(brnInSupercellRange(bulkRichardson(p.cape, 25))).toBe(false);
    expect(bulkRichardson(0, 10)).toBe(0);
    expect(bulkRichardson(100, 0)).toBe(Infinity);
  });
});

describe('life cycle (illustrative drawing rules)', () => {
  const p = liftParcel(BASELINE);
  it('cumulus: updraft only; mature: anvil at the EL, rain and downdraft; dissipating: updraft weak, gust front far', () => {
    const c = stageGeometry(p, 0), m = stageGeometry(p, 1), d = stageGeometry(p, 2);
    expect([stageName(0), stageName(1), stageName(2)]).toEqual(['cumulus (developing)', 'mature', 'dissipating']);
    expect(c.anvil).toBe(0); expect(c.downdraft).toBe(0); expect(c.gustFrontKm).toBe(0);
    expect(m.anvil).toBe(1); expect(m.downdraft).toBeGreaterThan(0); expect(m.topKm).toBeCloseTo(p.elKm!, 9); expect(m.anvilKm).toBe(p.elKm);
    expect(d.updraft).toBeLessThan(d.downdraft);
    expect(d.gustFrontKm).toBeGreaterThan(m.gustFrontKm);
    expect(c.topKm).toBeLessThan(m.topKm);
  });
  it('flow lines: five, the updraft follows the model drift; inflow, anvil, downdraft and outflow present only when drawn', () => {
    const fc = flowLines(p, stageGeometry(p, 0)), fm = flowLines(p, stageGeometry(p, 1));
    expect(fm.map((f) => f.id)).toEqual(['inflow', 'updraft', 'anvil', 'downdraft', 'outflow']);
    const up = fm.find((f) => f.id === 'updraft')!, g = stageGeometry(p, 1);
    expect(up.basis).toBe('model');
    expect(up.points[up.points.length - 1][0]).toBeCloseTo(g.driftKm, 9);
    expect(fc.find((f) => f.id === 'anvil')!.present).toBe(false);
    expect(fc.find((f) => f.id === 'downdraft')!.present).toBe(false);
    expect(fm.every((f) => f.present)).toBe(true);
    for (const f of fm) for (const [x, z] of f.points) { expect(Number.isFinite(x)).toBe(true); expect(z).toBeGreaterThanOrEqual(0); }
  });
});

describe('page rules (source checks)', () => {
  const lab = readFileSync('src/modes/meteorology/storms/StormCrossLab.tsx', 'utf8');
  const all = ['StormCrossLab.tsx', 'StormCross3D.tsx', 'StormCrossFlat.tsx'].map((f) => readFileSync(`src/modes/meteorology/storms/${f}`, 'utf8')).join('\n')
    + readFileSync('src/core/meteorology/stormCross.ts', 'utf8');
  it('stores and sends nothing', () => {
    for (const w of ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket']) expect(all).not.toContain(w);
  });
  it('has the scene testid with data-renderer, the Life link, and the four kinds', () => {
    expect(lab).toContain('data-testid="meteorology-p32-scene"');
    expect(lab).toContain("data-renderer={three ? '3d' : '2d'}");
    expect(lab).toContain('#/sim/game-of-life?p=meteorology');
    expect(lab).toContain('Game of Life experiment');
    for (const k of ['Idealised motion', 'Observation', 'Official index', 'Forecast']) expect(lab).toContain(k);
    expect(lab).toContain('No sourced thunderstorm case in the app yet');
  });
});
