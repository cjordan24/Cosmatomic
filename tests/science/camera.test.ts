/** Light section, cameras: core/physics/optics/camera.ts against printed values (Southall 1918, Drude 1902, Derr 1906, Mees 1921) and the 3D scenes. */
import { describe, expect, it } from 'vitest';
import * as C from '@/core/physics/optics/camera';
import { lensmakerFocal, type Vec2 } from '@/core/physics/optics/geometric';
import { brewsterAngle } from '@/core/physics/optics/polarisation';
import { getMaterial, refractiveIndex } from '@/modes/atomic/materials/materials';
import * as B from '@/modes/spectral/s9/cameraBuilders';
import type { S9Result } from '@/modes/spectral/s9/spec';

const deg = Math.PI / 180;
const n = (id: string, nm: number) => refractiveIndex(getMaterial(id)!.refractiveIndex!, nm / 1000)!;

describe('against printed values', () => {
  it('Goerz cemented cell: focal length 1, focus 1.111095 behind the last vertex (Southall p. 352)', () => {
    const F = C.paraxialFocus(C.GOERZ_CELL)!, last = C.GOERZ_CELL[3].x;
    expect(F.f).toBeCloseTo(1, 4); expect(F.x - last).toBeCloseTo(1.111095, 4);
  });
  it('Drude p. 95: 10 cm and −5 cm lenses 6.35 cm apart: f = 37 cm, camera about 20 cm', () => {
    const p = C.lensPair(10, -5, 6.35)!;
    expect(p.f).toBeCloseTo(37, 0); expect(p.length).toBeGreaterThan(19.5); expect(p.length).toBeLessThan(20.5);
    expect(C.lensPair(10, -5, 5)).toBeNull();
  });
  it('Derr p. 44: 4, 6 and 8 surfaces give 6, 15 and 28 ghosts', () => { expect([4, 6, 8].map(C.ghostCount)).toEqual([6, 15, 28]); });
  it('Jena table (Southall p. 484): ν = (n_D − 1)/(n_F − n_C) agrees with the printed ν', () => {
    for (const g of C.JENA) expect(Math.abs((g.nD - 1) / g.disp - g.nu), g.name).toBeLessThan(0.15);
  });
  it('fluorite: n_D 1.4338, ν about 95.4 (Southall p. 485)', () => {
    expect(n('fluorite', 589.3)).toBeCloseTo(1.4338, 4);
    expect(Math.abs(C.abbeNumber(n('fluorite', 589.3), n('fluorite', 486.1), n('fluorite', 656.3)) - 95.4)).toBeLessThan(1);
  });
  it('under water the sky fills a cone of about 97° (Southall p. 81)', () => { expect(2 * Math.asin(1 / n('water', 589.3)) / deg).toBeCloseTo(97.2, 0); });
  it('exposure: f/11 needs about twice the time of f/8; density 1 passes one tenth (Mees)', () => {
    expect(C.exposureFactor(11, 8)).toBeCloseTo(1.89, 2); expect(C.density(0.1)).toBeCloseTo(1, 12);
  });
});

describe('depth of field', () => {
  it('blur at the near and far limits equals the allowed circle', () => {
    const L = C.depthLimits(50, 8, 3000, 0.03)!;
    expect(C.blurDiameter(50, 8, 3000, L.near)).toBeCloseTo(0.03, 10); expect(C.blurDiameter(50, 8, 3000, L.far)).toBeCloseTo(0.03, 10); expect(C.blurDiameter(50, 8, 3000, 3000)).toBe(0);
  });
  it('focused at the hyperfocal distance H, everything from H/2 to infinity is sharp', () => {
    const H = C.hyperfocal(50, 8, 0.03);
    expect(C.blurDiameter(50, 8, H, Infinity)).toBeCloseTo(0.03, 10); expect(C.depthLimits(50, 8, H, 0.03)!.near).toBeCloseTo(H / 2, 6);
    expect(C.depthLimits(50, 8, H * 1.01, 0.03)!.far).toBe(Infinity);
  });
  it('no real image inside the focal length', () => { expect(C.imageDistance(50, 50)).toBeNull(); expect(C.blurDiameter(50, 8, 3000, 40)).toBeNull(); });
});

