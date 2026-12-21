/**
 * Simulation registry (Expansion T-C1): every SimulationSpec in one list. Domain agents own their spec files;
 * this file only aggregates. Directory entries for existing views come from ./existing.ts (manifest D5).
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';
import { SPECS as BIOLOGY_SPECS } from './biology/specs';
import { SPECS as ELECTRICITY_SPECS } from './electricity/specs';
import { SPECS as ATMOSPHERE_SPECS } from './atmosphere/specs';
import { SPECS as ADDITIONAL_SPECS } from './additional/specs';
import { EXISTING_SIMS } from './existing';
// Phase 31 environments
import { SPECS as TIME_SPECS } from './time/specs';
import { SPECS as DIMENSIONS_SPECS } from './dimensions/specs';
import { SPECS as PERCEPTION_SPECS } from './perception/specs';
// Phase 32
import { SPECS as LIFE_SPECS } from './life/specs';
import { SPECS as TRADITIONS_SPECS } from './traditions/specs';
// Phase 32, Stage 7
import { SPECS as QUANTUM_SPECS } from './quantum/specs';
import { SPECS as SENSES_SPECS } from './senses/specs';
import { SPECS as FRONTIER_SPECS } from './frontier/specs';
import { SPECS as ATTENTION_SPECS } from './attention/specs';
import { SPECS as TIMEKEEPING_SPECS } from './timekeeping/specs';
import { SPECS as COSMOS_SPECS } from './cosmos/specs';

export const SIMULATIONS: SimulationSpec[] = [
  ...BIOLOGY_SPECS,
  ...ELECTRICITY_SPECS,
  ...ATMOSPHERE_SPECS,
  ...ADDITIONAL_SPECS,
  ...TIME_SPECS,
  ...DIMENSIONS_SPECS,
  ...PERCEPTION_SPECS,
  ...LIFE_SPECS,
  ...TRADITIONS_SPECS,
  ...QUANTUM_SPECS,
  ...SENSES_SPECS,
  ...FRONTIER_SPECS,
  ...ATTENTION_SPECS,
  ...TIMEKEEPING_SPECS,
  ...COSMOS_SPECS,
  ...EXISTING_SIMS,
];

const BY_SLUG = new Map<string, SimulationSpec>();
for (const s of SIMULATIONS) if (!BY_SLUG.has(s.slug)) BY_SLUG.set(s.slug, s);

/** first spec with this slug (duplicates are a data error; tests should flag them) */
export const getSimulation = (slug: string): SimulationSpec | undefined => BY_SLUG.get(slug);

/** slugs that occur more than once (should be empty) */
export function duplicateSimulationSlugs(list: SimulationSpec[] = SIMULATIONS): string[] {
  const seen = new Set<string>(), dup = new Set<string>();
  for (const s of list) (seen.has(s.slug) ? dup : seen).add(s.slug);
  return [...dup];
}
