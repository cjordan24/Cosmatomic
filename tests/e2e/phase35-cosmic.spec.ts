/**
 * Phase 35: the nine cosmic tabs that gained their own scene. For each one: the panel opens in 3D, a control changes
 * the readout and writes the page's address key, and with gl=off the same scene is drawn flat (an SVG with shapes).
 */
import { expect, test } from '@playwright/test';

type Step = { slug: string; entry: string; control: string; key: string; select?: string };
const STEPS: Step[] = [
  { slug: 'hr-lt', entry: '#/cosmic/stars/hr?d=hr&do=3d', control: 'hr-lt-sel', key: 'sel=', select: 'first' },
  { slug: 'relativity-orbits', entry: '#/cosmic/relativity?tab=orbits&do=3d', control: 'relativity-orbits-l', key: 'L=' },
  { slug: 'grtests-gpb', entry: '#/cosmic/grtests?tab=gpb&do=3d', control: 'grtests-gpb-t', key: 's9t=' },
  { slug: 'universe-lensing', entry: '#/cosmic/universe?tab=lensing&do=3d', control: 'universe-lensing-zl', key: 'zl=' },
  { slug: 'ladder-cepheids', entry: '#/cosmic/ladder?tab=cepheids&do=3d', control: 'ladder-cepheids-p', key: 'P=' },
  { slug: 'cmb-spectrum', entry: '#/cosmic/cmb?do=3d', control: 'cmb-spectrum-t', key: 'T=' },
  { slug: 'darkmatter-clusters', entry: '#/cosmic/darkmatter?tab=clusters&do=3d', control: 'darkmatter-clusters-r', key: 'r=' },
  { slug: 'models-galaxy', entry: '#/cosmic/models?tab=galaxy&do=3d', control: 'models-galaxy-g', key: 'g=', select: 'DDO154' },
  { slug: 'gw-catalog', entry: '#/cosmic/gw?do=3d', control: 'gw-catalog-ev', key: 'ev=', select: 'GW170817' },
];

test('35 cosmic: each new scene has a control that changes the readout and the address, and a flat view', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  for (const s of STEPS) {
    await page.goto('/#/'); await page.goto(`/${s.entry}`);
    const scene = page.getByTestId(`cosmic-s9-${s.slug}-scene`);
    await expect(scene, s.slug).toBeVisible({ timeout: 20_000 });
    await expect(scene, s.slug).toHaveAttribute('data-renderer', '3d');
    const readout = page.getByTestId(`cosmic-s9-${s.slug}-readout`);
    const before = await readout.innerText();
    const control = page.getByTestId(`cosmic-s9-${s.control}`);
    if (s.select) await control.selectOption(s.select === 'first' ? { index: 1 } : s.select);
    else { await control.focus(); for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowRight'); }
    await expect.poll(() => readout.innerText(), { message: `${s.slug}: readout changes` }).not.toBe(before);
    expect(page.url(), s.slug).toContain(s.key);
    await expect(page.getByTestId(`cosmic-s9-${s.slug}-life`)).toHaveAttribute('href', /game-of-life\?p=cosmic-/);
    // the same address without WebGL: the flat drawing of the same scene
    await page.goto(`${page.url()}&gl=off`);
    const flat = page.getByTestId(`cosmic-s9-${s.slug}-scene`);
    await expect(flat, s.slug).toHaveAttribute('data-renderer', '2d');
    expect(await flat.locator('svg path, svg circle').count(), `${s.slug}: flat shapes`).toBeGreaterThan(5);
    await expect(flat.locator('canvas')).toHaveCount(0);
    // Reset clears the keys the panel wrote
    await page.getByTestId(`cosmic-s9-${s.slug}-reset`).click();
    await expect.poll(() => page.url(), { message: `${s.slug}: reset` }).not.toContain(s.key);
  }
  expect(errors).toEqual([]);
});
