/**
 * Phase 32 (Cosmic, Stage 8): baseline vs one changed condition, both integrated by the sandbox's own Newtonian
 * N-body integrator (nbody.ts, Yoshida 4th order, fixed step, inelastic mergers).
 *
 * One change only:
 *   mass   – one body's mass × k (velocities unchanged)
 *   speed  – the subject's starting speed relative to the centre body × k (direction unchanged)
 *   remove – one body (not the subject) taken out before the start; nothing else moves
 * No re-centring after the change, so both runs start from the same positions. Distances and the orbit period are
 * measured from the centre body (the Sun) when it is present in that run, otherwise from the fixed point where it
 * started (the binary scenario: the fixed starting barycentre).
 *
 * Pure TypeScript: no DOM, no storage.
 */
import { stateToElements } from '@/core/mathematics/kepler';
import { PRESETS, fromEphemeris } from './presets';
import { G_KM, cloneState, step, suggestDt, type SimState } from './nbody';
import { getScenario, type ScenarioInfo } from './compareScenarios';

export const AU_KM = 149_597_870.7;
export const DAY = 86400;
export const YEAR_D = 365.25;
/** fixed epoch so that a shared address always gives the same run: J2000.0 (2000-01-01 12:00 TT) */
export const COMPARE_EPOCH_JD = 2451545.0;
export const SAMPLES = 360;
export const MAX_STEPS = 250_000;

export type ChangeKind = 'mass' | 'speed' | 'remove';
export interface Change { kind: ChangeKind; on: string; k: number }
export const MASS_FACTORS = [0.1, 0.5, 2, 10, 100, 1000] as const;
export const SPEED_MIN = 0.05, SPEED_MAX = 2;

export function buildScenario(sc: ScenarioInfo): SimState {
  if (sc.id === 'binary') return PRESETS.find((p) => p.id === 'binary')!.build(COMPARE_EPOCH_JD);
  return { t: 0, bodies: fromEphemeris(sc.bodies, COMPARE_EPOCH_JD), dissipated: 0, events: [] };
}

/** keep a change inside what the scenario allows */
export function normaliseChange(sc: ScenarioInfo, c: Partial<Change>): Change {
  const kind: ChangeKind = c.kind === 'mass' || c.kind === 'remove' ? c.kind : 'speed';
  if (kind === 'speed') {
    const k = Number.isFinite(c.k) ? Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(c.k! * 100) / 100)) : 1.2;
    return { kind, on: sc.subject, k };
  }
  if (kind === 'mass') {
    const on = c.on && sc.bodies.includes(c.on) ? c.on : sc.subject;
    const k = (MASS_FACTORS as readonly number[]).includes(c.k as number) ? (c.k as number) : 10;
    return { kind, on, k };
  }
  const others = sc.bodies.filter((b) => b !== sc.subject);
  return { kind, on: c.on && others.includes(c.on) ? c.on : others[others.length - 1], k: 1 };
}

/** the changed copy of the starting state */
export function applyChange(s0: SimState, sc: ScenarioInfo, c: Change): SimState {
  const s = cloneState(s0);
  if (c.kind === 'remove') { s.bodies = s.bodies.filter((b) => b.id !== c.on); return s; }
  const b = s.bodies.find((x) => x.id === c.on);
  if (!b) return s;
  if (c.kind === 'mass') { b.mass *= c.k; return s; }
  const ctr = sc.centre ? s.bodies.find((x) => x.id === sc.centre) : null;
  const vc = ctr && ctr !== b ? ctr.v : [0, 0, 0];
  b.v = b.v.map((v, k) => vc[k] + c.k * (v - vc[k]));
  return s;
}

