/**
 * day-cycle model (Phase 32, Stage 7, time/body). Pure; reuses the two-process thresholds (../time/twoProcessModel) and
 * the illustrative night (../perception/hypnogramModel) by import.
 *
 * Here the sleeper follows a fixed schedule (asleep from `bed` to `wake`, local clock hours). Process S rises while awake
 * and falls while asleep with the standard time constants; Process C moves the upper (H) and lower (L) thresholds. A
 * body-clock offset `shift` (h) moves Process C against the local clock: C is evaluated with phase φ + shift, which is the
 * jet-lag style case of a body clock still running on the old local time. Because the schedule is fixed, S does not
 * depend on the offset; only the thresholds move. The model's "crossing" is the first moment of scheduled wake at which
 * S reaches H (the model would start sleep there if allowed).
 */
import { lowerThreshold, upperThreshold, type TwoProcessParams } from '../time/twoProcessModel';
import { buildNight, minutesIn, type Segment, type Stage } from '../perception/hypnogramModel';

/** the standard parameters used by the circadian-two-process page (same values, same sources) */
export const STD_PARAMS: TwoProcessParams = { tauRise: 18.2, tauFall: 4.2, upper: 0.67, lower: 0.17, amplitude: 0.12, phase: 10 };

export interface Schedule { bed: number; wake: number; shift: number }
export const DEFAULT_SCHEDULE: Schedule = { bed: 23, wake: 7, shift: 0 };
export interface DayPoint { t: number; day: number; hour: number; S: number; H: number; L: number; asleep: boolean }

const mod24 = (h: number) => ((h % 24) + 24) % 24;
/** true when local hour `h` falls inside the scheduled sleep window [bed, wake) */
export function scheduledAsleep(h: number, s: Pick<Schedule, 'bed' | 'wake'>): boolean {
  const x = mod24(h), b = mod24(s.bed), w = mod24(s.wake);
  if (b === w) return false;
  return b < w ? x >= b && x < w : x >= b || x < w;
}
/** hours of scheduled sleep per day */
export const sleepHours = (s: Pick<Schedule, 'bed' | 'wake'>) => mod24(s.wake - s.bed);

/**
 * Run `days` days from local midnight of day 0 with step `dt` (h), after `warm` days of the same schedule so S starts
 * at its repeating level. Returns one point per step (t = hours since midnight of day 0).
 */
export function runSchedule(p: TwoProcessParams, s: Schedule, days = 3, dt = 0.1, warm = 5): DayPoint[] {
  const shifted = { ...p, phase: p.phase + s.shift };
  const rise = Math.exp(-dt / p.tauRise), fall = Math.exp(-dt / p.tauFall);
  let S = p.lower;
  const stepsPerDay = Math.round(24 / dt);
  for (let k = 0; k < warm * stepsPerDay; k++) S = scheduledAsleep(k * dt, s) ? S * fall : 1 - (1 - S) * rise;
  const out: DayPoint[] = [];
  for (let k = 0; k <= days * stepsPerDay; k++) {
    const t = k * dt, asleep = scheduledAsleep(t, s);
    out.push({ t, day: Math.floor(t / 24 + 1e-9), hour: mod24(t), S, H: upperThreshold(t, shifted), L: lowerThreshold(t, shifted), asleep });
    S = asleep ? S * fall : 1 - (1 - S) * rise;
  }
  return out;
}

export interface DayReading {
  /** local hour (0–24) of the first scheduled-wake moment of day `day` at which S ≥ H; null if S stays below H */
  crossing: number | null;
  /** the same moment in hours since midnight of day 0 */
  crossingT: number | null;
  /** hours since the scheduled wake time at that crossing */
  awakeAtCrossing: number | null;
  /** S − H at bedtime (negative: below the upper threshold, the model is not yet at sleep onset) */
  gapAtBed: number;
  /** S − L at the scheduled wake time (positive: the model has not reached its waking level) */
  gapAtWake: number;
}

/** Readings for day `day` of a run (wake on that day, then the following bedtime). */
export function readDay(run: DayPoint[], s: Schedule, day: number): DayReading {
  const dt = run[1].t - run[0].t;
  const at = (t: number) => run[Math.max(0, Math.min(run.length - 1, Math.round(t / dt)))];
  const wakeT = day * 24 + mod24(s.wake);
  const bedT = wakeT + mod24(s.bed - s.wake);
  let crossing: number | null = null, crossingT: number | null = null, awakeAtCrossing: number | null = null;
  for (let t = wakeT; t <= bedT + 1e-9; t += dt) {
    const pt = at(t);
    if (pt.S >= pt.H) { crossing = pt.hour; crossingT = pt.t; awakeAtCrossing = t - wakeT; break; }
  }
  const b = at(bedT), w = at(wakeT);
  return { crossing, crossingT, awakeAtCrossing, gapAtBed: b.S - b.H, gapAtWake: w.S - w.L };
}

/* -------------------------------------------------------------------------------------------- sleep stages */

export const STAGES: Stage[] = ['Wake', 'N1', 'N2', 'N3', 'REM'];
export interface StagePlacement { night: Segment[]; occurrences: { startHour: number; endHour: number; minutes: number }[]; minutes: number; share: number; total: number }
/**
 * Place the illustrative night (buildNight) on the clock starting at bedtime and pick out one stage. Hours are local
 * clock hours and may run past 24 (the ring wraps them).
 */
export function placeStage(stage: Stage, bed: number, cycles = 5, cycleMin = 90): StagePlacement {
  const night = buildNight(cycles, cycleMin);
  const total = night.length ? night[night.length - 1].end : 0;
  const occurrences = night.filter((x) => x.stage === stage).map((x) => ({ startHour: bed + x.start / 60, endHour: bed + x.end / 60, minutes: x.end - x.start }));
  const minutes = minutesIn(night, stage);
  return { night, occurrences, minutes, share: total ? minutes / total : 0, total };
}

/** ring geometry: local hour → angle (0 h at the top, clockwise seen from above) */
export const hourAngle = (h: number) => (mod24(h) / 24) * 2 * Math.PI;
export const fmtHour = (h: number) => { const m = Math.round(mod24(h) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

export const DAYS = 3;
export const STAGE_COLOUR: Record<Stage, string> = { Wake: '#f2d35a', N1: '#9ad0f2', N2: '#5aa7f2', N3: '#3a5ac8', REM: '#f27aa8' };
/** what both renderers draw */
export interface DayDrawProps { run: DayPoint[]; reading: DayReading; day: number; placement: StagePlacement; stage: Stage; now: number }
