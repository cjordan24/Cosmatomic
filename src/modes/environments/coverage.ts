/**
 * Phase 32 coverage, derived from the hub specs (no second list to keep in step).
 *
 * One row per environment + section + concept. A row counts as covered only when its section has a lead action and
 * a Life experiment, and the concept has its own action. Everything else is "open". The handoff
 * (HANDOFF_PHASE32.md) quotes these counts; tests/science/phase32.test.ts checks them.
 */
import type { EnvironmentSpec } from './types';

export interface CoverageRow { env: string; section: string; concept: string; action: string | null; life: string | null; status: 'covered' | 'open' }

export function coverageRows(specs: EnvironmentSpec[]): CoverageRow[] {
  return specs.flatMap((spec) => spec.sections.flatMap((s) => s.concepts.map((concept): CoverageRow => {
    const a = s.actions?.[concept] ?? null;
    const covered = !!(a && s.action && s.life);
    return { env: spec.id, section: s.id, concept, action: a?.to ?? null, life: s.life?.preset ?? null, status: covered ? 'covered' : 'open' };
  })));
}

export function coverageSummary(specs: EnvironmentSpec[]) {
  const rows = coverageRows(specs);
  const sections = specs.flatMap((sp) => sp.sections.map((s) => ({ key: `${sp.id}/${s.id}`, done: rows.filter((r) => r.env === sp.id && r.section === s.id).every((r) => r.status === 'covered') })));
  return { placements: rows.length, covered: rows.filter((r) => r.status === 'covered').length, sections: sections.length, sectionsDone: sections.filter((s) => s.done).map((s) => s.key) };
}