describe('exact traces', () => {
  it('a very thin lens has the lensmaker’s focal length; near-axis rays meet at the paraxial focus', () => {
    const S = [{ x: 0, r: 100, semi: 50, n: 1.5 }, { x: 1e-6, r: -100, semi: 50, n: 1 }];
    expect(C.paraxialFocus(S)!.f).toBeCloseTo(lensmakerFocal(1.5, 100, -100)!, 3);
    const L = C.cameraLens('biconvex', -10), F = C.paraxialFocus(L.S)!, o = C.traceSystem(C.rayThroughStop(L, 0, 0.01, 0)!, L.S).out!;
    expect(F.f).toBeCloseTo(100, 8); expect(C.atPlane(o, F.x)[1]).toBeCloseTo(0, 6);
  });
  it('spherical aberration: edge rays focus nearer the lens; the curved side to the scene does better (Derr pp. 26–28)', () => {
    const rms = (id: string) => { const L = C.cameraLens(id, 0); return C.spotDiagram(L, 0, 20, C.paraxialFocus(L.S)!.x).rms; };
    expect(rms('plano-in')).toBeLessThan(rms('plano-out') / 2);
    const L = C.cameraLens('biconvex', 0), F = C.paraxialFocus(L.S)!, o = C.traceSystem(C.rayThroughStop(L, 0, 10, 0)!, L.S).out!;
    expect(o.p[0] - (o.p[1] * o.u[0]) / o.u[1]).toBeLessThan(F.x);
  });
  it('the two oblique foci meet on the axis and part off it, both bending towards the lens', () => {
    const L = C.cameraLens('biconvex', -12), F = C.paraxialFocus(L.S)!, a = C.astigmaticFoci(L, 0)!, b = C.astigmaticFoci(L, 15 * deg)!;
    expect(a.t).toBeCloseTo(F.x, 3); expect(a.s).toBeCloseTo(F.x, 3); expect(b.t).toBeLessThan(b.s); expect(b.s).toBeLessThan(F.x);
  });
  it('stop in front: barrel; behind: cushion; between two like lenses: far less (Derr p. 42, Drude p. 65)', () => {
    const w = 20 * deg, front = C.distortion(C.cameraLens('biconvex', -15), w)!, behind = C.distortion(C.cameraLens('biconvex', 15), w)!, S = C.symmetricDoublet(8), pair = C.distortionInner(S.S, S.stopX, w)!;
    expect(front).toBeLessThan(-0.03); expect(behind).toBeGreaterThan(0.05); expect(Math.abs(pair)).toBeLessThan(0.01);
  });
  it('a ray aimed through a stop behind the lens passes the wanted point', () => {
    const L = C.cameraLens('biconvex', 15), o = C.traceSystem(C.rayThroughStop(L, 10 * deg, 2, 3)!, L.S).out!, p = C.atPlane(o, L.stopX);
    expect(p[1]).toBeCloseTo(2, 7); expect(p[2]).toBeCloseTo(3, 7);
  });
  it('a flat plate moves the focus back by t(n − 1)/n', () => {
    const h = 0.01, l = Math.hypot(60, h), o = C.traceSystem({ p: [0, h, 0], u: [60 / l, -h / l, 0] }, [{ x: 20, r: Infinity, semi: 9, n: 1.5 }, { x: 26, r: Infinity, semi: 9, n: 1 }]).out!;
    expect(o.p[0] - (o.p[1] * o.u[0]) / o.u[1] - 60).toBeCloseTo(C.plateShift(6, 1.5), 5);
  });
});

