/**
 * pattern-evidence model (Phase 32, Stage 7: perception/belief). Pure and deterministic.
 *
 *   select   a seeded grid of cards and a toy rule about these cards only ("every card with a circle on the front has a
 *            star on the back"); tallies for the cards the reader uncovers and for the whole grid
 *   placebo  study-design bookkeeping: which parts are present in each arm, and what a comparison leaves standing
 *   cluster  a seeded dot pattern, either complete spatial randomness or a Thomas-type cluster pattern, and the
 *            Clark–Evans nearest-neighbour ratio (textbook expectation and a Monte Carlo one that includes the edges)
 *   motion   two displays of movers from agencyModel: a chasing pair, and two independent random walkers
 *   imitate  the conformity recursion from transmissionModel, run over several seeded groups
 *
 * All of it is arithmetic or bookkeeping of these set-ups; nothing here models belief, placebo responses, agency
 * detection or culture in people. The reader's guesses and choices are never computed, stored or sent here.
 */
import { mulberry32 } from '@/core/simulation/random';
import { meanNearestNeighbour, randomExpectation, randomPattern, type Pt } from '@/modes/sim/perception/clusteringModel';
import { runPopulations } from '@/modes/sim/perception/transmissionModel';
import { LOOKS, chaseCloseness, simulate, type Frame, type Mover } from '@/modes/sim/traditions/agencyModel';

// ───────────────────────────────────────── select (evidence cards)

export const DECK_ROWS = 4, DECK_COLS = 6, DECK_SIZE = DECK_ROWS * DECK_COLS;
export type Front = 'circle' | 'square';
export type Back = 'star' | 'blank';
export interface Card { id: number; front: Front; back: Back }
export type CardKind = 'supports' | 'contradicts' | 'irrelevant';

/** Every card's front is visible; its back is hidden until uncovered. At least two circles of each kind. */
export function makeDeck(seed: number): Card[] {
  const rnd = mulberry32(seed ^ 0x3c6ef372);
  const pStar = 0.35 + rnd() * 0.3;
  for (;;) {
    const cards: Card[] = Array.from({ length: DECK_SIZE }, (_, id) => {
      const front: Front = rnd() < 0.5 ? 'circle' : 'square';
      return { id, front, back: rnd() < (front === 'circle' ? pStar : 0.5) ? 'star' : 'blank' };
    });
    const t = tally(cards);
    if (t.supports >= 2 && t.contradicts >= 2) return cards;
  }
}

/** for the toy rule "every circle has a star on the back": a square says nothing about it */
export const classify = (c: Card): CardKind => (c.front === 'square' ? 'irrelevant' : c.back === 'star' ? 'supports' : 'contradicts');

export interface Tally { supports: number; contradicts: number; irrelevant: number; total: number; shareSupporting: number }
export function tally(cards: Card[], ids?: Iterable<number>): Tally {
  const pick = ids ? new Set(ids) : null;
  const t = { supports: 0, contradicts: 0, irrelevant: 0, total: 0 };
  for (const c of cards) if (!pick || pick.has(c.id)) { t[classify(c)]++; t.total++; }
  const relevant = t.supports + t.contradicts;
  return { ...t, shareSupporting: relevant ? t.supports / relevant : NaN };
}

// ───────────────────────────────────────── placebo (study-design bookkeeping)

export const ARMS = ['treatment', 'placebo', 'none'] as const;
export type Arm = (typeof ARMS)[number];
export const ARM_LABEL: Record<Arm, string> = { treatment: 'Treatment', placebo: 'Look-alike placebo', none: 'No treatment' };
export const PARTS = ['course', 'expectation', 'active'] as const;
export type Part = (typeof PARTS)[number];
export const PART_LABEL: Record<Part, string> = {
  course: 'everything that happens anyway (time, the natural course)',
  expectation: 'expecting a treatment and receiving care',
  active: 'the treatment’s own active ingredient',
};
export type Presence = 'yes' | 'no' | 'differs';
export const COMPARISONS = ['tp', 'pn', 'tn'] as const;
export type Comparison = (typeof COMPARISONS)[number];
export const COMPARISON_ARMS: Record<Comparison, [Arm, Arm]> = { tp: ['treatment', 'placebo'], pn: ['placebo', 'none'], tn: ['treatment', 'none'] };

/**
 * Which parts an arm contains in this diagram. With blinding nobody in the two pill arms knows which they got, so
 * expectation is the same in both. Without blinding the placebo group may know, so its expectation is marked "differs".
 */
export function presence(arm: Arm, part: Part, blinded: boolean): Presence {
  if (part === 'course') return 'yes';
  if (part === 'active') return arm === 'treatment' ? 'yes' : 'no';
  if (arm === 'none') return 'no';
  return arm === 'placebo' && !blinded ? 'differs' : 'yes';
}

