/**
 * Phase 31 simulation models: exact and analytic checks. Each block names the source value it reproduces.
 */
import { describe, expect, it } from 'vitest';
import { CONSTANTS } from '@/core/constants/constants';
import { circularOrbit, staticTimeRate } from '@/core/physics/relativity';
import { circularSpeed, clockRate, microsecondsPerDay, offsetParts } from '@/modes/sim/time/clocksModel';
import { boost, gamma, interval, orderFlips, primedTicks, properTime, separation } from '@/modes/sim/time/spacetimeModel';
import { createUrn, entropyOver_k, equilibriumProbability, expectedLeft, lnChoose, maxEntropyOver_k, stepBackward, stepForward } from '@/modes/sim/time/entropyModel';
import { runTwoProcess, sleepEpisodes, type TwoProcessParams } from '@/modes/sim/time/twoProcessModel';
import { byTarget, cv, indifferencePoint, linearFit } from '@/modes/sim/time/perceptionStats';
import { crossSection, cubeEdges, cubeSquares, cubeVertices, faceCount, perspectiveDrop, rotatePlane } from '@/modes/sim/dimensions/hypercubeModel';
import { electronWavelength, fringeSpacing, intensity, makeSampler, visibility } from '@/modes/sim/dimensions/doubleSlitModel';
import { coherence, dephase, fringeVisibility, pBright, purity, sampleOutcomes, superposed } from '@/modes/sim/dimensions/qubitModel';
import { clarkEvans, evenPattern, meanNearestNeighbour, randomExpectation, randomPattern } from '@/modes/sim/perception/clusteringModel';
import { buildNight, firstREMOnset, minutesIn } from '@/modes/sim/perception/hypnogramModel';

const GM = CONSTANTS.GMearth.value, RE = CONSTANTS.ReEarth.value;

describe('relativistic clocks', () => {
  const ground = { r: RE, v: 0, gm: GM };
  const r = 26_560e3; // ESA Navipedia: GPS semi-major axis 26,560 km
  const gps = { r, v: circularSpeed(GM, r), gm: GM };
  it('reduces to the existing static and circular-orbit rates', () => {
    expect(clockRate(ground)).toBeCloseTo(staticTimeRate(GM, RE)!, 15);
    expect(clockRate(gps)).toBeCloseTo(circularOrbit(GM, r)!.dTauDt, 15);
  });
  it('reproduces the GPS offsets: ≈ +45 µs/day gravity, ≈ −7 µs/day speed, ≈ +38 µs/day net (Pogge, OSU; Navipedia)', () => {
    const parts = offsetParts(gps, ground);
    expect(parts.gravity).toBeGreaterThan(45); expect(parts.gravity).toBeLessThan(46);
    expect(parts.velocity).toBeGreaterThan(-7.3); expect(parts.velocity).toBeLessThan(-7);
    const net = microsecondsPerDay(gps, ground)!;
    expect(net).toBeGreaterThan(38); expect(net).toBeLessThan(39);
    expect(Math.abs(net - (parts.gravity + parts.velocity))).toBeLessThan(0.01);
  });
  it('orbital speed ≈ 3.9 km/s at the GPS radius (Navipedia)', () => expect(circularSpeed(GM, r) / 1000).toBeCloseTo(3.87, 1));
  it('refuses rates inside the horizon or at light speed', () => {
    expect(clockRate({ r: 0.005, v: 0, gm: GM })).toBeNull(); // Earth's r_s ≈ 8.9 mm
    expect(clockRate({ r: RE, v: CONSTANTS.c.value, gm: 0 })).toBeNull();
  });
});

describe('spacetime diagram', () => {
  it('γ(0.6) = 1.25 and the interval is invariant under boosts', () => {
    expect(gamma(0.6)).toBeCloseTo(1.25, 12);
    const a = { t: 0, x: 0 }, b = { t: 3, x: 1.2 };
    for (const beta of [-0.9, -0.3, 0.2, 0.8]) expect(interval(boost(a, beta), boost(b, beta))).toBeCloseTo(interval(a, b), 10);
  });
  it('classifies separations and computes proper time', () => {
    expect(separation({ t: 0, x: 0 }, { t: 2, x: 1 })).toBe('timelike');
    expect(separation({ t: 0, x: 0 }, { t: 1, x: 2 })).toBe('spacelike');
    expect(separation({ t: 0, x: 0 }, { t: 2, x: 2 })).toBe('lightlike');
    expect(properTime({ t: 0, x: 0 }, { t: 5, x: 3 })).toBeCloseTo(4, 12);
    expect(properTime({ t: 0, x: 0 }, { t: 1, x: 3 })).toBeNull();
  });
  it('time order flips only for spacelike pairs', () => {
    expect(orderFlips({ t: 0, x: 0 }, { t: 0.5, x: 2 }, 0.5)).toBe(true);
    for (const beta of [-0.99, 0.99]) expect(orderFlips({ t: 0, x: 0 }, { t: 2, x: 1 }, beta)).toBe(false);
  });
  it('a tick of the moving clock lands at t = γτ on the line x = βt; its "now" line has slope β', () => {
    const { tAxis, xAxis } = primedTicks(0.6, 1);
    expect(tAxis.t).toBeCloseTo(1.25); expect(tAxis.x).toBeCloseTo(0.75);
    expect(boost(xAxis, 0.6).t).toBeCloseTo(0, 12);
  });
});

