import { describe, expect, it } from 'vitest';
import {
  geostrophicSpeed, coriolisParam, inertialPeriod, balancedVelocity, crossIsobarAngle, stepParcel, pgfVector,
  RHO_SEA_LEVEL, angleToIsobars, type Parcel,
} from '@/modes/sim/atmosphere/geostrophic';
import { OMEGA } from '@/core/meteorology/motion';
import {
  declinationDeg, dayLengthHours, noonElevationDeg, dailyInsolation, insolationProfile, S0, EARTH, astronomicalSeason,
  perihelionAphelionRatio,
} from '@/modes/sim/atmosphere/seasons';
import {
  frontsAt, occlusionTime, surfaceAirMass, frontSurfaceHeight, warmAirBase, cloudAt, observerPhase, timeForPhase,
  DEFAULT_FRONTS, PHASE_ORDER, CUMULIFORM_BAND, STRATIFORM_EXTENT,
} from '@/modes/sim/atmosphere/fronts';
import { R_DRY, zonalWind, thermalWindShear, meridionalGradient, windProfile, thickness, jetCore, type JetParams } from '@/modes/sim/atmosphere/jetstream';
import { SPECS } from '@/modes/sim/atmosphere/specs';
import { SOURCES } from '@/shared/sources/sources';

const run = (p: Parcel, gx: number, gy: number, f: number, k: number, t: number, n: number) => {
  let q = p; const dt = t / n;
  for (let i = 0; i < n; i++) q = stepParcel(q, gx, gy, f, k, dt);
  return q;
};

describe('geostrophic wind', () => {
  it('V_g = |∇p|/(ρ f)', () => {
    const dp = 400, dn = 200e3, rho = 1.2, lat = 45;
    const f = 2 * OMEGA * Math.sin(Math.PI / 4);
    expect(geostrophicSpeed(dp, dn, rho, lat)).toBeCloseTo(dp / dn / (rho * f), 10);
    expect(geostrophicSpeed(dp, dn, rho, -lat)).toBeCloseTo(geostrophicSpeed(dp, dn, rho, lat), 10);
    expect(geostrophicSpeed(dp, dn, rho, 0)).toBe(Infinity);
    // halving the isobar spacing doubles the wind
    expect(geostrophicSpeed(dp, dn / 2, rho, lat) / geostrophicSpeed(dp, dn, rho, lat)).toBeCloseTo(2, 10);
  });

  it('balanced (k = 0) wind is parallel to isobars with low pressure on the left in the north, right in the south', () => {
    const [gx, gy] = pgfVector(400, 200e3, RHO_SEA_LEVEL); // toward low pressure = +y
    const fN = coriolisParam(45), fS = coriolisParam(-45);
    const [uN, vN] = balancedVelocity(gx, gy, fN, 0);
    const [uS, vS] = balancedVelocity(gx, gy, fS, 0);
    expect(vN).toBeCloseTo(0, 12); expect(vS).toBeCloseTo(0, 12);
    expect(uN).toBeGreaterThan(0); // eastward: low (north) on the left
    expect(uS).toBeLessThan(0);    // westward: low (north) on the right
    expect(Math.abs(uN)).toBeCloseTo(geostrophicSpeed(400, 200e3, RHO_SEA_LEVEL, 45), 9);
  });

  it('a parcel released from rest oscillates about the geostrophic wind: its mean over one inertial period equals V_g', () => {
    const lat = 45, f = coriolisParam(lat), [gx, gy] = pgfVector(400, 200e3, 1.2);
    const T = inertialPeriod(lat), Vg = geostrophicSpeed(400, 200e3, 1.2, lat);
    const end = run({ x: 0, y: 0, u: 0, v: 0 }, gx, gy, f, 0, T, 500);
    expect(end.x / T).toBeCloseTo(Vg, 6);          // mean eastward speed = V_g
    expect(end.y).toBeCloseTo(0, 3);                // back on its starting isobar
    expect(end.u).toBeCloseTo(0, 6); expect(end.v).toBeCloseTo(0, 6); // back at rest
    // maximum northward drift is 2G/f² at half a period (analytic y = (G/f²)(1 − cos ft))
    const half = run({ x: 0, y: 0, u: 0, v: 0 }, gx, gy, f, 0, T / 2, 250);
    expect(half.y).toBeCloseTo((2 * gy) / (f * f), 3);
  });

  it('stepping is exact: one big step equals many small steps', () => {
    const f = coriolisParam(30), [gx, gy] = pgfVector(300, 150e3, 1.0);
    const a = run({ x: 0, y: 0, u: 3, v: -2 }, gx, gy, f, 2e-5, 20000, 1);
    const b = run({ x: 0, y: 0, u: 3, v: -2 }, gx, gy, f, 2e-5, 20000, 1000);
    expect(a.x).toBeCloseTo(b.x, 4); expect(a.y).toBeCloseTo(b.y, 4); expect(a.u).toBeCloseTo(b.u, 9);
  });

  it('with friction the steady wind crosses isobars toward low pressure at atan(k/f) and is slower than V_g', () => {
    const lat = 45, f = coriolisParam(lat), k = f / 2, [gx, gy] = pgfVector(400, 200e3, 1.2);
    const end = run({ x: 0, y: 0, u: 0, v: 0 }, gx, gy, f, k, 30 * inertialPeriod(lat), 300);
    const [ub, vb] = balancedVelocity(gx, gy, f, k);
    expect(end.u).toBeCloseTo(ub, 6); expect(end.v).toBeCloseTo(vb, 6);
    expect(angleToIsobars(end.u, end.v)).toBeCloseTo(crossIsobarAngle(f, k), 6);
    expect(crossIsobarAngle(f, k)).toBeCloseTo((Math.atan(0.5) * 180) / Math.PI, 9);
    expect(end.v).toBeGreaterThan(0); // toward low
    expect(Math.hypot(end.u, end.v)).toBeLessThan(geostrophicSpeed(400, 200e3, 1.2, lat));
  });
});

