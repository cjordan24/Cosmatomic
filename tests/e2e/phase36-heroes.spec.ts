import { expect, test, type Page } from '@playwright/test';

/** Phase 36: the living models that open the eleven primary tabs. */
const TABS: [route: string, mode: 'conway' | 'volumetric'][] = [
  ['', 'conway'], ['atomic', 'volumetric'], ['cosmic', 'volumetric'], ['spectral', 'conway'], ['biologic', 'volumetric'], ['engineering', 'volumetric'],
  ['meteorology', 'conway'], ['time', 'conway'], ['dimensions', 'conway'], ['perception', 'volumetric'], ['traditions', 'conway'],
];
const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (/too many active webgl|context lost/i.test(m.text())) errors.push(m.text()); });
});
test.afterEach(() => { expect(errors, errors.join(' | ')).toEqual([]); });

const model = (page: Page) => page.locator('.automaton');
const view = (page: Page) => page.locator('.automaton-view');
const generation = (page: Page) => model(page).evaluate((e) => Number((e as unknown as { dataset: Record<string, string> }).dataset.generation));
const scrolled = (page: Page, box = '.hero-shell') => page.locator(box).evaluate((e) => (e as unknown as { scrollTop: number }).scrollTop);
/** holds the model and waits until two pictures in a row are the same */
async function still(page: Page): Promise<string> {
  let last = '';
  for (let i = 0; i < 40; i++) { const now = (await view(page).screenshot()).toString('base64'); if (now === last) return now; last = now; await page.waitForTimeout(150); }
  throw new Error('the held model never came to rest');
}
/** mean difference between two pictures, 0…255 */
const differ = (page: Page, a: string, b: string): Promise<number> => page.evaluate(`(async () => {
  const px = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
  const [p, q] = [await px('${a}'), await px('${b}')]; let n = 0; for (let i = 0; i < p.length; i++) n += Math.abs(p[i] - q[i]); return n / p.length;
})()`) as Promise<number>;

for (const [route, mode] of TABS) {
  test(`36-01 ${route || 'home'}: a ${mode} model opens the tab and evolves by itself`, async ({ page }) => {
    await page.goto(`/#/${route}`);
    await expect(model(page)).toHaveCount(1);
    await expect(model(page)).toHaveAttribute('data-automaton', mode);
    await expect(model(page)).toHaveAttribute('data-running', 'true');
    await expect(view(page).locator('canvas')).toBeVisible();
    const a = await generation(page);
    await expect.poll(() => generation(page), { timeout: 20_000 }).toBeGreaterThan(a + 2);
    expect(Number(await model(page).getAttribute('data-population'))).toBeGreaterThan(0);
  });
}

test('36-02 dragging, pinching and keys move the camera, reset brings it back, and life goes on meanwhile', async ({ page }) => {
  await page.goto('/#/biologic');
  const box = (await view(page).boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.getByRole('button', { name: 'Hold model still' }).click();
  const start = await still(page);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 120, y + 40, { steps: 6 }); await page.mouse.up();
  const turned = await still(page); expect(turned).not.toBe(start);
  await page.keyboard.down('Control'); await page.mouse.wheel(0, -200); await page.keyboard.up('Control');
  const closer = await still(page); expect(closer).not.toBe(turned); expect(await scrolled(page)).toBe(0);
  await view(page).focus(); await page.keyboard.press('ArrowLeft'); expect(await still(page)).not.toBe(closer);
  await page.getByRole('button', { name: 'Reset model' }).click(); await page.waitForTimeout(1200);
  const back = await still(page); expect(await differ(page, start, back)).toBeLessThan(0.2 * await differ(page, start, turned));
  await expect(model(page)).toHaveAttribute('data-running', 'false');
  await page.getByRole('button', { name: 'Hold model still' }).click();
  const g = await generation(page);
  await page.mouse.move(x, y); await page.mouse.down();
  for (let i = 0; i < 20; i++) { await page.mouse.move(x + i * 6, y); await page.waitForTimeout(100); }
  expect(await generation(page)).toBeGreaterThan(g); await page.mouse.up();
});