describe('Ehrenfest urn', () => {
  it('entropy is ln C(N, n), maximal at N/2', () => {
    expect(lnChoose(10, 5)).toBeCloseTo(Math.log(252), 12);
    expect(entropyOver_k(100, 100)).toBe(0);
    expect(maxEntropyOver_k(100)).toBeGreaterThan(entropyOver_k(100, 40));
  });
  it('equilibrium probabilities are Binomial(N, ½) and sum to 1', () => {
    let s = 0; for (let n = 0; n <= 20; n++) s += equilibriumProbability(20, n);
    expect(s).toBeCloseTo(1, 12);
    expect(equilibriumProbability(4, 2)).toBeCloseTo(6 / 16, 12);
  });
  it('relaxes towards N/2 on average and retraces exactly when reversed', () => {
    const N = 200, u = createUrn(N, 7);
    for (let i = 0; i < 2000; i++) stepForward(u);
    expect(Math.abs(u.nLeft - N / 2)).toBeLessThan(40);
    expect(expectedLeft(N, N, 2000)).toBeCloseTo(100, 6);
    while (stepBackward(u)); // undo every move
    expect(u.nLeft).toBe(N); expect(u.t).toBe(0); expect(u.left.every(Boolean)).toBe(true);
  });
});

describe('two-process model', () => {
  // Skeldon & Dijk (2025): χw = 18.2 h, χs = 4.2 h, H0+ = 0.67, H0− = 0.17; with zero circadian amplitude Tsleep 5.8 h, Twake 16.8 h, period 22.6 h
  const flat: TwoProcessParams = { tauRise: 18.2, tauFall: 4.2, upper: 0.67, lower: 0.17, amplitude: 0, phase: 0 };
  it('reproduces the published zero-amplitude check values', () => {
    const eps = sleepEpisodes(runTwoProcess(flat, { hours: 120, t0: 0, S0: 0.17, dt: 0.005 }));
    const sleeps = eps.slice(0, -1).map(([a, b]) => b - a);
    for (const d of sleeps) expect(d).toBeCloseTo(5.8, 1);
    const period = eps[2][0] - eps[1][0];
    expect(period).toBeCloseTo(22.6, 1);
    expect(period - sleeps[1]).toBeCloseTo(16.8, 1);
  });
  it('sleep deprivation pushes S above the upper threshold', () => {
    const run = runTwoProcess({ ...flat, amplitude: 0.12 }, { hours: 30, t0: 7, S0: 0.17, forceAwakeUntil: 28 });
    expect(Math.max(...run.map((p) => p.S - p.H))).toBeGreaterThan(0.05);
  });
});

describe('self-experiment statistics', () => {
  it('fits a line and finds the indifference point of central tendency', () => {
    const f = linearFit([1, 2, 3, 4], [1.5, 2.2, 2.9, 3.6])!;
    expect(f.slope).toBeCloseTo(0.7, 12); expect(f.intercept).toBeCloseTo(0.8, 12); expect(f.r2).toBeCloseTo(1, 12);
    expect(indifferencePoint(f)).toBeCloseTo(0.8 / 0.3, 12);
    expect(linearFit([1, 1], [2, 3])).toBeNull();
  });
  it('groups trials and computes CV', () => {
    const g = byTarget([{ target: 2, value: 1 }, { target: 1, value: 3 }, { target: 2, value: 3 }]);
    expect(g.map((x) => x.target)).toEqual([1, 2]); expect(g[1].mean).toBe(2);
    expect(cv([1, 3])).toBeCloseTo(Math.SQRT2 / 2, 12);
  });
});

describe('hypercube geometry', () => {
  it('4-cube: 16 vertices, 32 edges, 24 squares, 8 cubes (MPIfR Freire page)', () => {
    expect(cubeVertices(4)).toHaveLength(16); expect(cubeEdges(4)).toHaveLength(32); expect(cubeSquares(4)).toHaveLength(24);
    expect([0, 1, 2, 3].map((k) => faceCount(4, k))).toEqual([16, 32, 24, 8]);
    expect(faceCount(3, 2)).toBe(6);
  });
  it('rotations preserve length; perspective scales by d/(d − w)', () => {
    const p = rotatePlane([1, -1, 1, 1], 0, 3, 0.7);
    expect(Math.hypot(...p)).toBeCloseTo(2, 12);
    expect(perspectiveDrop([1, 1, 1, 1], 3)).toEqual([1.5, 1.5, 1.5]);
  });
  it('the middle slice of an axis-aligned 4-cube is a cube; a 3-cube sliced corner-first through its centre is a hexagon', () => {
    const mid = crossSection(cubeVertices(4), 4, 3, 0);
    expect(mid.points).toHaveLength(8); expect(mid.segments).toHaveLength(12);
    // corner-first: slice the 3-cube by x+y+z = 0 → a hexagon (6 points, 6 segments)
    const v = cubeVertices(3).map(([x, y, z]) => [x, y, z, x + y + z]);
    const hex = crossSection(v, 3, 3, 0);
    expect(hex.points).toHaveLength(6); expect(hex.segments).toHaveLength(6);
  });
});