describe('seasons', () => {
  const tilt = EARTH.tiltDeg, Y = EARTH.yearDays;
  it('uses the NSSDCA fact-sheet values', () => {
    expect(tilt).toBe(23.4); expect(Y).toBe(365.2);
    expect(perihelionAphelionRatio()).toBeCloseTo((152_100_000 / 147_100_000) ** 2, 12);
  });
  it('declination: 0 at equinoxes, ±tilt at solstices, always 0 without tilt', () => {
    expect(declinationDeg(0, tilt)).toBeCloseTo(0, 10);
    expect(declinationDeg(Y / 4, tilt)).toBeCloseTo(tilt, 10);
    expect(declinationDeg(Y / 2, tilt)).toBeCloseTo(0, 10);
    expect(declinationDeg((3 * Y) / 4, tilt)).toBeCloseTo(-tilt, 10);
    for (const d of [10, 100, 200, 300]) expect(declinationDeg(d, 0)).toBeCloseTo(0, 12);
  });
  it('day length: 12 h everywhere at equinox; 24 h / 0 h at the polar circles at solstice', () => {
    for (const lat of [-80, -45, 0, 30, 60, 80]) expect(dayLengthHours(lat, 0)).toBeCloseTo(12, 9);
    expect(dayLengthHours(90 - tilt, tilt)).toBeCloseTo(24, 6);
    expect(dayLengthHours(-(90 - tilt), tilt)).toBeCloseTo(0, 6);
    expect(dayLengthHours(0, tilt)).toBeCloseTo(12, 9);
    expect(dayLengthHours(50, tilt) + dayLengthHours(50, -tilt)).toBeCloseTo(24, 9); // symmetry
  });
  it('noon elevation: 90° at the subsolar latitude', () => {
    expect(noonElevationDeg(tilt, tilt)).toBe(90);
    expect(noonElevationDeg(0, 0)).toBe(90);
    expect(noonElevationDeg(90, 0)).toBe(0);
  });
  it('insolation: S₀/π at the equator at equinox, S₀ sin δ at the pole in polar day', () => {
    expect(dailyInsolation(0, 0, S0)).toBeCloseTo(S0 / Math.PI, 9);
    expect(dailyInsolation(90, tilt, S0)).toBeCloseTo(S0 * Math.sin((tilt * Math.PI) / 180), 6);
    expect(dailyInsolation(-90, tilt, S0)).toBe(0);
    // at June solstice the North Pole receives more daily-mean sunlight than the equator (long polar day)
    expect(dailyInsolation(90, tilt, S0)).toBeGreaterThan(dailyInsolation(0, tilt, S0));
    const prof = insolationProfile(0);
    expect(prof[0][0]).toBe(-90); expect(prof[prof.length - 1][0]).toBe(90);
  });
  it('hemispheres have opposite seasons', () => {
    expect(astronomicalSeason(Y / 4 + 1, 45)).toBe('summer');
    expect(astronomicalSeason(Y / 4 + 1, -45)).toBe('winter');
  });
});

