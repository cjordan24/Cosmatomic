/**
 * sleep-night model (Phase 32, Stage 7, perception/sleep). Pure, no React.
 *
 * The night itself is the existing illustrative hypnogram (`buildNight` in perception/hypnogramModel.ts): 4–6 cycles
 * of 80–100 minutes (the ranges on the sleep-stages concept page); the stage lengths inside a cycle are illustrative.
 * This file only reads that night: where a minute falls, which cycle it is in, what comes before and after.
 *
 * Text about theories, dreams and hallucinations is NOT written here. `registrySentences` splits concept-page text
 * into sentences and `sentencesMentioning` picks the ones that contain given words, so every statement shown comes
 * from the knowledge registry at run time.
 */
import { buildNight, type Segment, type Stage } from '@/modes/sim/perception/hypnogramModel';
import { mulberry32 } from '@/core/simulation/random';

export { buildNight };
export type { Segment, Stage };

/** drawing order of the stage rows, top (awake) to bottom (deepest) */
export const STAGE_ROWS: Stage[] = ['Wake', 'REM', 'N1', 'N2', 'N3'];
export const STAGE_DEPTH: Record<Stage, number> = { Wake: 0, REM: 1, N1: 2, N2: 3, N3: 4 };
export const STAGE_NAME: Record<Stage, string> = { Wake: 'awake', REM: 'REM sleep', N1: 'non-REM stage 1', N2: 'non-REM stage 2', N3: 'non-REM stage 3 (deep, slow-wave)' };

export const nightLength = (night: Segment[]) => (night.length ? night[night.length - 1].end : 0);

export interface NightPoint { index: number; seg: Segment; cycle: number; prev: Stage | null; next: Stage | null; around: Segment[] }
/**
 * The segment holding minute `m` (clamped to the night), its 1-based cycle number (a cycle starts at each N1, as
 * buildNight lays them out), the stages just before and after, and up to two segments either side.
 */
export function nightAt(night: Segment[], m: number): NightPoint {
  const total = nightLength(night);
  const t = Math.max(0, Math.min(total, m));
  let index = night.findIndex((s) => t >= s.start && t < s.end);
  if (index < 0) index = night.length - 1;
  let cycle = 0;
  for (let i = 0; i <= index; i++) if (night[i].stage === 'N1') cycle++;
  return {
    index, seg: night[index], cycle: Math.max(1, cycle),
    prev: index > 0 ? night[index - 1].stage : null,
    next: index < night.length - 1 ? night[index + 1].stage : null,
    around: night.slice(Math.max(0, index - 2), index + 3),
  };
}

/** Minutes at which the night changes from one stage to another, with the two stages. */
export function transitions(night: Segment[]): { at: number; from: Stage; to: Stage }[] {
  const out: { at: number; from: Stage; to: Stage }[] = [];
  for (let i = 1; i < night.length; i++) if (night[i].stage !== night[i - 1].stage) out.push({ at: night[i].start, from: night[i - 1].stage, to: night[i].stage });
  return out;
}

// ─────────────────────────────── registry text helpers ───────────────────────────────

