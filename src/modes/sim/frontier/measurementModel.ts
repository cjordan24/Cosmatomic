/**
 * measurement-chain model (Phase 32, Stage 7, dimensions/interpretations). Pure; no React.
 *
 * A textbook two-outcome chain: preparation → beam splitter → two detectors → pointer → written record. The only
 * physics computed is the standard amplitude bookkeeping of the formalism (beam splitter with reflectivity R:
 * amplitudes √R and √(1 − R); Born rule P = |amplitude|²), the count of branches 2ⁿ in a hypothetical branching
 * diagram, and an exponential-decay probability 1 − 2^(−t/T½) for an illustrative half-life. Statements about what
 * each interpretation says come from the concept pages at runtime (see INTERPS: each names the page and the words to
 * look for); this module adds no statement of its own.
 */
import { mulberry32, seedFromString } from '@/core/simulation/random';

// ------------------------------------------------------------------ the chain
export const CHAIN = [
  { id: 'prep', label: 'Preparation (source)' },
  { id: 'splitter', label: 'Beam splitter' },
  { id: 'detectors', label: 'Two detectors' },
  { id: 'pointer', label: 'Pointer' },
  { id: 'record', label: 'Written record' },
] as const;
export type ChainStage = 0 | 1 | 2 | 3 | 4;
export const LAST_STAGE = 4 as const;

export interface Component { label: string; amp: number; prob: number }
export interface Assignment {
  /** the terms the formalism (linear, unitary evolution) assigns at this stage */
  components: Component[];
  /** true from the stage where two macroscopically different terms appear (pointer onwards) */
  macroscopic: boolean;
  /** true at the step from amplitudes to ONE written record: the formalism alone does not give it */
  unresolved: boolean;
}

/** amplitudes after an ideal lossless splitter of reflectivity R (phases left out: they do not change |a|²) */
export function splitAmplitudes(R: number): { a: number; b: number } {
  const r = Math.min(1, Math.max(0, R));
  return { a: Math.sqrt(r), b: Math.sqrt(1 - r) };
}

const TERM: Record<number, [string, string]> = {
  1: ['path A', 'path B'],
  2: ['path A ⊗ detector A fired', 'path B ⊗ detector B fired'],
  3: ['… ⊗ pointer at A', '… ⊗ pointer at B'],
  4: ['… ⊗ record “A”', '… ⊗ record “B”'],
};

/** what the formalism assigns at stage s (no collapse rule applied) */
export function assignment(stage: number, R: number): Assignment {
  const s = Math.min(LAST_STAGE, Math.max(0, Math.round(stage)));
  if (s === 0) return { components: [{ label: 'prepared state, one path', amp: 1, prob: 1 }], macroscopic: false, unresolved: false };
  const { a, b } = splitAmplitudes(R);
  const [la, lb] = TERM[s];
  const components = [{ label: la, amp: a, prob: a * a }, { label: lb, amp: b, prob: b * b }].filter((c) => c.amp > 0);
  return { components, macroscopic: s >= 3, unresolved: s === LAST_STAGE };
}

/** one illustrative outcome, drawn from the Born probabilities with a seeded generator (reproducible) */
export function drawOutcome(seed: number, R: number): 'A' | 'B' {
  return mulberry32(seed)() < Math.min(1, Math.max(0, R)) ? 'A' : 'B';
}

// ------------------------------------------------------------------ interpretation overlays
export type InterpId = 'copenhagen' | 'many-worlds' | 'pilot-wave' | 'collapse' | 'qbism' | 'decoherence';
export interface Interp {
  id: InterpId;
  label: string;
  /** false for decoherence: a physical process, not an interpretation (the decoherence page says so) */
  interpretation: boolean;
  /** concept page and the words that pick its sentence describing this account */
  concept: string;
  find: RegExp;
  /** where the scene marks a single result (stage index), or null when no single result is singled out */
  singleAt: ChainStage | null;
  /** short scene label for that marker (describes the drawing, not the world) */
  marker: string;
  /** how many written records the scene draws */
  records: 1 | 2;
  /** draw one particle trajectory plus the wave on both arms */
  trajectory: boolean;
  /** draw environment particles around the detectors */
  environment: boolean;
  /** where to look for a statement on testability, and the words to look for */
  test: { concept: string; find: RegExp }[];
}

export const INTERPS: Interp[] = [
  { id: 'copenhagen', label: 'Copenhagen', interpretation: true, concept: 'interpretations-of-quantum-mechanics', find: /Copenhagen interpretation/,
    singleAt: 2, marker: 'one definite result at the apparatus', records: 1, trajectory: false, environment: false,
    test: [{ concept: 'interpretations-of-quantum-mechanics', find: /Copenhagen.*\btest/i }] },
  { id: 'many-worlds', label: 'Many-worlds (Everett)', interpretation: true, concept: 'everett-many-worlds', find: /every outcome of a quantum experiment happens/,
    singleAt: null, marker: 'no collapse: both records, one per branch (hypothetical)', records: 2, trajectory: false, environment: false,
    test: [{ concept: 'everett-many-worlds', find: /proposed tests would need interference/ }] },
  { id: 'pilot-wave', label: 'Pilot-wave (de Broglie–Bohm)', interpretation: true, concept: 'interpretations-of-quantum-mechanics', find: /pilot-wave/,
    singleAt: null, marker: 'one particle path; the wave runs on both arms', records: 1, trajectory: true, environment: false,
    test: [{ concept: 'interpretations-of-quantum-mechanics', find: /Bohmian mechanics makes the same predictions/ }] },
  { id: 'collapse', label: 'Objective collapse (GRW)', interpretation: true, concept: 'interpretations-of-quantum-mechanics', find: /Objective-collapse theories/,
    singleAt: 3, marker: 'collapse as a physical process (location schematic)', records: 1, trajectory: false, environment: false,
    test: [
      { concept: 'interpretations-of-quantum-mechanics', find: /in principle they can be tested/ },
      { concept: 'interpretations-of-quantum-mechanics', find: /experiments so far only set bounds/ },
    ] },
  { id: 'qbism', label: 'QBism', interpretation: true, concept: 'interpretations-of-quantum-mechanics', find: /QBism/,
    singleAt: 4, marker: 'the agent updates beliefs on reading the record', records: 1, trajectory: false, environment: false,
    test: [{ concept: 'interpretations-of-quantum-mechanics', find: /QBism.*\btest/i }] },
  { id: 'decoherence', label: 'Decoherence only (not an interpretation)', interpretation: false, concept: 'quantum-decoherence', find: /does not by itself solve the measurement problem/,
    singleAt: null, marker: 'interference suppressed; both terms remain', records: 2, trajectory: false, environment: true,
    test: [{ concept: 'quantum-decoherence', find: /very hard to detect experimentally/ }] },
];
export const INTERP_IDS = INTERPS.map((i) => i.id);
export const getInterp = (id: string): Interp => INTERPS.find((i) => i.id === id) ?? INTERPS[0];

