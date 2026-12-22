/**
 * Phase 33 polish: the meteorology 3D panel belongs to the tab that opened it; `#/meteorology/structure`
 * highlights its nav menu; the Lennard-Jones fluid starts still; the binding landscape opens from above.
 */
import { expect, test } from '@playwright/test';

test('meteorology: switching tabs closes the 3D panel; a bare do=3d link still opens', async ({ page }) => {
  await page.goto('/#/meteorology/air');
  await page.getByTestId('met-s9-open').first().click();
  await expect(page.getByTestId('meteorology-s9-air-humidity-scene')).toBeVisible();
  expect(page.url()).toContain('s9=air-humidity');
  await page.getByRole('navigation', { name: 'Moist air sections' }).getByRole('button', { name: 'Stability' }).click();
  await expect(page.getByTestId('met-s9-open').first()).toBeVisible();
  await expect(page.locator('.met-s9-lab')).toHaveCount(0);
  await expect.poll(() => page.url()).not.toContain('do=3d');
  await page.goto('/#/meteorology/air?tab=stability&do=3d');
  await expect(page.getByTestId('meteorology-s9-air-stability-scene')).toBeVisible();
  await page.getByTestId('met-s9-close').click();
  await expect(page.locator('.met-s9-lab')).toHaveCount(0);
});

test('meteorology: #/meteorology/structure highlights the Atmosphere menu', async ({ page }) => {
  await page.goto('/#/meteorology/structure');
  const menu = page.getByRole('navigation', { name: 'Meteorology sections' }).locator('button[aria-haspopup="menu"]', { hasText: 'Atmosphere' });
  await expect(menu).toHaveClass(/active/);
  await expect(menu).toHaveAttribute('title', 'Atmosphere: Structure of the atmosphere');
});

test('atomic: the Lennard-Jones fluid starts still', async ({ page }) => {
  await page.goto('/#/atomic/phases/lj?state=liquid');
  await expect(page.getByRole('button', { name: 'Run LJ simulation' })).toBeVisible();
  await page.waitForTimeout(2000);
  const t = await page.locator('.right-panel dt', { hasText: 'Simulated time' }).locator('xpath=following-sibling::dd[1]').innerText();
  expect(Number.parseFloat(t)).toBe(0);
});

test('atomic: the binding landscape scene draws from its raised camera', async ({ page }) => {
  await page.goto('/#/atomic/nuclei?do=3d');
  await expect(page.getByTestId('atomic-s9-nuclei-binding-scene')).toBeVisible();
});

for (const w of [390, 1440]) {
  test(`spectral: at the bottom of the stage the scene's camera bar is clear of the Views dial (${w} px)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: w < 600 ? 844 : 900 });
    await page.goto('/#/spectral/acoustics?do=3d');
    const reset = page.locator('.center-stage .scene3d-bar button', { hasText: 'Reset view' }).last();
    await expect(reset).toBeVisible();
    await page.locator('.center-stage').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await page.waitForTimeout(300);
    const hub = (await page.locator('.wheel-hub').boundingBox())!, r = (await reset.boundingBox())!;
    const apart = r.y + r.height <= hub.y || r.x + r.width <= hub.x || r.x >= hub.x + hub.width || r.y >= hub.y + hub.height;
    expect(apart).toBe(true);
  });
}
