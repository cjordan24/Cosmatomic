/**
 * Phase 32, Stages 7–8 browser checks. Every new hub action opens its own working state (3D scene drawn, no console
 * errors), the scene falls back to 2D with `gl=off`, and each section's Life experiment loads. Offline, deterministic.
 */
import { test, expect, type Page } from '@playwright/test';
import { STAGE7_ENTRIES, STAGE7_LIFE, STAGE7_LINKS, STAGE7_PAGES } from './phase32-stage7.data';

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL|THREE\.WebGLRenderer/i.test(m.text())) errors.push(m.text()); });
});
test.afterEach(() => { expect(errors, errors.join(' | ')).toEqual([]); });

async function canvasNotBlank(page: Page) {
  return page.evaluate(`(() => {
    const c = document.querySelector('.scene3d-canvas canvas');
    if (!c) return false;
    const g = document.createElement('canvas'); g.width = 64; g.height = 64;
    const x = g.getContext('2d'); x.drawImage(c, 0, 0, 64, 64);
    const d = x.getImageData(0, 0, 64, 64).data; let diff = 0;
    for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 30) diff++;
    return diff > 20;
  })()`) as Promise<boolean>;
}

for (const e of STAGE7_ENTRIES) {
  test(`32-S7 ${e.key}: ${e.to}`, async ({ page }) => {
    await page.goto(`/${e.to}`);
    const scene = page.getByTestId(e.scene);
    await expect(scene).toBeVisible({ timeout: 20_000 });
    if (e.text) await expect(page.locator('main')).toContainText(e.text, { timeout: 15_000 });
    await expect(page.locator('.scene3d-canvas canvas').first()).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => canvasNotBlank(page), { timeout: 20_000 }).toBe(true);
    if (e.act) await e.act(page);
    // the same entry without WebGL draws the 2D fallback
    const sep = e.to.includes('?') ? '&' : '?';
    await page.goto(`/${e.to}${sep}gl=off`);
    await expect(page.getByTestId(e.scene)).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('.scene3d-canvas canvas')).toHaveCount(0);
  });
}

for (const l of STAGE7_LIFE) {
  test(`32-S7 Life ${l.preset}`, async ({ page }) => {
    await page.goto(`/${l.to}`);
    await expect(page.locator(`.life-wrap[data-preset="${l.preset}"]`)).toBeVisible({ timeout: 20_000 });
    await page.getByRole('button', { name: 'Advance one step' }).first().click();
    await expect(page.locator('.life-wrap')).toHaveAttribute('data-generation', '1');
  });
}

for (const l of STAGE7_LINKS) {
  test(`32-S7 link ${l.key}`, async ({ page }) => {
    await page.goto(`/${l.from}`);
    await page.getByTestId(l.link).first().click({ timeout: 30_000 });
    await expect(page).toHaveURL(l.url);
    await expect(page.getByTestId(l.scene)).toBeVisible({ timeout: 20_000 });
  });
}

for (const p of STAGE7_PAGES) {
  test(`32-S7 page ${p.key}`, async ({ page }) => {
    await page.goto(`/${p.to}`);
    await expect(page.getByTestId(p.testid)).toBeVisible({ timeout: 20_000 });
  });
}

test('32-S7 layout at 390 × 844: no sideways overflow on any new entry; screenshots at 390 and 1440', async ({ page }) => {
  test.setTimeout(300_000);
  const routes = [...new Set(STAGE7_ENTRIES.map((e) => e.to.split('?do=')[0] + (e.to.includes('?do=') ? `?do=${e.to.split('?do=')[1].split('&')[0]}` : '')))];
  const over: string[] = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(vp);
    for (const r of routes) {
      await page.goto(`/${r}`);
      await page.waitForTimeout(700);
      const d = (await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')) as number;
      if (d > 1) over.push(`${vp.width}: ${r} (+${d}px)`);
      await page.screenshot({ path: `screenshots/phase-32/s7-${vp.width}-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 70)}.png` });
    }
  }
  expect(over, over.join('\n')).toEqual([]);
});
