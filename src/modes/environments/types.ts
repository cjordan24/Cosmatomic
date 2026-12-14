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
}

export interface EnvPage { slug: string; title: string; summary: string; load: () => Promise<{ default: ComponentType }> }

export interface EnvironmentSpec {
  id: EnvironmentId;
  intro: string[];
  /** distinctions the environment must keep visible (e.g. physical vs experienced time) */
  distinctions?: { title: string; text: string }[];
  sections: EnvSection[];
  pages?: EnvPage[];
}