/** two-body (osculating) elements of the subject about the centre at the start; null when either is missing */
export function keplerAtStart(s: SimState, sc: ScenarioInfo) {
  const sub = s.bodies.find((b) => b.id === sc.subject);
  let mu: number, r: number[], v: number[];
  if (!sub) return null;
  if (sc.centre) {
    const ctr = s.bodies.find((b) => b.id === sc.centre);
    if (!ctr) return null;
    mu = G_KM * (ctr.mass + sub.mass);
    r = sub.x.map((x, k) => x - ctr.x[k]); v = sub.v.map((x, k) => x - ctr.v[k]);
  } else {
    // around everything else, treated as one mass at its centre of mass
    const rest = s.bodies.filter((b) => b.id !== sc.subject);
    if (!rest.length) return null;
    const M = rest.reduce((t, b) => t + b.mass, 0);
    const xc = [0, 1, 2].map((k) => rest.reduce((t, b) => t + b.mass * b.x[k], 0) / M);
    const vcm = [0, 1, 2].map((k) => rest.reduce((t, b) => t + b.mass * b.v[k], 0) / M);
    mu = G_KM * (M + sub.mass);
    r = sub.x.map((x, k) => x - xc[k]); v = sub.v.map((x, k) => x - vcm[k]);
  }
  return { ...stateToElements(r as [number, number, number], v as [number, number, number], mu), mu };
}

export type Outcome = 'bound' | 'unbound' | 'collision';
export interface RunResult {
  /** sample times (days) */
  tDays: number[];
  /** body id → sampled positions [x, y, z] in au relative to the reference point; null once the body is gone */
  paths: Record<string, ([number, number, number] | null)[]>;
  names: Record<string, string>;
  colors: Record<string, string>;
  /** subject distance from the reference, au, per sample (null after a collision) */
  dist: (number | null)[];
  minAu: number; maxAu: number;
  /** first full turn of the subject around the reference, measured in the run (days); null if none */
  periodDays: number | null;
  /** two-body estimate from the starting state (days); null when unbound or without a centre */
  keplerDays: number | null;
  outcome: Outcome;
  /** what happened, in words built from the numbers */
  outcomeText: string;
  collision: { withName: string; tDays: number } | null;
  /** is the centre body present in this run */
  hasCentre: boolean;
  relEnergyError: number;
}

const energy = (s: SimState) => {
  let K = 0, U = 0;
  const bs = s.bodies;
  for (let i = 0; i < bs.length; i++) {
    K += 0.5 * bs[i].mass * (bs[i].v[0] ** 2 + bs[i].v[1] ** 2 + bs[i].v[2] ** 2);
    for (let j = i + 1; j < bs.length; j++) U -= (G_KM * bs[i].mass * bs[j].mass) / Math.hypot(bs[i].x[0] - bs[j].x[0], bs[i].x[1] - bs[j].x[1], bs[i].x[2] - bs[j].x[2]);
  }
  return K + U;
};

/** one fixed step small enough for both runs, and a horizon long enough to show at least two of the slower orbit */
export function planRuns(base: SimState, changed: SimState, sc: ScenarioInfo): { dt: number; horizon: number; steps: number } {
  const kb = keplerAtStart(base, sc), kc = keplerAtStart(changed, sc);
  const P0 = kb?.period ?? 365.25 * DAY;
  const P1 = kc?.period ?? null;
  const horizon = 2.2 * Math.max(P0, P1 !== null ? Math.min(P1, 6 * P0) : P0);
  let dt = Math.min(suggestDt(base.bodies, 0.0015), changed.bodies.length > 1 ? suggestDt(changed.bodies, 0.0015) : Infinity);
  // a plunging changed orbit needs a finer step near its closest approach
  for (const el of [kb, kc]) {
    if (!el) continue;
    if (el.rPeri > 0) dt = Math.min(dt, 0.015 * Math.sqrt(el.rPeri ** 3 / el.mu));
  }
  if (!Number.isFinite(dt) || dt <= 0) dt = DAY;
  let steps = Math.ceil(horizon / dt);
  if (steps > MAX_STEPS) { steps = MAX_STEPS; dt = horizon / steps; }
  return { dt, horizon, steps };
}

