/**
 * clock-chain model (Phase 32, Stage 7, time/keeping). Pure and deterministic; no React.
 *
 *  second    counting an oscillator: the SI second is 9 192 631 770 periods of the caesium-133 hyperfine radiation
 *            (stated on the concept page atomic-clocks-and-the-si-second). A counter that rolls over at that number
 *            emits one pulse per second.
 *  utc       three time scales around one leap-second boundary. TAI − UTC = 37 s from 1 January 2017 is stated on the
 *            concept page coordinated-universal-time. Everything else here (the 36 s before the inserted second, the
 *            hypothetical negative leap second, the GPS-style offset) is the mechanism's arithmetic with labelled
 *            illustrative numbers.
 *  gps       the satellite clock correction from ../time/clocksModel (not edited here).
 *  calendar  Julian Day Numbers: Fliegel & Van Flandern (1968) integer algorithms, as given by Meeus, for the proleptic
 *            Gregorian and the Julian calendars. JDN is the Julian Date at noon of that civil day.
 *  tick      pendulum period T = 2π√(L/g) (small swings) and a binary divider chain 2^15 Hz → 1 Hz.
 */
import { CONSTANTS } from '@/core/constants/constants';
import { SECONDS_PER_DAY, circularSpeed, microsecondsPerDay, offsetParts, type ClockPlace } from '../time/clocksModel';

/* ----------------------------------------------------------------------------------------------- second */

/** SI definition: caesium-133 hyperfine transition frequency, exactly (Hz) */
export const CS_HZ = 9_192_631_770;

export interface CountState { cycles: number; seconds: number; inSecond: number; toNext: number }
/** Count whole cycles after `t` seconds of an oscillator at `hz`, and split the count into displayed seconds. */
export function countCycles(t: number, hz = CS_HZ): CountState {
  const cycles = Math.floor(Math.max(0, t) * hz + 1e-6);
  const seconds = Math.floor(cycles / hz);
  const inSecond = cycles - seconds * hz;
  return { cycles, seconds, inSecond, toNext: hz - inSecond };
}
/** the decimal digits of a counter of `width` wheels (most significant first) */
export const counterDigits = (n: number, width = 10): number[] => String(Math.floor(n)).padStart(width, '0').slice(-width).split('').map(Number);

/* ----------------------------------------------------------------------------------------------- utc */

/** TAI − UTC from 1 January 2017 (concept page coordinated-universal-time) */
export const TAI_MINUS_UTC_2017 = 37;
/** illustrative: a GPS-style scale is set once at its start and then never adds leap seconds; this fixed TAI − GPS value is illustrative, not from a source on this site */
export const ILLUSTRATIVE_TAI_MINUS_GPS = 19;

