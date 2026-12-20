/**
 * Knowledge layer — shared contract (Expansion Wave 1). See research/expansion/EXPANSION_MANIFEST.md §Contracts.
 *
 * ONE registry for concepts, glossary terms and simulations. The Index (#/index), the Librarian
 * (command search), the relationship explorer and every concept page read from here; nobody keeps a
 * second catalogue. Each concept and simulation is also registered as an entity in
 * src/shared/scientific-relationships/registry.ts (ids `concept:<slug>`, `simulation:<slug>`), so it
 * joins the existing relationship graph and RelatedLinks.
 *
 * AUTHORSHIP (differs from the encyclopedia): encyclopedia entries are verbatim quotes. Concept text is
 * written for Voyager Ventures in plain language and is labelled as such in the UI. Rules:
 *  - Only textbook-established statements in `established` fields; hypotheses / open questions go in
 *    `openQuestions` and are rendered with an explicit "unresolved" label.
 *  - Every numeric value in text comes from a cited source (`sources`) or a constant in
 *    src/core/constants/constants.ts. No invented figures, dates, names or study results.
 *  - `sources` holds Source-index ids only (src/shared/sources/sources.ts or
 *    src/shared/knowledge/sources-knowledge.ts). A new source may be added only if its URL was opened
 *    and checked in the session that adds it (record `verifiedOn`). tests/science/knowledge.test.ts
 *    fails on any unknown id.
 */

/** Stable slug: lowercase a–z, 0–9, hyphens. Never renamed once published (routes and links depend on it). */
import type { ComponentType } from 'react';

export type Slug = string;

export type Discipline =
  | 'physics' | 'astronomy' | 'chemistry' | 'biology' | 'earth' | 'atmosphere' | 'mathematics' | 'engineering'
  // Phase 31 (Gate 31A): disciplines for the Time, Dimensions, Perception and Traditions environments.
  | 'psychology' | 'philosophy' | 'anthropology' | 'history';

/**
 * Phase 31 (Gate 31A): the status of a piece of KNOWLEDGE. This is not data provenance (Observed/Derived/Simulated/
 * Illustrative/Hypothetical, src/core/provenance) and not simulation fidelity (`Fidelity`); it says how settled a
 * statement is. Only concepts that carry an `evidence` ledger use it; the concept page renders each status with its
 * own label so established findings and open questions never look alike.
 */
export type KnowledgeStatus =
  | 'established'           // established empirical finding
  | 'supported-unresolved'  // evidence-supported but unresolved
  | 'theoretical'           // theoretical model or interpretation
  | 'speculative'           // speculative hypothesis
  | 'philosophical'         // philosophical position
  | 'cultural-record'       // historical and cultural documentation
  | 'reported-experience'   // subjective reported experience
  | 'unsupported';          // unsupported or discredited explanation

export const KNOWLEDGE_STATUS_LABEL: Record<KnowledgeStatus, string> = {
  established: 'Established finding',
  'supported-unresolved': 'Supported, unresolved',
  theoretical: 'Theory or interpretation',
  speculative: 'Speculative hypothesis',
  philosophical: 'Philosophical position',
  'cultural-record': 'Historical or cultural record',
  'reported-experience': 'Reported experience',
  unsupported: 'Unsupported or discredited',
};

export interface EvidenceItem {
  status: KnowledgeStatus;
  /** one sentence on the status of a specific claim */
  text: string;
  /** sample limits, replication status, effect-size uncertainty, correlation vs causation; '' when none */
  caveat?: string;
  /** Source-index ids */
  sources: string[];
}

export type Level = 'foundational' | 'intermediate' | 'advanced';

export interface Equation {
  /** plain-text/Unicode form, e.g. "V = I·R" (no LaTeX dependency) */
  expr: string;
  name?: string;
  /** every symbol in `expr`, with meaning and SI unit */
  variables: { symbol: string; meaning: string; unit?: string }[];
  /** when the equation holds / breaks down */
  validity?: string;
}

export interface Misconception { claim: string; correction: string }

export interface LevelText {
  /** 1–4 short paragraphs */
  body: string[];
  /** optional ordered steps ("how it works, step by step") */
  steps?: string[];
}