describe('electron double slit', () => {
  it('λ = h/√(2meV): 54 V gives 0.167 nm (York notes quote 0.165 nm); 50 kV ≈ 5.5 pm non-relativistic, 5.36 pm relativistic', () => {
    expect(electronWavelength(54) * 1e9).toBeCloseTo(0.167, 3);
    expect(electronWavelength(50_000) * 1e12).toBeCloseTo(5.48, 1);
    expect(electronWavelength(50_000, true) * 1e12).toBeCloseTo(5.36, 1);
  });
  it('centre is bright, half a fringe away is dark; full which-path marking removes the fringes', () => {
    const g = { lambda: 5e-12, a: 0.2e-6, d: 1e-6, L: 1 };
    const s = fringeSpacing(g);
    expect(intensity(0, g)).toBeCloseTo(1, 12);
    expect(intensity(s / 2, g)).toBeLessThan(1e-6);
    // with full marking only the single-slit envelope remains: no zero half a fringe out
    expect(intensity(s / 2, g, 1) / intensity(0, g, 1)).toBeGreaterThan(0.9);
    expect(visibility(0.25)).toBe(0.75);
  });
  it('sampled detections pile up on bright fringes', () => {
    const g = { lambda: 5e-12, a: 0.2e-6, d: 1e-6, L: 1 }, s = fringeSpacing(g), draw = makeSampler(g, 0, 3 * s, 3);
    let bright = 0, dark = 0;
    for (let i = 0; i < 4000; i++) { const y = draw(); const ph = Math.abs(((y / s) % 1 + 1) % 1); if (ph < 0.15 || ph > 0.85) bright++; else if (ph > 0.35 && ph < 0.65) dark++; }
    expect(bright).toBeGreaterThan(5 * dark);
  });
});

describe('qubit coherence', () => {
  it('equal superposition: visibility 1, purity 1; dephasing lowers both but not the populations', () => {
    const q = superposed();
    expect(fringeVisibility(q)).toBeCloseTo(1, 12); expect(purity(q)).toBeCloseTo(1, 12);
    expect(pBright(q, 0)).toBeCloseTo(1, 12); expect(pBright(q, Math.PI)).toBeCloseTo(0, 12);
    const d = dephase(q, 1, 1);
    expect(coherence(d)).toBeCloseTo(0.5 * Math.exp(-1), 12); expect(d.p).toBe(0.5);
    expect(pBright(dephase(q, 50, 1), 0)).toBeCloseTo(0.5, 10);
  });
  it('Born-rule sampling matches the probability', () => {
    const n = sampleOutcomes(superposed(0.5, 0), Math.PI / 3, 20_000, 5);
    expect(n / 20_000).toBeCloseTo(0.75, 1);
  });
});

describe('clustering illusion', () => {
  it('random patterns give R ≈ 1, jittered grids R > 1', () => {
    const n = 60, E = randomExpectation(n, 150);
    expect(clarkEvans(randomPattern(n, 12345), E.mean)).toBeGreaterThan(0.75);
    expect(clarkEvans(randomPattern(n, 12345), E.mean)).toBeLessThan(1.25);
    expect(clarkEvans(evenPattern(n, 4), E.mean)).toBeGreaterThan(1.3);
    expect(meanNearestNeighbour([[0, 0], [0, 1]])).toBe(1);
  });
});

describe('hypnogram (conceptual)', () => {
  it('follows the sourced pattern: first REM within the first cycle, more REM late, N3 early only, N2 largest', () => {
    const night = buildNight(5, 90);
    const first = firstREMOnset(night)!;
    expect(first).toBeGreaterThan(60); expect(first).toBeLessThanOrEqual(90);
    const rems = night.filter((s) => s.stage === 'REM').map((s) => s.end - s.start);
    expect(rems[rems.length - 1]).toBeGreaterThan(rems[0]);
    const n3 = night.filter((s) => s.stage === 'N3');
    const total = night[night.length - 1].end;
    expect(n3.every((s) => s.start < total / 2)).toBe(true);
    expect(minutesIn(night, 'N2')).toBeGreaterThan(Math.max(minutesIn(night, 'REM'), minutesIn(night, 'N3'), minutesIn(night, 'N1')));
  });
});
