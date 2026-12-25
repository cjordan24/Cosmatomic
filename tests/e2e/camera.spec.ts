/** Light section, cameras (#/spectral/camera): menu entry, the twelve tabs, readouts against printed values, phone layout. No screenshots are written. */
import { test, expect } from '@playwright/test';

const errors: string[] = [];
test.beforeEach(({ page }) => { errors.length = 0; page.on('pageerror', (e) => errors.push(e.message)); });
test.afterEach(() => { expect(errors, errors.join(' | ')).toEqual([]); });

const TABS: [string, RegExp, string, RegExp][] = [
  ['Pin-hole', /pin-hole/i, 'Pin-hole result', /0\.574 mm/],
  ['Aperture', /brightness and depth/, 'Aperture result', /8\.98 m/],
  ['Aberrations', /gets it wrong/, 'Aberration result', /µm/],
  ['Distortion', /Bent straight lines/, 'Distortion result', /barrel/],
  ['Colour', /its own focus/, 'Colour result', /94\.9/],
  ['Long lenses', /Long lens/, 'Long lens result', /370\.4 mm/],
  ['Flare & coatings', /Stray reflections/, 'Reflection result', /15/],
  ['Filters', /glare, colour/, 'Filter result', /53\.1/],
  ['Mirrors & prisms', /turn the picture/, 'Prism result', /90(\.0+)? °/],
  ['Shutters', /one line at a time/, 'Shutter result', /57\.3 °/],
  ['Sensor', /On the sensor/, 'Sensor result', /10\.7 µm/],
  ['Film', /On the film/, 'Film result', /2\.64 mm/],
];

test('cameras: reached from the Light menu; every tab opens with its result', async ({ page }) => {
  await page.goto('/#/spectral');
  await page.getByRole('navigation', { name: 'Spectral sections' }).getByRole('button', { name: 'Light ▾' }).click();
  await page.getByRole('menuitem', { name: 'Cameras: glass, sensor & film' }).click();
  await expect(page).toHaveURL(/#\/spectral\/camera$/);
  const nav = page.getByRole('navigation', { name: 'Camera topics' });
  for (const [tab, title, result, value] of TABS) {
    await nav.getByRole('button', { name: tab, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByLabel(result, { exact: true })).toContainText(value);
    await expect(page.getByRole('button', { name: 'Open the 3D model' })).toBeAttached();
  }
});

test('cameras: controls change the physics', async ({ page }) => {
  await page.goto('/#/spectral/camera?tab=aberrations');
  await page.getByRole('button', { name: 'Coma', exact: true }).click();
  await expect(page).toHaveURL(/lens=plano-in/);
  await page.goto('/#/spectral/camera?tab=distortion');
  await page.getByLabel('Where the stop stands').selectOption('behind');
  await expect(page.getByLabel('Distortion result')).toContainText('cushion');
  await page.goto('/#/spectral/camera?tab=filters');
  await page.getByRole('button', { name: 'Remove the glare' }).click();
  await expect(page).toHaveURL(/al=90/);
  await page.goto('/#/spectral/camera?tab=prisms&prism=mirror&tilt=6');
  await expect(page.getByLabel('Prism result')).toContainText('swapped');
  await page.goto('/#/spectral/camera?tab=tele&sep=40');
  await expect(page.getByLabel('Long lens result')).toContainText('no real focus');
});

test('cameras on a phone: no sideways page scroll, the open tab is in sight', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/spectral/camera?tab=film');
  await expect(page.getByRole('heading', { level: 1, name: /On the film/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Film', exact: true })).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