describe('colour, coatings, prisms', () => {
  it('the achromatic pair has the wanted focal length and equal foci for C and F', () => {
    const id = ['fluorite', 'fused-silica'], v = id.map((i) => C.abbeNumber(n(i, 589.3), n(i, 486.1), n(i, 656.3))), p = C.achromatPair(100, v[0], v[1])!;
    const f = (nm: number) => C.focalAtColour([{ f: p.f1, nD: n(id[0], 589.3), n: n(id[0], nm) }, { f: p.f2, nD: n(id[1], 589.3), n: n(id[1], nm) }]);
    expect(1 / p.f1 + 1 / p.f2).toBeCloseTo(0.01, 12); expect(p.f1).toBeGreaterThan(0); expect(p.f2).toBeLessThan(0);
    expect(f(589.3)).toBeCloseTo(100, 8); expect(f(486.1)).toBeCloseTo(f(656.3), 6);
    // secondary spectrum: violet still misses, on the side set by the two partial dispersions (n₄₂₀ − n_F)/(n_F − n_C)
    const part = id.map((i) => (n(i, 420) - n(i, 486.1)) / (n(i, 486.1) - n(i, 656.3)));
    expect(1 / f(420) - 1 / f(486.1)).toBeCloseTo((0.01 * (part[0] - part[1])) / (v[0] - v[1]), 10); expect(Math.abs(f(420) - f(486.1))).toBeGreaterThan(0.01);
  });
  it('a quarter-wave layer of index √n cancels the reflection; no layer gives the bare value', () => {
    const ng = 1.52, nc = Math.sqrt(ng), bare = C.surfaceReflectance(ng);
    expect(C.coatedReflectance(nc, ng, C.quarterWave(550, nc), 550)).toBeCloseTo(0, 12);
    expect(C.coatedReflectance(nc, ng, 0, 550)).toBeCloseTo(bare, 12); expect(C.coatedReflectance(ng, ng, 100, 550)).toBeCloseTo(bare, 12);
    expect(bare).toBeCloseTo(0.0426, 4);
  });
  it('pentagonal prism: 90° for every tilt, two reflections (Southall p. 148, no. 43); right-angled prism: one', () => {
    for (const t of [-10, -3, 0, 5, 10]) {
      const u: Vec2 = [Math.sin(t * deg), Math.cos(t * deg)], r = C.tracePolygon(C.PENTA, 1.5141, [0.5 - 0.3 * u[0], -0.3 * u[1]], u, [4, 2]);
      expect(r.done).toBe(true); expect(r.reflections).toBe(2); expect(u[0] * r.u[0] + u[1] * r.u[1]).toBeCloseTo(0, 12);
    }
    const q = C.tracePolygon([[0, 0], [1, 0], [0, 1]], 1.5141, [0.5, -1], [0, 1], []);
    expect(q.reflections).toBe(1); expect(q.u[0]).toBeCloseTo(-1, 12);
  });
  it('pentagon as Southall draws it: AB = BC, AE = CD, 90° at B, 112.5° at A and C', () => {
    const P = C.PENTA, len = (i: number, j: number) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
    const ang = (a: number, b: number, c: number) => Math.acos(((P[a][0] - P[b][0]) * (P[c][0] - P[b][0]) + (P[a][1] - P[b][1]) * (P[c][1] - P[b][1])) / (len(a, b) * len(c, b))) / deg;
    expect(len(0, 1)).toBeCloseTo(len(1, 2), 12); expect(len(0, 4)).toBeCloseTo(len(2, 3), 12);
    expect(ang(0, 1, 2)).toBeCloseTo(90, 10); expect(ang(4, 0, 1)).toBeCloseTo(112.5, 10); expect(ang(1, 2, 3)).toBeCloseTo(112.5, 10);
  });
});

