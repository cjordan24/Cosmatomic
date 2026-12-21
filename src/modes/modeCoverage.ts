/**
 * Phase 32, Stage 9: coverage of the six modes' routes and tabs (the four hubs use environments/coverage.ts).
 *
 * One row per route or tab a reader can open. A row is "covered" only when it has a custom interactive 3D scene
 * (through Scene3D or an existing R3F viewport with an equivalent 2D fallback), a direct entry address that opens a
 * working state, a visible result that changes with a control, and its own Life experiment. Anything else is
 * "partial" or "open" with a note saying what is missing. tests/science/phase32-modes.test.ts checks the rows.
 */
import { COVERAGE_ATOMIC } from './atomic/p32coverage';
import { COVERAGE_BIOLOGIC } from './biologic/p32coverage';
import { COVERAGE_ENGINEERING } from './engineering/p32coverage';
import { COVERAGE_METEOROLOGY } from './meteorology/p32coverage';
import { COVERAGE_COSMIC } from './cosmic/p32coverage';
import { COVERAGE_SPECTRAL } from './spectral/p32coverage';

export type ModeId = 'atomic' | 'biologic' | 'engineering' | 'meteorology' | 'cosmic' | 'spectral';
export interface ModeCoverageRow {
  mode: ModeId;
  /** route slug as in src/App.tsx, plus `?tab=` where the route has tabs, e.g. 'machines?tab=grid' */
  route: string;
  title: string;
  /** full hash address that opens the working interactive state, e.g. '#/engineering/machines?tab=grid&do=coil' */
  entry: string;
  /** what the reader changes and what visibly changes, one line */
  action: string;
  /** '3d' = interactive 3D with a 2D fallback; '3d-no-fallback' = existing 3D without fallback; '2d' = no 3D scene */
  scene: '3d' | '3d-no-fallback' | '2d';
  /** id of the route's Life preset (src/modes/sim/life/modes/<mode>.ts) or null */
  life: string | null;
  status: 'covered' | 'partial' | 'open';
  /** what is missing or limited, honestly */
  note?: string;
}

export const MODE_COVERAGE: ModeCoverageRow[] = [...COVERAGE_ATOMIC, ...COVERAGE_BIOLOGIC, ...COVERAGE_ENGINEERING, ...COVERAGE_METEOROLOGY, ...COVERAGE_COSMIC, ...COVERAGE_SPECTRAL];

export function modeCoverageSummary(rows: ModeCoverageRow[] = MODE_COVERAGE) {
  const by = (m: ModeId) => rows.filter((r) => r.mode === m);
  const modes: ModeId[] = ['atomic', 'biologic', 'engineering', 'meteorology', 'cosmic', 'spectral'];
  return {
    rows: rows.length,
    covered: rows.filter((r) => r.status === 'covered').length,
    partial: rows.filter((r) => r.status === 'partial').length,
    open: rows.filter((r) => r.status === 'open').length,
    perMode: modes.map((m) => ({ mode: m, rows: by(m).length, covered: by(m).filter((r) => r.status === 'covered').length })),
  };
}