/** the parts that are not the same in the two compared arms: what the difference between them could come from */
export function leftStanding(cmp: Comparison, blinded: boolean): Part[] {
  const [a, b] = COMPARISON_ARMS[cmp];
  return PARTS.filter((p) => { const x = presence(a, p, blinded), y = presence(b, p, blinded); return x !== y || x === 'differs'; });
}

// ───────────────────────────────────────── cluster (dot pattern and Clark–Evans)

export type PatternKind = 'random' | 'clustered';
export const hiddenKind = (seed: number): PatternKind => (mulberry32(seed ^ 0x1b873593)() < 0.5 ? 'random' : 'clustered');

/** Thomas-type pattern in the unit square: `parents` uniform centres, offspring normal around them (sd `sigma`), wrapped on a torus so no edge pile-up */
export function clusteredPattern(n: number, seed: number, parents = 6, sigma = 0.06): Pt[] {
  const rnd = mulberry32(seed ^ 0x2c1b3c6d);
  const centres: Pt[] = Array.from({ length: parents }, () => [rnd(), rnd()]);
  const gauss = () => { const u = Math.max(1e-12, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const wrap = (x: number) => ((x % 1) + 1) % 1;
  return Array.from({ length: n }, () => { const c = centres[Math.floor(rnd() * parents)]; return [wrap(c[0] + gauss() * sigma), wrap(c[1] + gauss() * sigma)] as Pt; });
}

export function makePattern(n: number, seed: number): { kind: PatternKind; pts: Pt[] } {
  const kind = hiddenKind(seed);
  return { kind, pts: kind === 'random' ? randomPattern(n, seed * 2 + 1) : clusteredPattern(n, seed) };
}

/** Clark–Evans expected mean nearest-neighbour distance for complete spatial randomness, 0.5/√λ, with no edge correction */
export const ceExpected = (n: number, area = 1) => 0.5 / Math.sqrt(n / area);
/** its standard error under complete spatial randomness, 0.26136/√(n·λ) */
export const ceSE = (n: number, area = 1) => 0.26136 / Math.sqrt(n * (n / area));

export interface CEResult { observed: number; expected: number; R: number; z: number; mcExpected: number; mcR: number }
export function clarkEvansResult(pts: Pt[], mcTrials = 150): CEResult {
  const n = pts.length, observed = meanNearestNeighbour(pts), expected = ceExpected(n);
  const mc = randomExpectation(n, mcTrials);
  return { observed, expected, R: observed / expected, z: (observed - expected) / ceSE(n), mcExpected: mc.mean, mcR: observed / mc.mean };
}

// ───────────────────────────────────────── motion (two displays from agencyModel)

export type Side = 'left' | 'right';
export interface MotionPair { chaseSide: Side; left: Mover[]; right: Mover[] }

/** one display with a chaser and the random walker it turns toward, one with two independent random walkers */
export function makeDisplays(seed: number): MotionPair {
  const chaseSide: Side = mulberry32(seed ^ 0x6a09e667)() < 0.5 ? 'left' : 'right';
  const chase: Mover[] = [
    { id: 0, rule: 'chase', target: 1, centre: null, radius: 0, look: LOOKS[0] },
    { id: 1, rule: 'wander', target: null, centre: null, radius: 0, look: LOOKS[1] },
  ];
  const walkers: Mover[] = [
    { id: 0, rule: 'wander', target: null, centre: null, radius: 0, look: LOOKS[0] },
    { id: 1, rule: 'wander', target: null, centre: null, radius: 0, look: LOOKS[1] },
  ];
  return chaseSide === 'left' ? { chaseSide, left: chase, right: walkers } : { chaseSide, left: walkers, right: chase };
}

export function runDisplays(pair: MotionPair, seed: number, noise: number): { left: Frame[]; right: Frame[] } {
  return { left: simulate(pair.left, seed + 11, noise), right: simulate(pair.right, seed + 29, noise) };
}

/** mean distance between the two movers over a run, for either display */
export function meanSeparation(frames: Frame[]): number {
  return frames.reduce((s, f) => s + Math.hypot(f.x[0] - f.x[1], f.z[0] - f.z[1]), 0) / frames.length;
}
export { chaseCloseness };

// ───────────────────────────────────────── imitate (conformity across groups)

export const GROUPS = 8, GENERATIONS = 40;
export interface ImitationRun { finals: number[]; paths: number[][]; fixedA: number; fixedB: number; spread: number }
export function imitationRuns(p0: number, D: number, N: number, seed: number, groups = GROUPS, generations = GENERATIONS): ImitationRun {
  const paths = runPopulations(p0, D, N, generations, groups, seed);
  const finals = paths.map((p) => p[p.length - 1]);
  const m = finals.reduce((a, b) => a + b, 0) / finals.length;
  const spread = Math.sqrt(finals.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, finals.length - 1));
  return { finals, paths, fixedA: finals.filter((p) => p === 1).length, fixedB: finals.filter((p) => p === 0).length, spread };
}
