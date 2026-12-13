/**
 * Seasons from axial tilt (T-C4). Pure model, no React.
 *
 *  - Solar declination on a CIRCULAR orbit: sin δ = sin ε · sin(2π d / Y), with d = days after the March equinox and
 *    Y the orbital period. (Simplification: Earth's orbit is slightly elliptical, so real equinox-to-solstice intervals
 *    are not equal; this model ignores that.)
 *  - Daily-mean top-of-atmosphere insolation: Rose, “Insolation”, eq. 7 (re-used from core/meteorology/sandbox.ts),
 *    with S₀ = 1361 W/m² (NASA GSFC) and the Earth–Sun distance held at its mean.
 *  - Day length from the sunrise hour angle cos h₀ = −tan φ tan δ: N = 24 h · h₀/π (geometric; no refraction,
 *    sun treated as a point).
 *  - Noon solar elevation: 90° − |φ − δ|.
 * Earth's obliquity, orbital period and perihelion/aphelion distances come from the NSSDCA planetary fact sheet
 * (datasets/astronomical/planet-physical.json).
 */
import physical from '@datasets/astronomical/planet-physical.json';
import { dailyInsolation } from '@/core/meteorology/sandbox';

export { dailyInsolation };

/** total solar irradiance at 1 au (W/m², NASA GSFC) — the same value the sandbox uses */
export const S0 = 1361;

export const EARTH = {
  tiltDeg: physical.earth.obliquityDeg,
  yearDays: physical.earth.orbitalPeriodDays,
  perihelionKm: physical.earth.perihelionKm,
  aphelionKm: physical.earth.aphelionKm,
};

/** Ratio of sunlight at perihelion to aphelion (inverse square) — the part this model leaves out. */
export const perihelionAphelionRatio = (periKm = EARTH.perihelionKm, aphKm = EARTH.aphelionKm) => (aphKm / periKm) ** 2;

const R = Math.PI / 180;

/** Solar declination (degrees) on a circular orbit, `days` after the March equinox. */
export function declinationDeg(days: number, tiltDeg: number, yearDays = EARTH.yearDays): number {
  return Math.asin(Math.sin(tiltDeg * R) * Math.sin((2 * Math.PI * days) / yearDays)) / R;
}

/** Sunrise hour angle h₀ (radians, 0…π), clamped for polar night (0) and polar day (π). */
export function sunriseHourAngle(latDeg: number, declDeg: number): number {
  const phi = latDeg * R, del = declDeg * R;
  const c = -Math.tan(phi) * Math.tan(del);
  if (Number.isNaN(c)) return Math.PI / 2; // pole at equinox: horizon-grazing sun, treat as 12 h
  return c <= -1 ? Math.PI : c >= 1 ? 0 : Math.acos(c);
}

/** Hours of daylight (geometric, no refraction). */
export const dayLengthHours = (latDeg: number, declDeg: number) => (24 * sunriseHourAngle(latDeg, declDeg)) / Math.PI;

/** Noon solar elevation (degrees); negative means the sun stays below the horizon at noon. */
export const noonElevationDeg = (latDeg: number, declDeg: number) => 90 - Math.abs(latDeg - declDeg);

/** Daily-mean insolation against latitude, −90…90° in `step` degrees. */
export function insolationProfile(declDeg: number, s0 = S0, step = 2): [number, number][] {
  const out: [number, number][] = [];
  for (let lat = -90; lat <= 90 + 1e-9; lat += step) out.push([lat, dailyInsolation(lat, declDeg, s0)]);
  return out;
}

/** Season name in the given hemisphere for a circular-orbit year (astronomical seasons, equinox/solstice bounded). */
export function astronomicalSeason(days: number, latDeg: number, yearDays = EARTH.yearDays): 'spring' | 'summer' | 'autumn' | 'winter' {
  const q = Math.floor((((days % yearDays) + yearDays) % yearDays) / (yearDays / 4)) % 4;
  const north = ['spring', 'summer', 'autumn', 'winter'] as const;
  const south = ['autumn', 'winter', 'spring', 'summer'] as const;
  return latDeg >= 0 ? north[q] : south[q];
}