describe('weather fronts (qualitative)', () => {
  const p = DEFAULT_FRONTS;
  it('the cold-front surface is steeper than the warm-front surface; the cold front moves faster', () => {
    expect(p.slopeCold).toBeGreaterThan(p.slopeWarm);
    expect(p.vc).toBeGreaterThan(p.vw);
  });
  it('cold air behind, warm air in the warm sector, cool air ahead', () => {
    const s = frontsAt(0);
    expect(surfaceAirMass(s.xc - 1, s)).toBe('cold');
    expect(surfaceAirMass((s.xc + s.xw) / 2, s)).toBe('warm');
    expect(surfaceAirMass(s.xw + 1, s)).toBe('cool');
    expect(warmAirBase((s.xc + s.xw) / 2, s)).toBe(0);
    expect(frontSurfaceHeight(s.xc - 2, s).cold).toBeGreaterThan(frontSurfaceHeight(s.xw + 2, s).cool);
  });
  it('stratiform cloud ahead of the warm front is broad; the cumuliform band at the cold front is narrow', () => {
    expect(STRATIFORM_EXTENT).toBeGreaterThan(CUMULIFORM_BAND.ahead + CUMULIFORM_BAND.behind);
    const s = frontsAt(0);
    expect(cloudAt(s.xw + 10, s)).toBe('stratiform');
    expect(cloudAt(s.xc + 1, s)).toBe('cumuliform');
    expect(cloudAt((s.xc + s.xw) / 2, s)).toBe('none');
  });
  it('a fixed observer meets the phases in the textbook order', () => {
    const xObs = 70;
    const times = PHASE_ORDER.map((ph) => timeForPhase(ph, xObs));
    times.forEach((t, i) => {
      expect(t).not.toBeNull();
      expect(observerPhase(xObs, frontsAt(t!))).toBe(PHASE_ORDER[i]);
      if (i > 0) expect(t!).toBeGreaterThan(times[i - 1]!);
    });
  });
  it('the cold front catches the warm front: occlusion lifts the warm air off the ground', () => {
    const tOcc = occlusionTime();
    expect(tOcc).toBeCloseTo((p.xw0 - p.xc0) / (p.vc - p.vw), 12);
    const before = frontsAt(tOcc - 0.1), after = frontsAt(tOcc + 2);
    expect(before.occluded).toBe(false); expect(after.occluded).toBe(true);
    for (let x = 0; x <= 120; x += 5) {
      expect(surfaceAirMass(x, after)).not.toBe('warm');
      expect(warmAirBase(x, after)).toBeGreaterThan(0);
    }
    expect(occlusionTime({ ...p, vc: p.vw })).toBe(Infinity);
  });
});

