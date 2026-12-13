/**
 * Phase 28 — universe map from the heliosphere to the cosmic web: sourced facts, geometry checked against the papers'
 * own definitions, and the encyclopedia excerpts' licences.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { PLANCK18, comovingDistanceMpc } from '@/core/physics/cosmology';
import { getSource } from '@/shared/sources/sources';
import { ENTRIES, loadEncyclopedia } from '@/shared/encyclopedia/encyclopedia';
import { getEntity } from '@/shared/scientific-relationships/registry';
import { AU, PC, galacticCoords } from '@/modes/cosmic/universe-map/mapData';
import {
  ARMS, CLUSTERS, DISTANT, FACTS, OORT_RANGE_AU, armRadius, armRange, armSample, barAxis, boundaryCrossings, bulgeSample, clusterObjects, comovingM,
  distantObjects, fromGalactocentric, fv, globularObjects, kuiperSample, oortSample,
} from '@/modes/cosmic/universe-map/mapDeep';
import viewSrc from '@/modes/cosmic/universe-map/UniverseMapView.tsx?raw';
import deepSrc from '@/modes/cosmic/universe-map/mapDeep.ts?raw';

const MPC = 1e6 * PC, KPC = 1e3 * PC;

describe('facts', () => {
  it('every fact has a quote, a location and a source in the Source index', () => {
    const ids = Object.keys(FACTS);
    expect(ids.length).toBe(208);
    for (const f of Object.values(FACTS)) {
      expect(f.quote.length, f.id).toBeGreaterThan(5);
      expect(f.where.length, f.id).toBeGreaterThan(2);
      expect(getSource(f.source), `${f.id} → ${f.source}`).toBeDefined();
    }
  });
  it('every fact id the map code asks for exists', () => {
    const used = new Set<string>();
    for (const src of [viewSrc, deepSrc]) for (const m of src.matchAll(/\b(?:fv|fact|frange)\(['`]([a-z0-9-]+)['`]\)/g)) used.add(m[1]);
    for (const a of ARMS) for (const k of ['beta-kink', 'r-kink', 'pitch-before', 'pitch-after', 'beta-min', 'beta-max', 'width']) used.add(`reid19-${a.id}-${k}`);
    for (const c of CLUSTERS) used.add(c.fact);
    for (const d of DISTANT) used.add(d.fact);
    for (const id of used) expect(FACTS[id], id).toBeDefined();
    expect(used.size).toBeGreaterThan(60);
  });
  it('spot checks against the quotes', () => {
    expect(FACTS['virgo-distance-sbf'].quote).toContain('16.5');
    expect(FACTS['mom-z14-z'].quote).toContain('14.44');
    expect(FACTS['cmb-dipole-velocity'].quote.replace(/\s/g, '')).toContain('369.82');
    expect(fv('reid19-table2-r0')).toBe(8.15);
    expect(fv('bhg16-bp-bar-angle')).toBe(27);
  });
});

describe('the Sun’s outer realm', () => {
  it('Voyager crossing markers lie on the JPL trajectories within 2 AU of NASA’s rounded distances', () => {
    const b = boundaryCrossings();
    expect(b).toHaveLength(4);
    const want: Record<string, string> = { 'boundary-v1-ts': 'voyager1-termination-shock-distance', 'boundary-v2-ts': 'voyager2-termination-shock-distance', 'boundary-v1-hp': 'voyager1-heliopause-distance', 'boundary-v2-hp': 'voyager2-heliopause-distance' };
    for (const o of b) expect(Math.abs(o.distance / AU - fv(want[o.id])), o.id).toBeLessThan(2);
  });
  it('Kuiper Belt points stay within NASA’s 30–50 AU; Oort Cloud points within 2,000–100,000 AU', () => {
    const k = kuiperSample(500);
    for (let i = 0; i < 500; i++) { const r = Math.hypot(k[3 * i], k[3 * i + 1], k[3 * i + 2]) / AU; expect(r).toBeGreaterThan(29.9); expect(r).toBeLessThan(51.5); }
    expect(OORT_RANGE_AU).toEqual([2000, 100000]);
    const o = oortSample(500);
    for (let i = 0; i < 500; i++) { const r = Math.hypot(o[3 * i], o[3 * i + 1], o[3 * i + 2]) / AU; expect(r).toBeGreaterThan(1999); expect(r).toBeLessThan(100001); }
  });
});

describe('the Milky Way', () => {
  it('the Reid azimuth convention: β = 0 at R = R₀ is the Sun; positive β moves towards l = 90° (direction of rotation)', () => {
    const sun = fromGalactocentric(fv('reid19-table2-r0') * KPC, 0);
    expect(Math.hypot(...sun)).toBeLessThan(1);
    const ahead = fromGalactocentric(fv('reid19-table2-r0') * KPC, 1);
    expect(galacticCoords(ahead).l).toBeGreaterThan(0);
    expect(galacticCoords(ahead).l).toBeLessThan(180);
  });
  it('each arm passes through R_kink at β_kink and follows ln(R/R_kink) = −(β − β_kink) tan ψ', () => {
    for (const a of ARMS) {
      const bk = fv(`reid19-${a.id}-beta-kink`), rk = fv(`reid19-${a.id}-r-kink`);
      expect(armRadius(a.id, bk) / KPC, a.id).toBeCloseTo(rk, 9);
      const b = bk + 10, psi = fv(`reid19-${a.id}-pitch-after`);
      expect(Math.log(armRadius(a.id, b) / KPC / rk), a.id).toBeCloseTo(-((10 * Math.PI) / 180) * Math.tan((psi * Math.PI) / 180), 9);
      expect(armRange(a.id)[0]).toBeLessThan(armRange(a.id)[1]);
    }
  });
  it('the Local arm passes within 1 kpc of the Sun; the Perseus arm lies farther out', () => {
    const local = armRadius('local', 0) / KPC, perseus = armRadius('perseus', 0) / KPC;
    expect(Math.abs(local - fv('reid19-table2-r0'))).toBeLessThan(1);
    expect(perseus).toBeGreaterThan(local);
    expect(armSample().labels).toHaveLength(7);
  });
  it('the bar’s near end lies at positive Galactic longitude (first quadrant), 27° from the Sun–Centre line', () => {
    const u = barAxis(27), gc: [number, number, number] = [8.2 * KPC, 0, 0];
    const near = [gc[0] + u[0] * 2 * KPC, gc[1] + u[1] * 2 * KPC, 0] as [number, number, number];
    expect(galacticCoords(near).l).toBeGreaterThan(0);
    expect(galacticCoords(near).l).toBeLessThan(90);
    expect((Math.acos(-u[0]) * 180) / Math.PI).toBeCloseTo(27, 9);
    const s = bulgeSample(gc, 300);
    for (let i = 0; i < 300; i++) expect(Math.hypot(s[3 * i] - gc[0], s[3 * i + 1], s[3 * i + 2]) / KPC).toBeLessThan(Math.hypot(2.2, 1.4, 1.2) + 1e-9);
  });
  it('154 globular clusters, 47 Tucanae at 4.43 kpc', () => {
    const g = globularObjects();
    expect(g).toHaveLength(154);
    expect(g.find((x) => x.id === 'gc-NGC 104')!.distance / KPC).toBeCloseTo(4.43, 6);
  });
});

describe('beyond the Local Group', () => {
  it('comoving distance table matches the full integral to 0.1 %', () => {
    for (const z of [0.004, 0.0172, 0.05, 0.158, 1, 7.642, 14.44]) expect(comovingM(z) / MPC / comovingDistanceMpc(z, PLANCK18), String(z)).toBeCloseTo(1, 3);
  });
  it('14 groups and clusters are placed; Virgo at its SBF 16.5 Mpc; redshift-only clusters converted with Planck 2018', () => {
    const c = clusterObjects();
    expect(c).toHaveLength(14);
    expect(c.find((x) => x.id === 'cluster-virgo')!.distance / MPC).toBeCloseTo(16.5, 9);
    const perseus = c.find((x) => x.id === 'cluster-perseus')!;
    expect(perseus.distance / MPC).toBeCloseTo(comovingDistanceMpc(fv('perseus-redshift-ned'), PLANCK18), 0);
    // M87 sits in Virgo: north Galactic hemisphere, l ≈ 283.8°
    const v = galacticCoords(c.find((x) => x.id === 'cluster-virgo')!.pos);
    expect(v.l).toBeCloseTo(283.8, 0);
    expect(v.b).toBeGreaterThan(70);
  });
  it('distant objects: MoM-z14 is the farthest; every one is inside the last-scattering surface', () => {
    const d = distantObjects();
    expect(d.length).toBe(10);
    const far = [...d].sort((a, b) => b.distance - a.distance)[0];
    expect(far.id).toBe('distant-mom-z14');
    expect(far.distance / MPC).toBeLessThan(comovingDistanceMpc(1089.8, PLANCK18));
  });
});

describe('readings', () => {
  beforeAll(loadEncyclopedia);
  it('22 cosmos entries, every one public domain or CC BY, each on a registered map scale', () => {
    const list = ENTRIES.filter((e) => e.category === 'cosmos');
    expect(list).toHaveLength(22);
    for (const e of list) {
      expect(/public domain|U\.S\. Government|CC BY 4\.0|Creative Commons Attribution 4\.0/i.test(e.license), `${e.id}: ${e.license}`).toBe(true);
      expect(getEntity(e.entity), e.entity).toBeDefined();
      expect(getSource(e.source), e.source).toBeDefined();
      for (const s of e.sections) for (const p of s.paragraphs) expect(p.length).toBeGreaterThan(40);
    }
    for (const g of ['outer-solar-system', 'milky-way', 'clusters', 'cosmic-web', 'deep-universe']) expect(list.filter((e) => e.entity === `structure:cosmos-${g}`).length, g).toBeGreaterThan(1);
  });
});