export function simulate(s0: SimState, sc: ScenarioInfo, dt: number, steps: number, fixedRef: number[]): RunResult {
  const s = cloneState(s0);
  const names: Record<string, string> = {}, colors: Record<string, string> = {};
  for (const b of s.bodies) { names[b.id] = b.name; colors[b.id] = b.color; }
  const ids = s.bodies.map((b) => b.id);
  const hasCentre = !!(sc.centre && s.bodies.some((b) => b.id === sc.centre));
  const ref = () => (hasCentre ? s.bodies.find((b) => b.id === sc.centre)?.x ?? fixedRef : fixedRef);
  const E0 = energy(s);
  const kep = keplerAtStart(s, sc);
  const every = Math.max(1, Math.round(steps / (SAMPLES - 1)));
  const paths: RunResult['paths'] = Object.fromEntries(ids.map((id) => [id, []]));
  const tDays: number[] = [], dist: (number | null)[] = [];
  let minAu = Infinity, maxAu = 0, collision: RunResult['collision'] = null;
  // unwrapped angle of the subject in the plane of its starting orbit
  const sub0 = s.bodies.find((b) => b.id === sc.subject)!;
  const r0 = ref();
  const rr = sub0.x.map((x, k) => x - r0[k]);
  const vv = hasCentre ? sub0.v.map((v, k) => v - (s.bodies.find((b) => b.id === sc.centre)!.v[k])) : sub0.v;
  const h = [rr[1] * vv[2] - rr[2] * vv[1], rr[2] * vv[0] - rr[0] * vv[2], rr[0] * vv[1] - rr[1] * vv[0]];
  const hn = Math.hypot(h[0], h[1], h[2]) || 1;
  const ez = h.map((c) => c / hn);
  const rn = Math.hypot(rr[0], rr[1], rr[2]);
  const ex = rr.map((c) => c / rn);
  const ey = [ez[1] * ex[2] - ez[2] * ex[1], ez[2] * ex[0] - ez[0] * ex[2], ez[0] * ex[1] - ez[1] * ex[0]];
  let lastAng = 0, turned = 0, periodDays: number | null = null;

  const record = () => {
    const rp = ref();
    tDays.push(s.t / DAY);
    for (const id of ids) {
      const b = s.bodies.find((x) => x.id === id);
      paths[id].push(b ? [(b.x[0] - rp[0]) / AU_KM, (b.x[1] - rp[1]) / AU_KM, (b.x[2] - rp[2]) / AU_KM] : null);
    }
    const sb = s.bodies.find((x) => x.id === sc.subject);
    dist.push(sb ? Math.hypot(sb.x[0] - rp[0], sb.x[1] - rp[1], sb.x[2] - rp[2]) / AU_KM : null);
  };
  record();
  for (let i = 1; i <= steps; i++) {
    const before = new Map(s.bodies.map((b) => [b.id, b.mass]));
    step(s, dt, 'yoshida4');
    const sb = s.bodies.find((x) => x.id === sc.subject);
    if (!sb) {
      if (!collision) {
        const grew = s.bodies.find((b) => (before.get(b.id) ?? 0) < b.mass);
        collision = { withName: grew?.name ?? 'another body', tDays: s.t / DAY };
      }
    } else {
      const rp = ref();
      const d = [sb.x[0] - rp[0], sb.x[1] - rp[1], sb.x[2] - rp[2]];
      const dn = Math.hypot(d[0], d[1], d[2]) / AU_KM;
      minAu = Math.min(minAu, dn); maxAu = Math.max(maxAu, dn);
      if (periodDays === null) {
        const ang = Math.atan2(d[0] * ey[0] + d[1] * ey[1] + d[2] * ey[2], d[0] * ex[0] + d[1] * ex[1] + d[2] * ex[2]);
        let da = ang - lastAng;
        if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
        const prev = turned;
        turned += da; lastAng = ang;
        if (turned >= 2 * Math.PI) periodDays = (s.t - dt * (turned - 2 * Math.PI) / (turned - prev)) / DAY;
      }
    }
    if (i % every === 0 || i === steps) record();
  }
  if (!Number.isFinite(minAu)) { minAu = dist[0] ?? 0; maxAu = dist[0] ?? 0; }

  let outcome: Outcome, outcomeText: string;
  const subName = names[sc.subject];
  const ctrName = sc.centre ? names[sc.centre] ?? sc.centre : 'the stars';
  if (collision) {
    outcome = 'collision';
    outcomeText = `${subName} hits ${collision.withName} after ${fmtDuration(collision.tDays)} (the bodies merge).`;
  } else {
    const kEnd = keplerAtStart(s, sc);
    if (!hasCentre && sc.centre) { outcome = 'unbound'; outcomeText = `With no ${ctrName}, nothing holds ${subName} on its orbit: it keeps its starting velocity, bent only by the bodies left.`; }
    else if (kEnd && kEnd.energy < 0) { outcome = 'bound'; outcomeText = `${subName} stays bound to ${ctrName}.`; }
    else { outcome = 'unbound'; outcomeText = `${subName} escapes: its speed is above the escape speed from ${ctrName}, so the orbit is open.`; }
  }
  const relEnergyError = Math.abs(E0) > 0 && !collision ? (energy(s) - E0) / Math.abs(E0) : 0;
  return {
    tDays, paths, names, colors, dist, minAu, maxAu, periodDays,
    keplerDays: kep && kep.period && kep.energy < 0 ? kep.period / DAY : null,
    outcome, outcomeText, collision, hasCentre, relEnergyError,
  };
}