export interface Concept {
  /** registry id is `concept:${slug}`; route is `#/index/concept/${slug}` */
  slug: Slug;
  title: string;
  /** alternative names, abbreviations, common misspellings are NOT aliases (the Librarian handles typos) */
  aliases: string[];
  discipline: Discipline;
  /** path of taxonomy node ids from the discipline root to this concept's parent, e.g. ['biology','cell-biology','cell-reproduction'] */
  taxonomy: string[];
  /** one-sentence plain-language summary (≤ 160 chars); used in search excerpts and the A–Z index */
  summary: string;
  levels: { foundational: LevelText; intermediate?: LevelText; advanced?: LevelText };
  analogy?: { text: string; limits: string };
  examples?: string[];
  equations?: Equation[];
  misconceptions?: Misconception[];
  /** short historical notes; only with a source that supports them */
  history?: { text: string; source: string }[];
  /** clearly labelled unresolved questions / active research */
  openQuestions?: string[];
  /**
   * "In other fields" (Wave 4, user decision 2026-12-13): when the same idea is a separate concept in another
   * discipline, explain how it operates there: what that field uses it for, the conventions it brings, and how
   * the two pages relate. One entry per discipline. `concept` must be a real slug in that discipline, and
   * the page linked back should list this one. Text follows the same sourcing rule as the body.
   */
  crossField?: { discipline: Discipline; concept: Slug; text: string[] }[];
  /** concept slugs to read first */
  prerequisites: Slug[];
  /** concept slugs that are related but not prerequisites */
  related: Slug[];
  /** simulation slugs (SimulationSpec.slug) that demonstrate this concept */
  simulations: Slug[];
  /** existing app routes that cover this concept in depth (e.g. '#/biologic/cells') */
  views: { label: string; route: string }[];
  /** glossary term slugs defined on this page */
  terms: Slug[];
  /** Source-index ids */
  sources: string[];
  /** extra search words (not shown) */
  keywords?: string[];
  /** Phase 31: overall status of the subject (e.g. a quantum interpretation is 'theoretical'); absent = textbook-established */
  status?: KnowledgeStatus;
  /** Phase 31: status-labelled statements ("Status of knowledge" section) */
  evidence?: EvidenceItem[];
}

export interface GlossaryTerm {
  slug: Slug;
  term: string;
  aliases?: string[];
  /** one or two plain-language sentences */
  definition: string;
  discipline: Discipline;
  /** concept that explains it fully */
  concept?: Slug;
  sources?: string[];
}

/**
 * How faithful a simulation is. Shown as a badge on every simulation; the Librarian and Index display it too.
 *  - 'quantitative': solves stated equations; numbers on screen follow from inputs.
 *  - 'qualitative': real relationships (signs, trends, ratios) but simplified / not to scale.
 *  - 'conceptual': a labelled illustration of a sequence or mechanism; not a predictive model.
 */
export type Fidelity = 'quantitative' | 'qualitative' | 'conceptual';

export interface SimulationSpec {
  /** registry id `simulation:${slug}`; route `#/sim/${slug}` unless `existingRoute` is set */
  slug: Slug;
  title: string;
  discipline: Discipline;
  summary: string;
  fidelity: Fidelity;
  /** what the model leaves out; rendered verbatim under the canvas */
  limitations: string[];
  /** equations actually implemented (empty for conceptual) */
  equations?: Equation[];
  /** concepts it demonstrates */
  concepts: Slug[];
  keywords?: string[];
  sources: string[];
  /** set when an EXISTING view already is this simulation (directory entry only, no new code) */
  existingRoute?: string;
  /** lazy component loader for new simulations (absent when existingRoute is set) */
  load?: () => Promise<{ default: ComponentType }>;
}

/** Taxonomy node (textbook table of contents). Concepts attach to the deepest node in their `taxonomy`. */
export interface TaxonomyNode {
  id: string;
  label: string;
  /** optional one-line description */
  blurb?: string;
  children?: TaxonomyNode[];
  /** existing views that belong under this heading (shown in the Index alongside concepts) */
  views?: { label: string; route: string }[];
}

export const conceptRoute = (slug: Slug) => `#/index/concept/${slug}`;
export const simulationRoute = (s: Pick<SimulationSpec, 'slug' | 'existingRoute'>) => s.existingRoute ?? `#/sim/${s.slug}`;
export const glossaryRoute = (slug: Slug) => `#/index/glossary?term=${slug}`;