/** Split paragraphs into sentences (on ". ", "? " or "! " followed by a capital letter or a quote). */
export function registrySentences(paragraphs: string[]): string[] {
  return paragraphs.flatMap((p) => p.split(/(?<=[.!?])\s+(?=[A-Z“'"(])/)).map((s) => s.trim()).filter(Boolean);
}
/** Sentences containing ANY of the words (case-insensitive). */
export function sentencesMentioning(sentences: string[], words: string[]): string[] {
  const ws = words.map((w) => w.toLowerCase());
  return sentences.filter((s) => ws.some((w) => s.toLowerCase().includes(w)));
}

// ─────────────────────────────── theories ───────────────────────────────

/**
 * The theories this page can draw, with the phrase it looks for in the concept text. A theory is offered only if
 * its phrase is found there (`theoriesIn`), so the list follows the registry, not this file.
 */
export const THEORY_KEYS = [
  { id: 'gwt', name: 'Global workspace theory', phrase: 'global workspace' },
  { id: 'rpt', name: 'Recurrent processing theory', phrase: 'recurrent processing' },
  { id: 'hot', name: 'Higher-order theories', phrase: 'higher-order theor' },
  { id: 'iit', name: 'Integrated information theory', phrase: 'integrated information' },
  { id: 'pp', name: 'Predictive processing', phrase: 'predictive processing' },
] as const;
export type TheoryId = (typeof THEORY_KEYS)[number]['id'];
export function theoriesIn(sentences: string[]): { id: TheoryId; name: string; text: string[] }[] {
  return THEORY_KEYS.map((k) => ({ id: k.id as TheoryId, name: k.name, text: sentencesMentioning(sentences, [k.phrase]) })).filter((t) => t.text.length > 0);
}

// ─────────────────────────────── invented dream-report markers ───────────────────────────────

export interface ReportMarker { id: number; minute: number; stage: Stage; text: string }
/** Invented example wording, chosen by stage kind. These are NOT real reports and carry no data. */
export const INVENTED_REPORTS: Record<'REM' | 'NREM' | 'Wake', string[]> = {
  REM: ['(invented example) “I was running through a station that kept changing into my old school.”', '(invented example) “A long scene with a friend and a boat; it felt very real.”'],
  NREM: ['(invented example) “I was thinking about a list of things to do.”', '(invented example) “Nothing much — maybe a word or a number.”'],
  Wake: ['(invented example) “I was awake and heard the heating click on.”'],
};
const kindOf = (s: Stage): 'REM' | 'NREM' | 'Wake' => (s === 'REM' ? 'REM' : s === 'Wake' ? 'Wake' : 'NREM');
/** An invented report marker at minute m, worded from the stage at that minute (deterministic). */
export function markerAt(night: Segment[], m: number, id: number): ReportMarker {
  const p = nightAt(night, m);
  const list = INVENTED_REPORTS[kindOf(p.seg.stage)];
  return { id, minute: Math.round(m), stage: p.seg.stage, text: list[id % list.length] };
}
/** The starting set of invented markers: `n` minutes drawn from the seed, one per cycle where possible. */
export function exampleMarkers(night: Segment[], seed: number, n = 4): ReportMarker[] {
  const rnd = mulberry32(seed);
  const total = nightLength(night);
  return Array.from({ length: n }, (_, i) => markerAt(night, ((i + 0.15 + rnd() * 0.7) / n) * total, i));
}

// ─────────────────────────────── hallucinations and altered states ───────────────────────────────

/**
 * Reported experiences to compare, each with the words used to pull its sentences from the concept pages, and the
 * part of the night that the text ties it to (if any). `sleepLink` is used only to light the hypnogram:
 * onset = the first minutes of the night, waking = its end and awakenings, remWake = REM next to waking.
 */
export const EXPERIENCES = [
  { id: 'voices', label: 'Hearing voices', report: ['heard voices', 'hear voices.'], accounts: ['most common in psychotic', 'commonly hear voices while falling asleep'], limits: ['no single definition'], sleepLink: 'onset' as const },
  { id: 'hypnagogic', label: 'Experiences while falling asleep or waking', report: ['hypnagogic'], accounts: ['especially when falling asleep or waking'], limits: ['no single definition'], sleepLink: 'onset' as const },
  { id: 'paralysis', label: 'Sleep paralysis', report: ['in sleep paralysis a person'], accounts: ['carrying over'], limits: [], sleepLink: 'remWake' as const },
  { id: 'nde', label: 'Near-death experience', report: ['report a near-death experience'], accounts: [], limits: ['near-death experiences remain'], sleepLink: null },
  { id: 'obe', label: 'Out-of-body experience', report: ['during an out-of-body experience'], accounts: [], limits: ['balance organs'], sleepLink: null },
] as const;
export type ExperienceId = (typeof EXPERIENCES)[number]['id'];

/** Minutes of the night the text links an experience to (for lighting the ribbon). */
export function linkedSpans(night: Segment[], link: 'onset' | 'remWake' | null): [number, number][] {
  if (!link) return [];
  const total = nightLength(night);
  if (link === 'onset') {
    const spans: [number, number][] = [[0, Math.min(10, total)], [Math.max(0, total - 10), total]];
    for (const s of night) if (s.stage === 'Wake') spans.push([s.start, s.end]);
    return spans;
  }
  const spans: [number, number][] = [];
  night.forEach((s, i) => {
    if (s.stage !== 'REM') return;
    const nextWake = night[i + 1]?.stage === 'Wake' || i === night.length - 1;
    if (nextWake) spans.push([s.start, Math.min(total, (night[i + 1]?.end ?? s.end))]);
  });
  return spans;
}
