/** Phase 32, Stage 9: coverage rows of the six modes' routes and tabs. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MODE_COVERAGE, modeCoverageSummary } from '@/modes/modeCoverage';
import { PRESETS } from '@/modes/sim/life/presets';

const app = readFileSync('src/App.tsx', 'utf8');

describe('Phase 32 mode coverage', () => {
  it('every routed path of the six modes has at least one coverage row', () => {
    for (const mode of ['atomic', 'biologic', 'engineering', 'meteorology', 'cosmic', 'spectral'] as const) {
      const routing = app.slice(app.indexOf('let view;'));
      const block = routing.split(`mode === '${mode}')`)[1]?.split('else if (mode ===')[0] ?? '';
      const routes = [...block.matchAll(/path\[1\] === '([a-z]+)'/g)].map((m) => m[1]);
      const have = new Set(MODE_COVERAGE.filter((r) => r.mode === mode).map((r) => r.route.split('?')[0].split('/')[0]));
      for (const r of routes) expect(have.has(r), `${mode}/${r}`).toBe(true);
    }
  });
  it('rows are honest: covered means 3D, an entry and a Life experiment; others say what is missing', () => {
    for (const r of MODE_COVERAGE) {
      expect(r.entry.startsWith(`#/${r.mode}`), r.entry).toBe(true);
      if (r.status === 'covered') { expect(r.scene, r.entry).toBe('3d'); expect(r.life, r.entry).toBeTruthy(); }
      else expect((r.note ?? '').length, r.entry).toBeGreaterThan(10);
      if (r.life) expect(PRESETS.some((p) => p.id === r.life), `${r.entry}: ${r.life}`).toBe(true);
    }
  });
  it('Life ids are unique and every mode-route experiment has a question and a limit', () => {
    const ids = PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PRESETS.filter((q) => /^(atomic|biologic|engineering|meteorology|cosmic|spectral)-/.test(q.id))) {
      expect(p.question.trim().endsWith('?'), p.id).toBe(true);
      expect(p.breaks.length, p.id).toBeGreaterThan(40);
    }
  });
  it('the Stage 9 browser fixture lists exactly the covered entries', () => {
    const fx = JSON.parse(readFileSync('tests/e2e/phase32-stage9.data.json', 'utf8'));
    expect(fx).toEqual(MODE_COVERAGE.filter((r) => r.status === 'covered').map((r) => ({ mode: r.mode, entry: r.entry })));
  });
  it('summary', () => {
    const s = modeCoverageSummary();
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(s));
    expect(s.rows).toBeGreaterThan(60);
  });
});