describe('jet stream / thermal wind (qualitative)', () => {
  const base: JetParams = { deltaT: 40, widthM: 4e6, latDeg: 45, p0: 100000, pTrop: 25000, reversal: 0.5, u0: 0 };
  it('R_d is the USSA 1976 dry-air gas constant', () => { expect(R_DRY).toBeCloseTo(8.31432 / 0.0289644, 10); });
  it('u(p) = u₀ − (R_d/f)(∂T/∂y) ln(p₀/p) in the troposphere', () => {
    const f = coriolisParam(45), dTdy = -40 / 4e6;
    for (const p of [90000, 50000, 30000, 25000]) expect(zonalWind(p, base)).toBeCloseTo(-(R_DRY / f) * dTdy * Math.log(1e5 / p), 9);
  });
  it('colder poles give westerlies increasing with height in BOTH hemispheres', () => {
    const n = zonalWind(30000, base), s = zonalWind(30000, { ...base, latDeg: -45 });
    expect(n).toBeGreaterThan(0); expect(s).toBeCloseTo(n, 9);
    expect(meridionalGradient(40, 4e6, 45)).toBeLessThan(0); expect(meridionalGradient(40, 4e6, -45)).toBeGreaterThan(0);
  });
  it('shear scales with the temperature contrast and vanishes without it', () => {
    expect(zonalWind(30000, { ...base, deltaT: 80 }) / zonalWind(30000, base)).toBeCloseTo(2, 10);
    expect(zonalWind(30000, { ...base, deltaT: 0 })).toBeCloseTo(0, 12);
    expect(Number.isNaN(thermalWindShear(-1e-5, 0))).toBe(true);
  });
  it('with a reversed stratospheric gradient the maximum wind sits at the tropopause', () => {
    const core = jetCore(windProfile(base, 10000, 300));
    expect(core.p).toBeGreaterThan(24000); expect(core.p).toBeLessThan(26000);
    const flat = windProfile({ ...base, reversal: 0 }, 10000);
    expect(flat[flat.length - 1].u).toBeCloseTo(zonalWind(25000, base), 9);
  });
  it('hypsometric equation: the warm column is thicker', () => {
    expect(thickness(280, 1e5, 5e4)).toBeGreaterThan(thickness(250, 1e5, 5e4));
    expect(thickness(250, 1e5, 5e4)).toBeCloseTo((R_DRY * 250 / 9.80665) * Math.log(2), 9);
  });
});

describe('atmosphere specs', () => {
  const ids = new Set(SOURCES.map((s) => s.id));
  it('has the four slugs with valid sources and the not-a-forecast label', () => {
    expect(SPECS.map((s) => s.slug).sort()).toEqual(['geostrophic-wind', 'jet-stream', 'seasons', 'weather-front']);
    for (const s of SPECS) {
      for (const id of s.sources) expect(ids.has(id), `${s.slug}: ${id}`).toBe(true);
      expect(s.limitations.some((l) => /educational demonstration, not a forecast/i.test(l))).toBe(true);
      expect(typeof s.load).toBe('function');
      expect(s.discipline).toBe('atmosphere');
    }
    expect(SPECS.find((s) => s.slug === 'weather-front')!.fidelity).toBe('qualitative');
    expect(SPECS.find((s) => s.slug === 'jet-stream')!.fidelity).toBe('qualitative');
  });
});

describe('atmosphere views render (server-side smoke test)', () => {
  it('each view renders an accessible image with the not-a-forecast note', async () => {
    const { createElement } = await import('react');
    const { renderToString } = await import('react-dom/server');
    for (const s of SPECS) {
      const mod = await s.load!();
      const html = renderToString(createElement(mod.default));
      expect(html, s.slug).toMatch(/role="img"/);
      expect(html, s.slug).toMatch(/aria-label="[^"]{20,}"/);
      expect(html, s.slug).toMatch(/not a forecast/i);
    }
  });
});
