/**
 * agency-field model (Phase 32, Stage 6, traditions/mind). Pure and deterministic.
 *
 * A square floor with a few plain shapes ("movers") that move by simple steering rules written in this file:
 *   chase   turns toward one other mover's current position
 *   avoid   turns away from the nearest other mover when it comes close
 *   wander  turns by a random amount at every step (seeded)
 *   orbit   circles a fixed point on the floor; no other mover affects it
 *   bounce  runs straight and reflects off the walls
 * `noise` (0 to 1) adds the same kind of random turning to every rule, so a chase can look aimless and a wander can
 * look purposeful. Everything comes from the seed: the same seed, count and noise always give the same motion.
 *
 * The reader says what each mover seems to do (go after something, keep away, or no aim), then the rules are shown.
 * The comparison is between a reading of motion and the program that made it. It is NOT a test of anyone, says
 * nothing about agency detection in people or about any belief, and the readings are never stored or sent.
 */
import { mulberry32 } from '@/core/simulation/random';

export type MoverRule = 'chase' | 'avoid' | 'wander' | 'orbit' | 'bounce';
export type Reading = 'seeks' | 'avoids' | 'none';

/** what each rule actually does, in the reader's three categories */
export const RULE_READING: Record<MoverRule, Reading> = { chase: 'seeks', avoid: 'avoids', wander: 'none', orbit: 'none', bounce: 'none' };
export const READING_LABEL: Record<Reading, string> = { seeks: 'goes after another mover', avoids: 'keeps away from the others', none: 'no aim I can see' };
export const RULE_LABEL: Record<MoverRule, string> = { chase: 'Chase', avoid: 'Avoid', wander: 'Random turns', orbit: 'Circle a fixed point', bounce: 'Straight lines, bouncing' };

export const LOOKS = [
  { name: 'orange cone', colour: '#f39a4a', shape: 'cone' },
  { name: 'blue sphere', colour: '#5aa7f2', shape: 'sphere' },
  { name: 'green cube', colour: '#5fd09a', shape: 'cube' },
  { name: 'violet cylinder', colour: '#b48cf2', shape: 'cylinder' },
  { name: 'yellow pyramid', colour: '#f2d35a', shape: 'pyramid' },
  { name: 'pink ring', colour: '#f27aa8', shape: 'ring' },
] as const;
export type Look = (typeof LOOKS)[number];

export interface Mover {
  id: number;
  rule: MoverRule;
  /** chase: the mover it turns toward (always another mover) */
  target: number | null;
  /** orbit: the fixed centre and radius */
  centre: [number, number] | null;
  radius: number;
  look: Look;
}

/** half the side of the floor, in scene units */
export const ARENA = 4.5;
export const DT = 1 / 15;
export const DURATION = 20;
export const STEPS = Math.round(DURATION / DT);
export const MIN_MOVERS = 3, MAX_MOVERS = 6;
const SPEED: Record<MoverRule, number> = { chase: 1.15, avoid: 1.0, wander: 0.9, orbit: 1.0, bounce: 1.0 };
const TURN = 2.2;            // largest turn per second for chase, avoid and orbit (radians)
const AVOID_RANGE = 2.4;
const WALL = 0.7;            // distance at which the walls start to turn a mover (all rules except bounce)

/** One frame: positions and headings of every mover (heading 0 = +x, measured toward +z). */
export interface Frame { x: number[]; z: number[]; h: number[] }

const angleTo = (dx: number, dz: number) => Math.atan2(dz, dx);
const wrap = (a: number) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const clampTurn = (from: number, to: number, max: number) => { const d = wrap(to - from); return from + Math.max(-max, Math.min(max, d)); };

/**
 * The movers for a seed. There is always at least one chase and one avoid, so both readings can be right for some
 * mover; the other rules fill the rest. Which look carries which rule comes from the seed.
 */
export function makeMovers(seed: number, n: number): Mover[] {
  const count = Math.max(MIN_MOVERS, Math.min(MAX_MOVERS, Math.round(n)));
  const rnd = mulberry32(seed ^ 0x5bd1e995);
  const pool: MoverRule[] = ['wander', 'orbit', 'bounce', 'wander', 'chase', 'avoid'];
  const rules: MoverRule[] = ['chase', 'avoid', ...pool.slice(0, count - 2)];
  // shuffle rules and looks independently
  for (let i = rules.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rules[i], rules[j]] = [rules[j], rules[i]]; }
  const looks = [...LOOKS];
  for (let i = looks.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [looks[i], looks[j]] = [looks[j], looks[i]]; }
  return rules.map((rule, id) => {
    let target: number | null = null;
    if (rule === 'chase') { const others = rules.map((_, k) => k).filter((k) => k !== id); target = others[Math.floor(rnd() * others.length)]; }
    const centre: [number, number] | null = rule === 'orbit' ? [(rnd() - 0.5) * ARENA, (rnd() - 0.5) * ARENA] : null;
    return { id, rule, target, centre, radius: rule === 'orbit' ? 1.2 + rnd() * 1.2 : 0, look: looks[id] };
  });
}