/** pilot-wave overlay: the particle's (hidden, seeded) start position fixes which arm it takes; fraction in [0,1) */
export function pilotStart(seed: number): number { return mulberry32(seed ^ 0x9e3779b9)(); }
/** an illustrative pilot-wave rule for the drawing: a start position below R takes arm A (gives the Born frequencies over many seeds) */
export const pilotArm = (start: number, R: number): 'A' | 'B' => (start < R ? 'A' : 'B');

// ------------------------------------------------------------------ hypothetical branching
export const MAX_LEVELS = 4;
/** number of branches after n two-outcome measurements, in a many-worlds reading: 2ⁿ */
export const branchCount = (n: number): number => 2 ** Math.max(0, Math.round(n));
/** the observer records of every branch after n measurements, e.g. n = 2 → AA, AB, BA, BB */
export function branchRecords(n: number): string[] {
  const k = Math.max(0, Math.round(n));
  return Array.from({ length: 2 ** k }, (_, i) => Array.from({ length: k }, (_, j) => ((i >> (k - 1 - j)) & 1 ? 'B' : 'A')).join(''));
}
/** Born weight the formalism gives a branch: product of R for each A and (1 − R) for each B */
export function branchWeight(record: string, R: number): number {
  let w = 1;
  for (const ch of record) w *= ch === 'A' ? R : 1 - R;
  return w;
}
/** the branches on the path to a leaf: its record prefixes, level 0 (root) to n */
export const pathPrefixes = (record: string): string[] => Array.from({ length: record.length + 1 }, (_, i) => record.slice(0, i));

// ------------------------------------------------------------------ the nested box (Schrödinger's cat)
/** decay probability by time t for half-life T (exponential decay): 1 − 2^(−t/T) */
export const decayProbability = (t: number, half: number): number => (half > 0 ? 1 - 2 ** (-Math.max(0, t) / half) : 1);

/** opening order, outside in; level k shows the first k parts */
export const BOX_PARTS = [
  { id: 'box', label: 'Box (and the cat)', outcomes: ['cat alive', 'cat dead'] },
  { id: 'flask', label: 'Flask of poison', outcomes: ['flask intact', 'flask broken'] },
  { id: 'hammer', label: 'Hammer', outcomes: ['hammer raised', 'hammer fallen'] },
  { id: 'detector', label: 'Detector (counter)', outcomes: ['no click', 'clicked'] },
  { id: 'atom', label: 'Atom', outcomes: ['not decayed', 'decayed'] },
] as const;
export const BOX_LEVELS = BOX_PARTS.length;

/** the recorded run: one seeded draw against the decay probability (illustrative) */
export function catRun(seed: number, t: number, half: number): { p: number; u: number; decayed: boolean } {
  const p = decayProbability(t, half);
  const u = mulberry32(seedFromString(`cat:${seed}`))();
  return { p, u, decayed: u < p };
}
/** the recorded state of part i in a run: index 1 of `outcomes` when the atom decayed */
export const partRecord = (i: number, decayed: boolean): string => BOX_PARTS[i].outcomes[decayed ? 1 : 0];

// ------------------------------------------------------------------ Wigner's friend
export type Observer = 'friend' | 'wigner';
export const FRIEND_RECORDS = [
  { id: 'click', label: 'Detector click inside the lab' },
  { id: 'pointer', label: 'Pointer position inside the lab' },
  { id: 'notebook', label: 'Friend’s notebook entry' },
  { id: 'report', label: 'Friend’s spoken report through the door' },
  { id: 'lab-state', label: 'Description of lab + friend as one system' },
] as const;
export type RecordId = (typeof FRIEND_RECORDS)[number]['id'];

/**
 * Which records each observer can read in this set-up (a stated rule of the drawing, not a claim about the world):
 * the friend reads everything inside the closed lab; Wigner, outside, reads nothing inside, only his own description
 * of the whole lab, and the friend's report once he asks for it.
 */
export function canAccess(observer: Observer, record: RecordId, asked: boolean): boolean {
  if (observer === 'friend') return record !== 'lab-state' && (record !== 'report' || asked);
  return record === 'lab-state' || (record === 'report' && asked);
}
export function accessCount(observer: Observer, asked: boolean): number {
  return FRIEND_RECORDS.filter((r) => canAccess(observer, r.id, asked)).length;
}
