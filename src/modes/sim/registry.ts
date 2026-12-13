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

export const SIMULATIONS: SimulationSpec[] = [
  ...BIOLOGY_SPECS,
  ...ELECTRICITY_SPECS,
  ...ATMOSPHERE_SPECS,
  ...ADDITIONAL_SPECS,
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
