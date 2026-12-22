/** Phase 35 (cosmic): the orbit integrator and the nine new scene models, checked against the app's own physics and data. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { circularOrbit, massiveOrbit } from '@/core/physics/relativity';
import { PLANCK18, angularDiameterDistanceBetweenMpc, angularDiameterDistanceMpc } from '@/core/physics/cosmology';
import { cepheidMu, leavittAbsMag, mpcFromMu } from '@/core/physics/distanceLadder';
import { bestFitT, blackbodyMJy, chi2About } from '@/core/physics/cmb';
import { G_DAGGER, rarPredict, rowAccelerations } from '@/core/physics/rar';
import { logLForRadius, radiusFromLT } from '@/modes/cosmic/star-systems/hr';
import { CMB, FIRAS } from '@/modes/cosmic/universe/cmb';
import { coma, comaFit } from '@/modes/cosmic/universe/darkmatter';
import { EVENTS, RELEASE_COLOR, WITH_PARAMS } from '@/modes/cosmic/universe/gw';
import { LADDER } from '@/modes/cosmic/universe/ladder';
import { COVERAGE_COSMIC } from '@/modes/cosmic/p32coverage';
import advanced from '@datasets/astronomical/advanced.json';
import sparc from '@datasets/astronomical/sparc-galaxies.json';
import {
  cepheidModel, circularRadii, cmbSpectrumModel, cmbXYZ, comaShellsModel, galaxyRarModel, gpbModel, gwCatalogModel, gwXYZ, hrLtModel, hrLtXYZ, lensRatio, lensRatioGrid, lensRatioModel, lensXYZ,
  orbitModel, runs, vGr, GPB_ALTITUDE_M, GPB_ENLARGE, MAS_RAD, type GwCatIn,
} from '@/modes/cosmic/s9/models35';
import { specIsFinite, type S9Model } from '@/modes/cosmic/s9/spec';

const row = (m: S9Model, k: string) => { const r = m.readout.find((x) => x[0].startsWith(k)); if (!r) throw new Error(k); return r[1]; };
const ok = (m: S9Model) => { expect(specIsFinite(m.spec)).toBe(true); expect(m.description.length).toBeGreaterThan(60); expect(m.readout.length).toBeGreaterThan(3); };

describe('massive-particle orbit integrator (geometric units)', () => {
  it('keeps the energy: Ẽ² drifts by less than 1e-8 on a bound orbit', () => {
    const o = massiveOrbit(4, 8);
    expect(o.outcome).toBe('bound');
    expect(o.energyError).toBeLessThan(1e-8);
    expect(o.E).toBeCloseTo(Math.sqrt((1 - 2 / 8) * (1 + 16 / 64)), 12);
  });
  it('turning points are where V(r) equals the energy level', () => {
    const o = massiveOrbit(4, 8), e = (o.E * o.E - 1) / 2;
    expect(o.rMin).toBeCloseTo(8, 6);
    expect(vGr(o.rMax, 4)).toBeCloseTo(e, 6);
    expect(o.rMax).toBeGreaterThan(12); // beyond the stable circular orbit at 12
  });
  it('a start on the stable circular radius stays there, with circularOrbit()’s energy', () => {
    const [, rs] = circularRadii(4)!;
    expect(rs).toBeCloseTo(12, 12);
    const o = massiveOrbit(4, rs);
    expect(o.circular).toBe(true);
    expect(o.rMax - o.rMin).toBeLessThan(1e-6);
    const c = circularOrbit(1 * 299792458 ** 2, 12)!; // gm with GM/c² = 1 m
    expect(o.E).toBeCloseTo(c.E, 10);
    expect(c.L).toBeCloseTo(4, 10);
  });
  it('the ISCO: L̃ = √12 has one circular orbit at 6, and below √12 everything falls in', () => {
    const [a, b] = circularRadii(Math.sqrt(12))!;
    expect(a).toBeCloseTo(6, 6); expect(b).toBeCloseTo(6, 6);
    expect(circularRadii(3.4)).toBeNull();
    for (const r0 of [5, 10, 30]) expect(massiveOrbit(3.4, r0).outcome).toBe('plunges');
    expect(massiveOrbit(0, 10).outcome).toBe('plunges');
  });
  it('escapes when Ẽ > 1 and the start is outside the barrier', () => {
    const o = massiveOrbit(8, 10);
    expect(o.E).toBeGreaterThan(1);
    expect(o.outcome).toBe('escapes');
  });
  it('the orbit turns by the near-circular rate 2π(1/√(1 − 6/r) − 1) per radial period', () => {
    const [, rc] = circularRadii(10)!;
    const o = massiveOrbit(10, rc * 1.02, { orbits: 2 });
    const expected = 2 * Math.PI * (1 / Math.sqrt(1 - 6 / rc) - 1);
    expect(o.precession! / expected).toBeGreaterThan(0.98);
    expect(o.precession! / expected).toBeLessThan(1.02);
    // and close to the weak-field 6π/p used on the Mercury tab (p ≈ L̃²)
    expect(o.precession! / ((6 * Math.PI) / 100)).toBeGreaterThan(0.95);
    expect(o.precession! / ((6 * Math.PI) / 100)).toBeLessThan(1.15);
  });
});

describe('Phase 35 scene models', () => {
  it('orbit: outcome, energy level and circular radii in the readout; the slider changes drawing and readout', () => {
    const a = orbitModel(4, 8), b = orbitModel(3.2, 8), c = orbitModel(4, 12);
    for (const m of [a, b, c, orbitModel(0, 10), orbitModel(8, 10), orbitModel(8, 60)]) ok(m);
    expect(row(a, 'outcome')).toBe('bound orbit');
    expect(row(b, 'outcome')).toBe('falls through the horizon');
    expect(row(c, 'outcome')).toBe('circular orbit');
    expect(row(a, 'circular orbits')).toContain('4 (unstable) and 12');
    expect(row(b, 'circular orbits')).toContain('none');
    expect(JSON.stringify(a.spec)).not.toBe(JSON.stringify(b.spec));
    expect(runs([1, 2, 9, 3, 4, 5, 9, 6], (x) => x < 9)).toEqual([[1, 2], [3, 4, 5]]);
  });
  it('HR: every star lies on the plane L = 4πR²σT⁴, so depth is fixed by the other two axes', () => {
    const stars = [3000, 4500, 5772, 9000].map((teff, i) => { const logL = -2 + i; return { seq: i + 1, name: `s${i}`, teff, logL, radius: radiusFromLT(logL, teff) }; });
    const m = hrLtModel(stars, 2); ok(m);
    for (const s of stars) {
      expect(logLForRadius(s.radius, s.teff)).toBeCloseTo(s.logL, 10);
      const p = hrLtXYZ(s.teff, s.logL, s.radius);
      // z = 2.2 log R and log R = (log L − 4 log(T/T☉))/2: a plane in (x, y, z)
      expect(p[2]).toBeCloseTo(2.2 * 0.5 * (s.logL - 4 * Math.log10(s.teff / 5772)), 2);
    }
    expect(hrLtXYZ(3000, 0, 1)[0]).toBeGreaterThan(hrLtXYZ(9000, 0, 1)[0]); // cooler to the right
    expect(m.spec.points!.reduce((n, g) => n + g.pts.length, 0)).toBe(4);
    expect(row(m, 'selected')).toBe('s1');
    expect(row(hrLtModel(stars, null), 'selected')).toContain('none');
  });
  it('GW catalogue: draws exactly the events with both masses and a distance, and states the rest', () => {
    const cat: GwCatIn[] = EVENTS.flatMap((e) => (e.m1 && e.m2 && e.dL ? [{ n: e.n, label: e.n, r: e.r, m1: e.m1, m2: e.m2, dL: e.dL }] : []));
    expect(cat.length).toBe(WITH_PARAMS.filter((e) => e.dL).length);
    const m = gwCatalogModel(cat, EVENTS.length, 'GW150914', RELEASE_COLOR); ok(m);
    expect(m.spec.points!.reduce((n, g) => n + g.pts.length, 0)).toBe(cat.length);
    expect(row(m, 'events drawn')).toBe(`${cat.length} of ${EVENTS.length}`);
    expect(row(m, 'left out')).toContain(String(EVENTS.length - cat.length));
    expect(row(m, 'm₁')).toContain('34.6');
    for (const e of cat) { expect(e.m2[0]).toBeLessThanOrEqual(e.m1[0]); const p = gwXYZ(e); expect(p[1]).toBeLessThanOrEqual(p[0] + 1e-12); }
    const hidden = cat.filter((e) => e.r !== 'GWTC-1-confident');
    expect(row(gwCatalogModel(hidden, EVENTS.length, 'GW150914', RELEASE_COLOR, cat.length - hidden.length), 'left out')).toContain('hidden');
  });
  it('Gravity Probe B: drift = published rate × time; the orbit height is the quoted 400 miles; factors are stated', () => {
    const G = (advanced as unknown as { gr: { gpb: { geodetic: number[]; frame: number[]; mission: string } } }).gr.gpb;
    expect(G.mission).toContain('polar orbit 400 miles above the Earth');
    expect(GPB_ALTITUDE_M).toBeCloseTo(643737.6, 1);
    const m = gpbModel(G.geodetic, G.frame, 1); ok(m);
    expect(row(m, 'geodetic drift so far')).toContain('6.602″');
    expect(row(m, 'frame-dragging drift so far')).toContain('0.0372″');
    expect(row(m, 'geodetic drift so far')).toContain('5,000');
    expect(row(m, 'frame-dragging drift so far')).toContain('500,000');
    const tip = (t: number) => gpbModel(G.geodetic, G.frame, t).spec.spheres.find((s) => s.label === 'spin axis now')!.p;
    const start: [number, number, number] = [0, 1.7, 3.2]; // the tip of the starting axis
    expect(tip(0)).toEqual(start);
    // the drawn displacement is A·tan(rate × t × factor), down for geodetic and sideways for frame dragging
    expect((start[1] - tip(2)[1]) / 3.2).toBeCloseTo(Math.tan(6601.8 * 2 * GPB_ENLARGE.geodetic * MAS_RAD), 10);
    expect(tip(2)[0] / 3.2).toBeCloseTo(Math.tan(37.2 * 2 * GPB_ENLARGE.frame * MAS_RAD), 10);
    expect(row(m, 'geodetic: measured')).toContain('0.23 σ');
  });
  it('Cepheids: the star sits on the plane; μ and distance follow the page’s formulas', () => {
    const lv = LADDER.leavitt, law = { MW1: lv.MW1.value, bW: lv.bW.value, ZW: lv.ZW.value };
    const m = cepheidModel({ P: 30, oh: 0, m: 24, law, periodRange: lv.periodRangeDays }); ok(m);
    const M = leavittAbsMag(30, 0, law), mu = cepheidMu(24, 30, 0, law);
    expect(row(m, 'absolute magnitude')).toContain(String(Number(M.toPrecision(4))));
    expect(row(m, 'distance modulus')).toContain(String(Number(mu.toPrecision(4))));
    expect(row(m, 'distance')).toBeTruthy();
    expect(mpcFromMu(mu)).toBeGreaterThan(1);
    const y = (P: number, oh: number) => cepheidModel({ P, oh, m: 24, law, periodRange: lv.periodRangeDays }).spec.spheres[0].p[1];
    expect(y(60, 0)).toBeGreaterThan(y(10, 0)); // longer period: brighter: higher
    expect(Math.sign(y(30, 0.5) - y(30, -0.5))).toBe(Math.sign(-law.ZW)); // metallicity term as published
    expect(Math.abs(y(60, 0) - y(10, 0))).toBeGreaterThan(Math.abs(y(30, 0.5) - y(30, -0.5)));
  });
  it('cosmological lensing: ratio from the cosmology module; none when the source is nearer; differs from the plain difference', () => {
    const q = lensRatio(0.5, 2, PLANCK18)!;
    expect(q).toBeCloseTo(angularDiameterDistanceBetweenMpc(0.5, 2, PLANCK18)! / angularDiameterDistanceMpc(2, PLANCK18), 12);
    expect(q).toBeGreaterThan(0); expect(q).toBeLessThan(1);
    expect(lensRatio(2, 0.5, PLANCK18)).toBeNull();
    expect(lensRatio(0.5, 4, PLANCK18)!).toBeGreaterThan(q); // farther source: larger ratio
    const grid = lensRatioGrid(PLANCK18);
    expect(grid.length).toBeGreaterThan(12);
    for (const l of grid) for (const p of l.pts) { expect(p[1]).toBeGreaterThanOrEqual(-2.6 - 1e-9); expect(p[1]).toBeLessThanOrEqual(2.6 + 1e-9); }
    const m = lensRatioModel(0.5, 2, 11, PLANCK18, grid); ok(m);
    expect(m.spec.spheres[0].p).toEqual(lensXYZ(0.5, 2, q));
    const naive = 1 - angularDiameterDistanceMpc(0.5, PLANCK18) / angularDiameterDistanceMpc(2, PLANCK18);
    expect(Math.abs(naive - q)).toBeGreaterThan(0.05);
    expect(row(m, 'ratio')).toBe(String(Number(q.toPrecision(4))));
    expect(row(m, 'Einstein radius')).toMatch(/″|mas/);
  });
  it('CMB spectrum: curves are Planck’s law; χ² is smallest near the FIRAS best fit; points sit on the reference curve', () => {
    const tRef = CMB.firas.referenceT, best = bestFitT(FIRAS, tRef);
    const m = cmbSpectrumModel(best, FIRAS, tRef); ok(m);
    expect(m.spec.points![0].pts.length).toBe(FIRAS.length);
    expect(Number(row(m, 'χ²').replace(/,/g, ''))).toBeCloseTo(Number(chi2About(FIRAS, tRef, best).toPrecision(4)), 6);
    expect(chi2About(FIRAS, tRef, 2.7)).toBeGreaterThan(chi2About(FIRAS, tRef, best) * 100);
    const y = (T: number) => cmbXYZ(8, T)[1];
    expect(y(2.85)).toBeGreaterThan(y(2.6)); // warmer is brighter at every frequency
    expect(blackbodyMJy(8, 2.85) / blackbodyMJy(8, 2.6)).toBeGreaterThan(1.1);
    // each FIRAS point is within 1 MJy/sr of the reference curve (drawn y differs by under 0.01)
    for (const [i, p] of m.spec.points![0].pts.entries()) expect(Math.abs(p[1] - cmbXYZ(FIRAS[i].nu, tRef)[1])).toBeLessThan(0.01);
    expect(JSON.stringify(cmbSpectrumModel(2.65, FIRAS, tRef).spec.lines)).not.toBe(JSON.stringify(m.spec.lines));
  });
  it('Coma: masses inside r come from the page’s model; ball volumes are the mass shares', () => {
    for (const a of [0, 0.5, 1, 1.5]) {
      const c = coma(a), r = 1000, m = comaShellsModel(c, r, a); ok(m);
      const tot = c.total(r), [shell, gas, stars] = m.spec.spheres;
      expect((gas.r / shell.r) ** 3).toBeCloseTo(c.gas(r) / tot, 10);
      expect((stars.r / shell.r) ** 3).toBeCloseTo(c.stars(r) / tot, 10);
      expect(c.stars(r) + c.gas(r) + c.dark(r)).toBeCloseTo(tot, -6);
      expect(row(m, 'dark profile')).toContain(`α = ${comaFit(a).alpha}`);
    }
    const c = coma(0);
    expect(comaShellsModel(c, 3000, 0).spec.spheres[0].r).toBeGreaterThan(comaShellsModel(c, 300, 0).spec.spheres[0].r);
    expect(c.baryons(1000) / c.total(1000)).toBeLessThan(0.3); // most of the mass is dark
  });
  it('one galaxy: points and predicted track use rowAccelerations and eq. (4); depth is the radius', () => {
    const S = sparc as unknown as { curves: Record<string, number[][]> };
    const rows = S.curves.NGC3198, m = galaxyRarModel('NGC3198', rows); ok(m);
    const used = rows.filter((r) => r[0] > 0).map((r) => ({ R: r[0], a: rowAccelerations(r) })).filter((u) => u.a);
    const obs = m.spec.lines.find((l) => l.color === '#7df9ff' && l.pts.length === used.length)!, pred = m.spec.lines.find((l) => l.color === '#f5c76b' && l.dashed)!;
    expect(obs.pts.length).toBe(used.length);
    const ax = (g: number) => (Math.log10(g) + 11) * 1.6 - 3;
    used.forEach((u, i) => {
      expect(obs.pts[i][1]).toBeCloseTo(ax(u.a!.gObs), 10);
      expect(pred.pts[i][1]).toBeCloseTo(ax(rarPredict(u.a!.gBar, G_DAGGER)), 10);
      expect(obs.pts[i][2]).toBeCloseTo(pred.pts[i][2], 12);
    });
    expect(obs.pts[obs.pts.length - 1][2]).toBeCloseTo(3.6, 10); // outermost radius at the front
    expect(row(m, 'points drawn')).toContain(String(used.length));
    ok(galaxyRarModel('empty', []));
  });
});

describe('Phase 35 coverage and wiring', () => {
  const NEW = ['stars/hr?d=hr', 'relativity?tab=orbits', 'grtests?tab=gpb', 'universe?tab=lensing', 'ladder?tab=cepheids', 'cmb', 'darkmatter?tab=clusters', 'models?tab=galaxy', 'gw'];
  it('the nine rows are covered 3D scenes; cosmic reads 33 covered of 46', () => {
    for (const r of NEW) { const x = COVERAGE_COSMIC.find((c) => c.route === r)!; expect(x.status, r).toBe('covered'); expect(x.scene, r).toBe('3d'); expect(x.note ?? '', r).not.toContain('No 3D scene of its own'); }
    expect(COVERAGE_COSMIC.filter((r) => r.status === 'covered').length).toBe(33);
    expect(COVERAGE_COSMIC.length).toBe(46);
  });
  it('each new panel has a control with a test id, and no leftover "no 3D view" note for its tab', () => {
    const src = readFileSync('src/modes/cosmic/s9/S9Routes.tsx', 'utf8');
    for (const id of ['relativity-orbits-l', 'relativity-orbits-r', 'hr-lt-sel', 'gw-catalog-ev', 'grtests-gpb-t', 'ladder-cepheids-p', 'ladder-cepheids-oh', 'universe-lensing-zl', 'universe-lensing-zs', 'cmb-spectrum-t', 'darkmatter-clusters-r', 'models-galaxy-g']) expect(src.includes(`cosmic-s9-${id}`), id).toBe(true);
    for (const gone of ["NO_TAB('Mercury')", "NO_TAB('RAR')", "NO_TAB('distances')"]) expect(src.includes(gone), gone).toBe(false);
  });
});
