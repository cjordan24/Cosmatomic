/**
 * Phase 31 (Gate 31A) environment contract. An environment is a curated route through the ONE knowledge registry:
 * it lists concept slugs, simulation slugs and existing views; it owns no concepts of its own. Pages that are not
 * simulations (timelines, comparison tables) are `pages`, lazy-loaded at #/<env>/<slug>.
 *
 * Text here is navigation and framing written for Voyager. Factual statements belong in concepts (with sources),
 * not in these files. `gaps` lists research areas the brief asked for that are not covered yet, so the hub says so.
 */
import type { ComponentType } from 'react';
import type { Slug } from '@/shared/knowledge/schema';
import type { EnvironmentId } from '@/shared/environments';

export interface EnvView { label: string; route: string; note?: string }

/**
 * Phase 32: a specific thing to do, shown as an ordinary link ("Slice a tesseract"). `to` is a full hash route and
 * must open a working interactive state directly (tests/science/phase32.test.ts checks that it resolves).
 */
export interface EnvAction { label: string; to: string }

/** Phase 32: a section's own Game of Life experiment (a preset id in src/modes/sim/life/presets.ts) */
export interface EnvLife { preset: string; question: string }

export interface EnvSection {
  id: string;
  title: string;
  blurb: string;
  /** concept slugs (src/shared/knowledge); unknown slugs fail tests/science/phase31.test.ts */
  concepts: Slug[];
  /** simulation slugs (src/modes/sim/registry); new ones open at #/<env>/<slug>, existing ones at their existingRoute */
  sims?: Slug[];
  /** existing views reused as they are */
  views?: EnvView[];
  /** slugs of this environment's `pages` */
  pages?: string[];
  /** research areas not covered yet (shown as such) */
  gaps?: string[];
  /** Phase 32: the section's lead action, shown under its blurb */
  action?: EnvAction;
  /** Phase 32: one action per concept slug, shown beside the concept */
  actions?: Record<Slug, EnvAction>;
  /** Phase 32: the section's Game of Life experiment */
  life?: EnvLife;
}

export interface EnvPage { slug: string; title: string; summary: string; load: () => Promise<{ default: ComponentType }> }

export interface EnvironmentSpec {
  id: EnvironmentId;
  feature?: ComponentType;
  intro: string[];
  /** distinctions the environment must keep visible (e.g. physical vs experienced time) */
  distinctions?: { title: string; text: string; action?: EnvAction }[];
  /** Phase 32: the one action shown under the tagline, before the introduction */
  lead?: EnvAction;
  sections: EnvSection[];
  pages?: EnvPage[];
}
