/**
 * Phase 32, Stage 7 (frontier sims): pure helpers that pull statements out of a concept page at runtime, so that
 * every sentence these pages show about a theory, an interpretation or an experiment is the registry's own text
 * (research pipeline: R*.json → verify31 → gen31). Nothing here holds a statement of its own.
 */
import type { Concept } from '@/shared/knowledge/schema';

/** a concept as far as these helpers need it (the registry's Concept satisfies it) */
export type ConceptText = Pick<Concept, 'slug' | 'title' | 'summary' | 'levels' | 'misconceptions' | 'openQuestions' | 'evidence'>;

/** split a paragraph into sentences (keeps the full stop; does not split inside numbers such as 0.8) */
export function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z'‘“(])/).map((s) => s.trim()).filter(Boolean);
}

/** every sentence on the page, in reading order: summary, foundational, intermediate, corrections, open questions, evidence */
export function conceptSentences(c: ConceptText): string[] {
  const parts: string[] = [c.summary, ...c.levels.foundational.body, ...(c.levels.intermediate?.body ?? [])];
  for (const m of c.misconceptions ?? []) parts.push(m.correction);
  parts.push(...(c.openQuestions ?? []));
  for (const e of c.evidence ?? []) { parts.push(e.text); if (e.caveat) parts.push(e.caveat); }
  const out: string[] = [];
  for (const p of parts) for (const s of sentences(p)) if (!out.includes(s)) out.push(s);
  return out;
}

/** the first sentence on the page that matches; undefined when the page says nothing that matches */
export function findStatement(c: ConceptText | undefined, pattern: RegExp): string | undefined {
  return c ? conceptSentences(c).find((s) => pattern.test(s)) : undefined;
}

/** every sentence on the page that matches */
export function findStatements(c: ConceptText | undefined, pattern: RegExp): string[] {
  return c ? conceptSentences(c).filter((s) => pattern.test(s)) : [];
}

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };

/** "eleven" → 11, "Five" → 5; undefined for anything else */
export const wordNumber = (w: string): number | undefined => WORDS[w.toLowerCase()];

/**
 * Read a count out of a sentence: `pattern` must capture a number word (or digits) in group 1.
 * Returns undefined when the sentence is missing or the capture is not a number.
 */
export function countIn(sentence: string | undefined, pattern: RegExp): number | undefined {
  if (!sentence) return undefined;
  const m = pattern.exec(sentence);
  if (!m) return undefined;
  return /^\d+$/.test(m[1]) ? Number(m[1]) : wordNumber(m[1]);
}