export interface Comparison { sc: ScenarioInfo; change: Change; base: RunResult; changed: RunResult; dt: number; horizonDays: number; steps: number }

export function compareRuns(scenarioId: string, change: Partial<Change>): Comparison {
  const sc = getScenario(scenarioId);
  const c = normaliseChange(sc, change);
  const s0 = buildScenario(sc);
  const s1 = applyChange(s0, sc, c);
  const { dt, horizon, steps } = planRuns(s0, s1, sc);
  const ctr = sc.centre ? s0.bodies.find((b) => b.id === sc.centre) : null;
  const fixedRef = ctr ? [...ctr.x] : [0, 0, 0];
  return { sc, change: c, base: simulate(s0, sc, dt, steps, fixedRef), changed: simulate(s1, sc, dt, steps, fixedRef), dt, horizonDays: horizon / DAY, steps };
}

export function fmtDuration(days: number): string {
  if (days >= 2 * YEAR_D) return `${(days / YEAR_D).toPrecision(3)} yr`;
  return `${days.toPrecision(3)} d`;
}

/** relative change in percent, or null */
export const pctChange = (a: number | null, b: number | null) => (a !== null && b !== null && a !== 0 ? ((b - a) / a) * 100 : null);

export function changeLabel(c: Change, names: Record<string, string>): string {
  const n = names[c.on] ?? c.on;
  if (c.kind === 'mass') return `${n}’s mass × ${c.k}`;
  if (c.kind === 'speed') return `${n}’s starting speed × ${c.k.toFixed(2)}`;
  return `${n} removed`;
}

/** a sentence that states what the numbers show; arithmetic of the model only */
export function summarise(cmp: Comparison): string {
  const { base, changed, sc, change } = cmp;
  const sub = base.names[sc.subject];
  const lab = changeLabel(change, base.names);
  const parts: string[] = [`With ${lab}:`];
  if (changed.outcome === 'collision' || changed.outcome === 'unbound') parts.push(changed.outcomeText);
  else {
    const bp = base.periodDays ?? base.keplerDays, cp = changed.periodDays ?? changed.keplerDays;
    if (bp !== null && cp !== null) {
      const p = pctChange(bp, cp)!;
      parts.push(Math.abs(p) < 0.05 ? `${sub}’s period is unchanged to within 0.05 % (${fmtDuration(bp)}).` : `${sub}’s period goes from ${fmtDuration(bp)} to ${fmtDuration(cp)} (${p > 0 ? '+' : ''}${p.toFixed(1)} %).`);
    }
    parts.push(`Closest ${base.minAu.toPrecision(3)} → ${changed.minAu.toPrecision(3)} au; farthest ${base.maxAu.toPrecision(3)} → ${changed.maxAu.toPrecision(3)} au.`);
  }
  return parts.join(' ');
}