export type LeapSign = 'positive' | 'negative';
export interface ScaleReadings {
  /** seconds of TAI relative to the instant the new offset starts */
  s: number;
  /** the UTC clock label at that instant, "23:59:60.4" style */
  utc: string;
  /** true while UTC shows the inserted second (positive) */
  inLeap: boolean;
  taiMinusUtc: number;
  gpsMinusUtc: number;
  /** TAI and GPS labels, as seconds past the same minute (offsets applied) */
  tai: string;
  gps: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** "hh:mm:ss.f" for a time of day in seconds (0 ≤ x < 86 401) */
export function hms(x: number): string {
  const whole = Math.floor(x + 1e-9), f = Math.floor((x - whole) * 10 + 1e-6);
  const h = Math.floor(whole / 3600), m = Math.floor((whole % 3600) / 60), sec = whole % 60;
  return `${pad(h)}:${pad(m)}:${pad(sec)}.${f}`;
}

/**
 * Read the three scales at TAI instant `s` (seconds; 0 = the instant the new offset starts, i.e. UTC 00:00:00 of the new
 * day). Positive leap second: `after` = 37 s and UTC shows 23:59:60 during the last second before 0, so the offset before
 * is 36 s (the model's arithmetic). Negative (hypothetical, illustrative): UTC skips 23:59:59, from 37 s down to 36 s.
 */
export function readScales(s0: number, sign: LeapSign): ScaleReadings {
  const s = Math.round(s0 * 1e6) / 1e6; // slider steps of 0.1 arrive with float noise; −1e-16 is the boundary itself
  const after = sign === 'positive' ? TAI_MINUS_UTC_2017 : TAI_MINUS_UTC_2017 - 1;
  const before = sign === 'positive' ? after - 1 : after + 1;
  let utc: string, inLeap = false;
  const off = s >= 0 ? after : before;
  if (s >= 0) utc = hms(s % 86_400);
  else if (sign === 'positive' && s >= -1) { inLeap = true; utc = `23:59:60.${Math.floor((s + 1) * 10 + 1e-6)}`; }
  else if (sign === 'positive') utc = hms(86_400 + s + 1);
  else utc = hms(86_400 + s - 1); // 23:59:59 is never shown
  const day = (x: number) => ((x % 86_400) + 86_400) % 86_400;
  // TAI and GPS labels: the same instant on scales that never jump (shown as time of day of the same calendar day)
  const taiLabel = hms(day(s + after));
  const gpsLabel = hms(day(s + after - ILLUSTRATIVE_TAI_MINUS_GPS));
  return { s, utc, inLeap, taiMinusUtc: off, gpsMinusUtc: off - ILLUSTRATIVE_TAI_MINUS_GPS, tai: taiLabel, gps: gpsLabel };
}

/* ----------------------------------------------------------------------------------------------- gps */

/** semi-major axis used for the GPS reference orbit in the phase 32 checks (IS-GPS-200 A_REF), m */
export const GPS_A = 26_559_710;
export interface GpsTerms { gravity: number; motion: number; total: number; exactBoth: number; fraction: number }
/**
 * Satellite-minus-ground clock offset in µs/day with each term switched on or off. Both on: the exact rate from
 * clocksModel. One alone: its weak-field part. The fraction is the rate change that would cancel the total.
 */
export function gpsTerms(gravityOn: boolean, motionOn: boolean, r = GPS_A): GpsTerms {
  const gm = CONSTANTS.GMearth.value, re = CONSTANTS.ReEarth.value;
  const sat: ClockPlace = { r, v: circularSpeed(gm, r), gm }, ground: ClockPlace = { r: re, v: 0, gm };
  const parts = offsetParts(sat, ground);
  const exactBoth = microsecondsPerDay(sat, ground)!;
  const g = gravityOn ? parts.gravity : 0, m = motionOn ? parts.velocity : 0;
  const total = gravityOn && motionOn ? exactBoth : g + m;
  return { gravity: parts.gravity, motion: parts.velocity, total, exactBoth, fraction: -total / (SECONDS_PER_DAY * 1e6) };
}
/** metres light travels in `us` microseconds (the model's arithmetic of c·Δt) */
export const lightMetres = (us: number) => CONSTANTS.c.value * us * 1e-6;

/* ----------------------------------------------------------------------------------------------- calendar */

export interface YMD { y: number; m: number; d: number }
const fdiv = (a: number, b: number) => Math.floor(a / b);

/** proleptic Gregorian date → Julian Day Number (astronomical years: 1 BCE = 0) */
export function gregorianToJdn({ y, m, d }: YMD): number {
  const a = fdiv(14 - m, 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + fdiv(153 * mm + 2, 5) + 365 * yy + fdiv(yy, 4) - fdiv(yy, 100) + fdiv(yy, 400) - 32045;
}
/** Julian-calendar date → Julian Day Number */
export function julianToJdn({ y, m, d }: YMD): number {
  const a = fdiv(14 - m, 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
  return d + fdiv(153 * mm + 2, 5) + 365 * yy + fdiv(yy, 4) - 32083;
}
function fromParts(b: number, c: number): YMD {
  const d = fdiv(4 * c + 3, 1461), e = c - fdiv(1461 * d, 4), m = fdiv(5 * e + 2, 153);
  return { d: e - fdiv(153 * m + 2, 5) + 1, m: m + 3 - 12 * fdiv(m, 10), y: 100 * b + d - 4800 + fdiv(m, 10) };
}
/** Julian Day Number → proleptic Gregorian date */
export function jdnToGregorian(jdn: number): YMD {
  const a = jdn + 32044, b = fdiv(4 * a + 3, 146097), c = a - fdiv(146097 * b, 4);
  return fromParts(b, c);
}
/** Julian Day Number → Julian-calendar date */
export const jdnToJulian = (jdn: number): YMD => fromParts(0, jdn + 32082);

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
/** 0 = Sunday … 6 = Saturday */
export const weekday = (jdn: number) => (((jdn + 1) % 7) + 7) % 7;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const isGregorianLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const isJulianLeap = (y: number) => ((y % 4) + 4) % 4 === 0;
export function daysInMonth(y: number, m: number, cal: 'gregorian' | 'julian'): number {
  if (m === 2) return (cal === 'gregorian' ? isGregorianLeap(y) : isJulianLeap(y)) ? 29 : 28;
  return [4, 6, 9, 11].includes(m) ? 30 : 31;
}
/** "15 October 1582" (astronomical year; years ≤ 0 also shown as BCE) */
export function fmtDate({ y, m, d }: YMD): string {
  return `${d} ${MONTHS[m - 1]} ${y}${y <= 0 ? ` (${1 - y} BCE)` : ''}`;
}
/** Gregorian minus Julian date difference in days for the same JDN (10 in 1582, 13 since 1900) */
export function calendarGap(jdn: number): number {
  return julianToJdn(jdnToGregorian(jdn)) - jdn;
}
/** JDN range the pages allow (4713 BCE … 9999 CE, Gregorian) */
export const JDN_MIN = 0, JDN_MAX = gregorianToJdn({ y: 9999, m: 12, d: 31 });

/* ----------------------------------------------------------------------------------------------- tick */

/** standard acceleration of gravity g_n (CGPM conventional value, also listed by CODATA), m s⁻² */
export const G_N = 9.80665;
/** small-swing pendulum period T = 2π√(L/g), s */
export const pendulumPeriod = (L: number, g = G_N) => 2 * Math.PI * Math.sqrt(L / g);
/** length whose half-period (one swing, one escapement tick) is `tick` seconds: L = g (tick/π)² */
export const lengthForTick = (tick = 1, g = G_N) => g * (tick / Math.PI) ** 2;
/**
 * A gear train built to advance the seconds hand 1 s per swing. With a pendulum of length L each swing lasts T/2, so the
 * dial gains (positive) or loses this many seconds per real day.
 */
export const dialGainPerDay = (L: number, g = G_N) => SECONDS_PER_DAY * (1 / (pendulumPeriod(L, g) / 2) - 1);

/** illustrative quartz timebase: a 2^15 Hz crystal (a common design; the concept page does not state the frequency) */
export const QUARTZ_HZ = 2 ** 15;
export const DIVIDER_STAGES = 15;
/** frequency after `k` halving stages */
export const dividerHz = (k: number, f0 = QUARTZ_HZ) => f0 / 2 ** Math.max(0, Math.min(DIVIDER_STAGES, k));

/** the path of one tick, step by step */
export const PENDULUM_STEPS = ['Swing', 'Escapement releases one tooth', 'Escape wheel turns', 'Gear train', 'Seconds hand moves'] as const;
export const QUARTZ_STEPS = ['Crystal oscillates', 'Divider chain (15 halvings)', 'One pulse per second', 'Stepper motor', 'Seconds hand moves'] as const;
