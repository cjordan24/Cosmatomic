/**
 * testability-map model (Phase 32, Stage 7, dimensions/multiverse). Pure; no React.
 *
 * bubbles: a HYPOTHETICAL, schematic bubble-nucleation picture in a box [−1, 1]³ (not a calculation of eternal
 * inflation). Bubble 0 ("ours") sits at the centre from t = 0. Each step of Δt, Poisson(λ·8·Δt) candidate points are
 * drawn from a seeded generator; a candidate inside an existing bubble is dropped (no nucleation inside a bubble).
 * Walls grow as r = (1 − e^(−H·(t − tₙ)))/H. The observable region is a small sphere at the centre of ours.
 *
 * test: which proposed observation bears on which claim. Every link is tied to a concept-page sentence (concept +
 * words to find); an observation with no such link bears on no claim, and the page says "none".
 */
import { mulberry32 } from '@/core/simulation/random';

export const DT = 0.25;
export const STEPS = 40;
export const T_MAX = DT * STEPS;
export const BOX = 1;
export const MAX_BUBBLES = 150;

export interface Bubble { id: number; x: number; y: number; z: number; tn: number }

/** Knuth's Poisson sampler (small means only) */
export function poisson(mean: number, rnd: () => number): number {
  if (!(mean > 0)) return 0;
  const L = Math.exp(-mean);
  let k = 0, p = 1;
  do { k++; p *= rnd(); } while (p > L && k < 1000);
  return k - 1;
}

export const radius = (b: Bubble, t: number, H: number): number => {
  const dt = t - b.tn;
  if (dt <= 0) return 0;
  return H > 0 ? (1 - Math.exp(-H * dt)) / H : dt;
};
const dist = (a: Bubble, b: Bubble) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

/** all bubbles nucleated up to T_MAX for these settings (seeded, deterministic) */
export function nucleate(seed: number, lambda: number, H: number): Bubble[] {
  const rnd = mulberry32(seed);
  const out: Bubble[] = [{ id: 0, x: 0, y: 0, z: 0, tn: 0 }];
  for (let s = 1; s <= STEPS && out.length < MAX_BUBBLES; s++) {
    const t = s * DT;
    const n = poisson(lambda * 8 * DT, rnd);
    for (let i = 0; i < n && out.length < MAX_BUBBLES; i++) {
      const c: Bubble = { id: out.length, x: (rnd() * 2 - 1) * BOX, y: (rnd() * 2 - 1) * BOX, z: (rnd() * 2 - 1) * BOX, tn: t };
      if (out.some((b) => dist(b, c) < radius(b, t, H))) continue; // inside a bubble: no nucleation there
      out.push(c);
    }
  }
  return out;
}

export interface BubbleCounts { total: number; inObservable: number; collidingWithOurs: number; ourRadius: number; observableRadius: number }

/** counts at time t; the observable region is a sphere of radius f × (our bubble's radius) at our centre */
export function counts(bubbles: Bubble[], t: number, H: number, f: number): BubbleCounts {
  const live = bubbles.filter((b) => b.tn <= t);
  const ours = bubbles[0];
  const r0 = radius(ours, t, H), ro = f * r0;
  let inObs = 0, coll = 0;
  for (const b of live) {
    if (b.id === 0) continue;
    const d = dist(ours, b), r = radius(b, t, H);
    if (d < r + ro) inObs++;
    if (d < r + r0) coll++;
  }
  return { total: live.length, inObservable: inObs, collidingWithOurs: coll, ourRadius: r0, observableRadius: ro };
}

// ------------------------------------------------------------------ the test map
export type ClaimId = 'multiverse' | 'string' | 'many-worlds' | 'collapse' | 'pilot-wave';
export const CLAIMS: { id: ClaimId; label: string; concept: string }[] = [
  { id: 'multiverse', label: 'Eternal inflation makes other bubble universes', concept: 'cosmological-multiverse-and-eternal-inflation' },
  { id: 'string', label: 'String theory', concept: 'string-theory-and-m-theory' },
  { id: 'many-worlds', label: 'Many-worlds branching', concept: 'everett-many-worlds' },
  { id: 'collapse', label: 'Objective collapse models', concept: 'interpretations-of-quantum-mechanics' },
  { id: 'pilot-wave', label: 'Pilot-wave (Bohmian) mechanics', concept: 'interpretations-of-quantum-mechanics' },
];

export interface Observation {
  id: string;
  label: string;
  /** the concept-page sentence the link rests on */
  concept: string;
  find: RegExp;
  /** claims the quoted sentence ties this observation to; empty = none */
  bearsOn: ClaimId[];
  /** words from the quoted sentence on how far off it is */
  reach: string;
}
export const OBSERVATIONS: Observation[] = [
  { id: 'scars', label: 'Scars of bubble collisions on the cosmic microwave background', concept: 'cosmological-multiverse-and-eternal-inflation', find: /scars of collisions between bubbles/, bearsOn: ['multiverse'], reach: 'one hoped-for test' },
  { id: 'worlds', label: 'Interference between different worlds', concept: 'everett-many-worlds', find: /tests would need interference between different worlds/, bearsOn: ['many-worlds'], reach: 'far beyond current technology' },
  { id: 'deviations', label: 'Small deviations from standard quantum theory', concept: 'interpretations-of-quantum-mechanics', find: /experiments so far only set bounds/, bearsOn: ['collapse'], reach: 'experiments so far only set bounds' },
  { id: 'qg', label: 'Quantum-gravity effects at an accelerator', concept: 'string-theory-and-m-theory', find: /accelerator of galactic size/, bearsOn: ['string'], reach: 'would need an accelerator of galactic size' },
  { id: 'ordinary', label: 'Ordinary quantum experiments', concept: 'interpretations-of-quantum-mechanics', find: /Bohmian mechanics matches standard predictions/, bearsOn: [], reach: 'none' },
  { id: 'measure', label: 'Any observation, without a solution to the measure problem (critics’ view)', concept: 'cosmological-multiverse-and-eternal-inflation', find: /without a solution to the measure problem/, bearsOn: [], reach: 'none' },
];
export const OBSERVATION_IDS = OBSERVATIONS.map((o) => o.id);
export const getObservation = (id: string): Observation => OBSERVATIONS.find((o) => o.id === id) ?? OBSERVATIONS[0];

/** where claim i of n sits on the map ring (scene units) */
export const claimPos = (i: number, n: number): [number, number, number] => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6];
};