test('36-03 a plain scroll over the model scrolls the page; the model rests off screen and wakes on return', async ({ page }) => {
  await page.goto('/#/meteorology');
  await expect(model(page)).toHaveAttribute('data-running', 'true');
  const box = (await view(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.wheel(0, 300);
  await expect.poll(() => scrolled(page)).toBeGreaterThan(200);
  await page.locator('.hero-shell').evaluate((e) => { (e as unknown as { scrollTop: number }).scrollTop = 0; });
  await page.getByRole('button', { name: 'To the atmosphere' }).click();
  await expect(model(page)).toHaveAttribute('data-running', 'false');
  await expect(page.getByRole('heading', { name: /structure of the atmosphere/i })).toBeInViewport();
  const g = await generation(page); await page.waitForTimeout(1200); expect(await generation(page)).toBe(g);
  await page.locator('.hero-rail').click();
  await expect(model(page)).toHaveAttribute('data-running', 'true');
  await expect.poll(() => generation(page), { timeout: 15_000 }).toBeGreaterThan(g);
});

test('36-04 an address with a state opens at the page; inner pages have no opening; coming back stays at the page', async ({ page }) => {
  await page.goto('/#/biologic?sel=mitochondrion');
  await expect(model(page)).toHaveCount(1);
  await expect(page.locator('.hero-page')).toBeInViewport({ ratio: 0.95 });
  await page.goto('/#/cosmic/mars'); await expect(page.locator('.timeline')).toBeVisible(); await expect(model(page)).toHaveCount(0);
  await page.evaluate("location.hash = '#/cosmic'"); await expect(model(page)).toHaveCount(1);
  await expect(page.locator('.timeline')).toBeInViewport({ ratio: 0.95 });
  await page.goto('/#/time?s=biological'); await expect(model(page)).toHaveCount(1);
});

test('36-05 going round every tab repeatedly leaves one model, a steady number of canvases and no growing memory', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page), seen: number[] = [];
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); const { usedSize } = await cdp.send('Runtime.getHeapUsage'); return usedSize / 1e6; };
  await page.goto('/#/');
  for (let round = 0; round < 4; round++) {
    for (const [route] of TABS) {
      await page.evaluate((r) => { (globalThis as unknown as { location: { hash: string } }).location.hash = `#/${r}`; }, route);
      await expect(page.locator(`[data-hero="${route || 'home'}"]`)).toHaveCount(1); await expect(model(page)).toHaveCount(1);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(900); // three.js releases the last contexts a moment after a page closes
    expect(await page.locator('canvas').count()).toBeLessThanOrEqual(2); seen.push(await heap());
  }
  expect(seen[3], `heap after each round, MB: ${seen.map((n) => n.toFixed(1)).join(', ')}`).toBeLessThan(seen[1] * 1.15 + 3);
});

test('36-06 reduced motion: grown but still, and it runs only when asked', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/#/dimensions');
  await expect(model(page)).toHaveAttribute('data-running', 'false'); expect(Number(await model(page).getAttribute('data-population'))).toBeGreaterThan(50);
  const g = await generation(page); await page.waitForTimeout(1000); expect(await generation(page)).toBe(g);
  await page.getByRole('button', { name: 'Hold model still' }).click();
  await expect.poll(() => generation(page), { timeout: 15_000 }).toBeGreaterThan(g);
});

test('36-07 without 3D every tab still shows a living, turnable drawing', async ({ page }) => {
  for (const [route] of TABS) {
    await page.goto(`/#/${route}?gl=off`);
    const flat = page.locator('.automaton-flat'); await expect(flat).toBeVisible();
    const g = await generation(page); await expect.poll(() => generation(page), { timeout: 15_000 }).toBeGreaterThan(g);
    const painted = await flat.evaluate((c) => { const k = c as unknown as { width: number; height: number; getContext(t: string): { getImageData(x: number, y: number, w: number, h: number): { data: number[] } } }; const d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
    expect(painted, route).toBeGreaterThan(500);
    await page.goto('about:blank');
  }
});

test('36-08 at phone, tablet and desktop width words, model and buttons stay apart and nothing runs off the side', async ({ page }) => {
  for (const [width, height] of [[390, 844], [820, 1100], [1440, 900], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const route of ['', 'cosmic', 'traditions']) {
      await page.goto(`/#/${route}`); await expect(page.locator(`[data-hero="${route || 'home'}"]`)).toBeVisible(); await expect(page.locator('.tab-hero')).toHaveCount(1);
      const at = `${width} ${route || 'home'}`;
      const m = (await page.locator('.hero-model').boundingBox())!;
      for (const s of ['.hero-copy h1, .hero-copy .hero-title', '.hero-copy .hero-cta, .hero-copy .env-lead-action']) {
        const c = (await page.locator(s).first().boundingBox())!;
        const apart = c.x + c.width <= m.x + 1 || c.x >= m.x + m.width - 1 || c.y >= m.y + m.height - 1 || c.y + c.height <= m.y + 1;
        expect(apart, `${at}: ${s} over the model`).toBe(true);
        expect(c.x + c.width, at).toBeLessThanOrEqual(width); expect(c.y + c.height, `${at}: ${s} below the fold`).toBeLessThanOrEqual(height);
      }
      expect(m.height, at).toBeGreaterThan(200); expect(m.width, at).toBeGreaterThan(300);
      expect(await page.locator('.hero-shell').evaluate((e) => (e as unknown as { scrollWidth: number; clientWidth: number }).scrollWidth - (e as unknown as { clientWidth: number }).clientWidth), at).toBeLessThanOrEqual(1);
      expect(await view(page).evaluate((e) => (globalThis as unknown as { getComputedStyle(e: unknown): { touchAction: string } }).getComputedStyle(e).touchAction)).toBe('pan-y');
    }
  }
});
