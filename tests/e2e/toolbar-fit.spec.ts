import { test, expect } from '@playwright/test';

// Every tool in the top bar must be inside the window: below 1440 px they used to run off the right edge.
const ROUTES = ['atomic', 'cosmic', 'spectral', 'biologic', 'engineering', 'meteorology', 'time', 'dimensions', 'perception', 'traditions', 'explore', 'index', 'sources', 'news', 'news/cosmic'];

for (const width of [390, 768, 901, 1024, 1199, 1200, 1280, 1366, 1439, 1440, 1499, 1500, 1501, 1600, 1799, 1800, 1920, 2199, 2200, 2239, 2240, 2560]) test(`Top bar fits at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 850 });
  for (const route of ROUTES) {
    await page.goto('about:blank'); // a fresh load, so the last page's bar is never measured
    await page.goto(`/#/${route}`);
    await expect(page.locator('.topbar')).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => null));
    const cut = await page.locator('.topbar').evaluate((bar) => Array.from(bar.querySelectorAll('button, input'))
      .map((el) => ({ name: el.getAttribute('aria-label') ?? el.textContent, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && (r.right > innerWidth + 1 || r.left < -1))
      .map(({ name, r }) => `${name} ends at ${Math.round(r.right)}`));
    expect.soft(cut, `${route} at ${width}`).toEqual([]);
  }
});

for (const width of [1024, 1280]) test(`Tools and modes work from the menus at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 720 });
  await page.goto('/#/meteorology');
  await page.getByRole('button', { name: 'More', exact: true }).click();
  const items = page.getByRole('menu', { name: 'More' }).getByRole('menuitem');
  await expect(items.filter({ visible: true })).toHaveCount(11); // the tools only: the section chips are already in the bar
  await expect(items.last()).toBeInViewport({ ratio: 1 });
  await items.last().click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  await page.getByRole('dialog', { name: 'Settings' }).getByRole('button', { name: 'Close', exact: true }).click();
  if (width < 1200) {
    await page.locator('.mode-menu > .chip-menu > button, .mode-menu button').first().click();
    await page.getByRole('menuitem', { name: 'Cosmic', exact: true }).click();
  } else await page.locator('.mode-switch').getByRole('button', { name: 'COSMIC' }).click();
  await expect(page).toHaveURL(/#\/cosmic/);
});