describe('shutter, sensor, film', () => {
  it('a wheel at rest is recorded round; a sliding one is sheared by k from top to bottom', () => {
    const r = C.recordedWheel(0, 0)[0]; for (const p of r) expect(Math.hypot(p[0], p[1])).toBeCloseTo(1, 10);
    const s = C.recordedWheel(2, 0)[0]; expect(s[s.length - 1][0] - s[0][0]).toBeCloseTo(2, 10);
  });
  it('silicon (1.12 eV) is blind beyond about 1107 nm; √N noise', () => { expect(C.cutoffWavelengthNm(1.12)).toBeCloseTo(1107, 0); expect(C.photonSnr(10000)).toBe(100); });
  it('film curve: rises, straight between 3.5 and 128 units, flat past 500', () => {
    const s = (a: number, b: number) => (C.filmDensity(b) - C.filmDensity(a)) / Math.log10(b / a);
    expect(s(5, 20)).toBeCloseTo(0.8, 10); expect(s(30, 120)).toBeCloseTo(0.8, 10); expect(s(1, 2)).toBeLessThan(0.8); expect(C.filmDensity(600)).toBeCloseTo(C.filmDensity(2000), 10);
  });
  it('halation ring: 2t tan θ_c, larger for thicker glass', () => { expect(C.halationRadius(1.5, 1.5141)).toBeCloseTo((2 * 1.5) / Math.sqrt(1.5141 ** 2 - 1), 10); });
});

describe('3D scenes stay in the box and say what they show', () => {
  const T = (v: S9Result) => {
    expect(v.description.length).toBeGreaterThan(40); expect(v.readout.text.length).toBeGreaterThan(0); expect(v.spec.layers.length).toBeGreaterThan(0);
    for (const l of v.spec.layers) {
      if (l.kind === 'curve') for (const p of l.pts) for (const q of p) { expect(Number.isFinite(q)).toBe(true); expect(q).toBeGreaterThanOrEqual(-0.5); expect(q).toBeLessThanOrEqual(1.5); }
      if (l.kind === 'surface') for (const q of l.v) { expect(q).toBeGreaterThanOrEqual(0); expect(q).toBeLessThanOrEqual(1); }
      if (l.kind === 'point') for (const q of l.at) { expect(q).toBeGreaterThanOrEqual(0); expect(q).toBeLessThanOrEqual(1.1); }
    }
  };
  it('pin-hole, aperture, aberrations, distortion', () => {
    for (const D of [0.05, 0.5, 5]) T(B.camPinhole(D, 150, 550));
    for (const N of [1.2, 2.8, 32]) for (const f of [10, 50, 400]) T(B.camAperture(f, N, 3000, 0.1));
    for (const id of ['biconvex', 'plano-out', 'plano-in', 'meniscus']) for (const w of [0, 10, 20]) T(B.camAberrations(id, -12, 30, w, -15));
    T(B.camDistortion((r) => 1 - 0.3 * r * r, -0.3));
  });
  it('colour, long lens, coating, polariser, prisms', () => {
    T(B.camColour([{ nm: 420, single: 98, pair: 100.1 }, { nm: 656, single: 101, pair: 100 }], 100, () => '#fff'));
    for (const d of [0, 30, 63.5, 90, 150]) T(B.camTele(100, -50, d));
    for (const nc of [1.2, 1.434, 1.6]) T(B.camCoating(nc, 1.52, 550));
    for (const p of [0, 53, 85]) for (const a of [0, 90]) T(B.camPolariser(1.333, p, a));
    for (const t of [-12, 0, 12]) { T(B.camPrism(C.PENTA, 1.5141, t, [4, 2])); T(B.camPrism([[0, 0], [1, 0], [0, 1]], 1.5141, t, [])); T(B.camPrism(null, 1.5141, t, [])); }
    expect(B.camPolariser(1.333, brewsterAngle(1, 1.333) / deg, 90).readout.value).toBeCloseTo(0, 10);
  });
  it('shutter, sensor, film', () => {
    for (const k of [0, 1, 3]) for (const s of [0, 1, 2]) T(B.camShutter(k, s, C.recordedWheel));
    for (const N of [1.2, 8, 32]) for (const p of [0.6, 4, 12]) T(B.camSensor(550, N, p, 0.6));
    for (const t of [0.1, 1.5, 4]) { T(B.camFilm(t, 1.5141, false, 0.8)); T(B.camFilm(t, 1.5141, true, 0.8)); }
  });
});