/** Run the movers for STEPS steps (frame 0 is the start). Same inputs, same frames. */
export function simulate(movers: Mover[], seed: number, noise: number, steps = STEPS): Frame[] {
  const rnd = mulberry32(seed ^ 0x2545f491);
  const nz = Math.max(0, Math.min(1, noise));
  const n = movers.length;
  const f0: Frame = { x: [], z: [], h: [] };
  for (const m of movers) {
    if (m.centre) { const a = rnd() * 2 * Math.PI; f0.x.push(m.centre[0] + m.radius * Math.cos(a)); f0.z.push(m.centre[1] + m.radius * Math.sin(a)); f0.h.push(a + Math.PI / 2); }
    else { f0.x.push((rnd() - 0.5) * 1.6 * ARENA); f0.z.push((rnd() - 0.5) * 1.6 * ARENA); f0.h.push(rnd() * 2 * Math.PI - Math.PI); }
  }
  const frames = [f0];
  for (let s = 0; s < steps; s++) {
    const p = frames[frames.length - 1];
    const next: Frame = { x: [], z: [], h: [] };
    for (let i = 0; i < n; i++) {
      const m = movers[i];
      let h = p.h[i];
      const jitter = (rnd() - 0.5) * 2; // drawn for every mover at every step, so one rule never shifts another's numbers
      switch (m.rule) {
        case 'chase': { const t = m.target!; h = clampTurn(h, angleTo(p.x[t] - p.x[i], p.z[t] - p.z[i]), TURN * DT); break; }
        case 'avoid': {
          let best = -1, bd = Infinity;
          for (let k = 0; k < n; k++) if (k !== i) { const d = Math.hypot(p.x[k] - p.x[i], p.z[k] - p.z[i]); if (d < bd) { bd = d; best = k; } }
          if (best >= 0 && bd < AVOID_RANGE) h = clampTurn(h, angleTo(p.x[i] - p.x[best], p.z[i] - p.z[best]), TURN * DT);
          else h += jitter * 0.6 * DT;
          break;
        }
        case 'wander': h += jitter * 3.2 * DT * 3; break;
        case 'orbit': {
          const [cx, cz] = m.centre!;
          const a = angleTo(p.x[i] - cx, p.z[i] - cz), r = Math.hypot(p.x[i] - cx, p.z[i] - cz);
          // tangent, leaning in or out to hold the radius
          h = clampTurn(h, a + Math.PI / 2 + Math.max(-0.6, Math.min(0.6, (r - m.radius) * 0.8)), TURN * DT);
          break;
        }
        case 'bounce': break;
      }
      h += jitter * nz * 4 * DT * 3;
      let x = p.x[i] + Math.cos(h) * SPEED[m.rule] * DT;
      let z = p.z[i] + Math.sin(h) * SPEED[m.rule] * DT;
      if (m.rule === 'bounce') {
        if (Math.abs(x) > ARENA) { x = Math.sign(x) * ARENA; h = Math.PI - h; }
        if (Math.abs(z) > ARENA) { z = Math.sign(z) * ARENA; h = -h; }
      } else {
        // the walls turn every other rule back toward the middle, then hold it inside
        if (Math.abs(x) > ARENA - WALL || Math.abs(z) > ARENA - WALL) h = clampTurn(h, angleTo(-x, -z), TURN * 1.5 * DT);
        x = Math.max(-ARENA, Math.min(ARENA, x)); z = Math.max(-ARENA, Math.min(ARENA, z));
      }
      next.x.push(x); next.z.push(z); next.h.push(wrap(h));
    }
    frames.push(next);
  }
  return frames;
}

/** The rule of a mover in words. These sentences describe this program, nothing else. */
export function ruleText(m: Mover, movers: Mover[]): string {
  switch (m.rule) {
    case 'chase': return `Chase: at every step it turns toward the ${movers[m.target!].look.name}, by at most ${Math.round((TURN * 180) / Math.PI)}° a second.`;
    case 'avoid': return `Avoid: when another mover comes within ${AVOID_RANGE} units it turns away from the nearest one; otherwise it drifts.`;
    case 'wander': return 'Random turns: at every step it turns by a random amount drawn from the seed. No other mover affects it.';
    case 'orbit': return `Circle a fixed point: it steers round an unmarked point on the floor at a radius of about ${m.radius.toFixed(1)} units. No other mover affects it.`;
    case 'bounce': return 'Straight lines: it never turns except to bounce off a wall. No other mover affects it.';
  }
}

export interface ReadingResult { id: number; reading: Reading | null; actual: Reading; match: boolean | null }

/** Compare the reader's readings with what each rule does. A mover left unread has `match: null`. */
export function scoreReadings(movers: Mover[], readings: Record<number, Reading | undefined>): { rows: ReadingResult[]; matched: number; read: number } {
  const rows = movers.map((m): ReadingResult => {
    const reading = readings[m.id] ?? null, actual = RULE_READING[m.rule];
    return { id: m.id, reading, actual, match: reading === null ? null : reading === actual };
  });
  return { rows, matched: rows.filter((r) => r.match).length, read: rows.filter((r) => r.reading !== null).length };
}

/** Mean distance from each chaser to its target over the run, compared with the mean distance to the other movers. */
export function chaseCloseness(movers: Mover[], frames: Frame[]): { id: number; toTarget: number; toOthers: number }[] {
  return movers.filter((m) => m.rule === 'chase').map((m) => {
    let t = 0, o = 0, on = 0;
    for (const f of frames) for (let k = 0; k < movers.length; k++) {
      if (k === m.id) continue;
      const d = Math.hypot(f.x[k] - f.x[m.id], f.z[k] - f.z[m.id]);
      if (k === m.target) t += d; else { o += d; on++; }
    }
    return { id: m.id, toTarget: t / frames.length, toOthers: on ? o / on : 0 };
  });
}
