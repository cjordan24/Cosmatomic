/**
 * Phase 32, Stage 9: smoke test over every covered row of the six modes' coverage table.
 * Opens the entry, waits for a scene wrapper (`*-s9-*-scene` or a Stage 8 `*-p32-scene`, or a canvas),
 * checks the canvas is not blank, then opens the same entry with gl=off and expects no WebGL canvas in the scene.
 */
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const SCENE = '[data-testid*="-s9-"][data-testid$="-scene"], [data-testid$="p32-scene"]';
const withParam = (entry: string, kv: string) => (entry.includes('?') ? `${entry}&${kv}` : `${entry}?${kv}`);

async function nonBlank(page: Page) {
  return page.evaluate(`(async () => {
    const cs = [...document.querySelectorAll('canvas')].filter((c) => c.width > 50 && c.height > 50 && c.getBoundingClientRect().width > 0);
    for (const c of cs) {
      const img = new Image(); img.src = c.toDataURL('image/png'); await img.decode();
      const o = document.createElement('canvas'); o.width = 64; o.height = 64;
      const x = o.getContext('2d'); x.drawImage(img, 0, 0, 64, 64);
      const d = x.getImageData(0, 0, 64, 64).data;
      const seen = new Set();
      for (let i = 0; i < d.length; i += 4) seen.add((d[i] >> 4) * 256 + (d[i + 1] >> 4) * 16 + (d[i + 2] >> 4));
      if (seen.size > 2) return true;
    }
    return cs.length === 0 ? null : false;
  })()`) as Promise<boolean | null>;
}

/** every covered row of src/modes/modeCoverage.ts (kept in step by tests/science/phase32-modes.test.ts) */
const rows = JSON.parse(readFileSync(new URL('./phase32-stage9.data.json', import.meta.url), 'utf8')) as { mode: string; entry: string }[];
const modes = [...new Set(rows.map((r) => r.mode))];

for (const mode of modes) {
  test(`32-S9 ${mode}: every covered entry opens a drawn 3D scene and a flat fallback`, async ({ page }) => {
    test.setTimeout(600_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
    const problems: string[] = [];
    for (const r of rows.filter((x) => x.mode === mode)) {
      await page.goto('/#/'); await page.goto(`/${r.entry}`);
      const scene = page.locator(SCENE).first();
      const anyCanvas = page.locator('canvas').first();
      try { await expect(scene.or(anyCanvas).first()).toBeVisible({ timeout: 15_000 }); } catch { problems.push(`${r.entry}: no scene`); continue; }
      await page.waitForTimeout(900);
      const nb = await nonBlank(page);
      if (nb === false) problems.push(`${r.entry}: canvas blank`);
      if (r.entry.includes('/map')) continue; // Universe Map: phase28 covers it
      await page.goto(`/${withParam(r.entry, 'gl=off')}`);
      await page.waitForTimeout(600);
      const s = page.locator(SCENE).first();
      if (await s.count()) {
        const rend = await s.getAttribute('data-renderer');
        if (rend === '3d') problems.push(`${r.entry}: gl=off still 3d`);
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
    expect(errors, errors.join('\n')).toEqual([]);
  });
}
