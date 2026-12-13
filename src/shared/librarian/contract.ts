/**
 * The Librarian — contract (Expansion Wave 1). Deterministic; no LLM, no network, no API keys.
 * Engine (Team E1–E3) implements in this folder:
 *   corpus.ts  → export function buildCorpus(): LibDoc[]   (reads ONLY the knowledge layer, the
 *                relationship registry, nav items and the encyclopedia — never a private list)
 *   engine.ts  → export function interpret(query: string, corpus: LibDoc[]): LibResult
 * Interface (Team E4) implements src/ui/Librarian.tsx against LibResult only.
 *
 * Invariant: every LibHit.route comes from a LibDoc in the corpus. The engine never invents routes,
 * titles or answers. Comparisons return the two concept docs (+ an existing comparison view if any).
 */

import type { Fidelity } from '@/shared/knowledge/schema';

export type LibDocType = 'concept' | 'simulation' | 'glossary' | 'view' | 'entity' | 'encyclopedia' | 'index-section';

export interface LibDoc {
  id: string;          // registry-style id, e.g. 'concept:mitosis', 'simulation:ohms-law', 'view:#/biologic/cells'
  type: LibDocType;
  title: string;
  aliases: string[];
  /** discipline id or mode name, for category filters */
  category: string;
  /** plain text used for excerpts */
  text: string;
  keywords: string[];
  route: string;
  /** concept docs: which levels exist */
  levels?: ('foundational' | 'intermediate' | 'advanced')[];
  /** concept slugs (for related suggestions / "what before X") */
  prerequisites?: string[];
  related?: string[];
  /** simulation docs: the spec's fidelity badge (W4 contract change, proposed by T-E4) */
  fidelity?: Fidelity;
}

export type Intent = 'explain' | 'define' | 'show' | 'open' | 'find' | 'compare' | 'research' | 'simulate' | 'learn-before' | 'equation' | 'browse-index' | 'unknown';

export interface LibHit {
  doc: LibDoc;
  score: number;
  /** matched query terms, for highlighting */
  matched: string[];
  excerpt: string;
  /** e.g. 'fuzzy: "mitosys" → "mitosis"' */
  why?: string;
  /** route with level/section applied, e.g. '#/index/concept/gravity?level=foundational' */
  route: string;
}

export interface LibResult {
  query: string;
  normalized: string;
  intent: Intent;
  level?: 'foundational' | 'intermediate' | 'advanced';
  typeFilter?: LibDocType;
  /** set only when the top hit is unambiguous (clear score margin) and the intent is navigational */
  direct?: LibHit;
  hits: LibHit[];
  /** for compare intents: the resolved pair, else undefined */
  compare?: [LibHit, LibHit];
  /** spelling suggestions ("did you mean") drawn from corpus vocabulary only */
  suggestions: string[];
  /** related concept docs when hits are few */
  related: LibHit[];
  /** human-readable note when nothing matches, or the request is out of scope */
  notice?: string;
}
