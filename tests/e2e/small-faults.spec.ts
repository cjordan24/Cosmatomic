import { test, expect, type Locator } from '@playwright/test';

// Faults seen on the live site on 2026-12-24: a menu wider than its panel, and phone controls lying over text.
const box = async (l: Locator) => (await l.boundingBox())!;
const apart = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x + a.width <= b.x + 1 || b.x + b.width <= a.x + 1 || a.y + a.height <= b.y + 1 || b.y + b.height <= a.y + 1;

test('Clocks: the "Central body" menu stays inside its panel', async ({ page }) => {
  for (const width of [1265, 1440, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('about:blank');
    await page.goto('/#/time/relativistic-clocks');
    const menu = page.getByLabel('Central body');
    if (width === 390 && !(await menu.isVisible())) continue; // the panel is closed on phones until asked for
    await expect(menu).toBeVisible();
    const row = await box(menu.locator('xpath=ancestor::*[contains(@class,"panel-body")][1]'));
    const m = await box(menu);
    expect(m.x + m.width, `menu at ${width}`).toBeLessThanOrEqual(row.x + row.width + 1);
  }
});

for (const route of ['body', 'proteins']) test(`Phone: the ${route} heading is clear of the model and of "Open in 3D"`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/#/biologic/${route}`);
  const head = page.locator('.stage-head-over');
  await expect(head.locator('h1')).toBeVisible();
  await expect(page.locator('.stage-fill canvas, .stage-fill svg').first()).toBeVisible();
  const [h, view, open, panel] = await Promise.all([box(head), box(page.locator('.stage-fill')), box(page.getByTestId('biologic-s9-open')), box(page.locator('.left-panel'))]);
  expect(apart(h, view), 'heading and model').toBe(true);
  expect(apart(h, open), 'heading and Open in 3D').toBe(true);
  expect(apart(open, panel), 'Open in 3D and the list').toBe(true);
  expect(apart(open, await box(page.locator('.panel-mobile-toggle'))), 'Open in 3D and the details button').toBe(true);
  expect(view.height).toBeGreaterThan(250);
});

test('Phone: the wave lab\'s details button is clear of the Views hub', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/spectral/lab');
  const toggle = page.locator('.panel-mobile-toggle');
  await expect(toggle).toBeVisible();
  expect(apart(await box(toggle), await box(page.locator('.wheel-hub')))).toBe(true);
  await toggle.click();
  await expect(page.locator('#wave-params, .right-panel.mobile-open').first()).toBeVisible();
  expect(apart(await box(toggle), await box(page.locator('.wheel-hub')))).toBe(true);
});
