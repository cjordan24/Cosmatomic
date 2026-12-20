/** Phase 31 browser verification (four environments: time, dimensions, perception, traditions). Offline/deterministic. */
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../screenshots/phase-31');
mkdirSync(OUT, { recursive: true });
const INDEX = join(OUT, 'captures.json');
const log: Record<string, string> = existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : {};
async function shot(page: Page, name: string, description: string) {
  await page.waitForTimeout(600);
  await page.screenshot({ path: join(OUT, `${name}.png`), animations: 'disabled' });
  log[`${name}.png`] = description;
  writeFileSync(INDEX, JSON.stringify(log, null, 2));
}
const errors: string[] = [];
test.beforeEach(({ page }) => { page.on('pageerror', (e) => errors.push(e.message)); });
test.afterEach(() => { expect(errors, errors.join(' | ')).toEqual([]); });

const ENVS: Array<{ hash: string; title: RegExp }> = [
  { hash: 'time', title: /^Time$/ },
  { hash: 'dimensions', title: /Alternate Dimensions/ },
  { hash: 'perception', title: /Psychology & Perception/ },
  { hash: 'traditions', title: /Magic, Religion, Sorcery/ },
];

test('31-00 landing shows the four environment portals and each one enters its hub', async ({ page }) => {
  await page.goto('/');
  for (const title of ['Time', 'Alternate Dimensions', 'Psychology & Perception', 'Magic, Religion, Sorcery & Mysticism']) {
    await expect(page.getByRole('button', { name: `Enter ${title}` })).toBeAttached();
  }
  await shot(page, '31-00-landing', 'Landing page with the four new environment portals (Time, Dimensions, Perception, Traditions) below the existing portals.');
});

for (const env of ENVS) {
  test(`31-hub ${env.hash}: hub renders with sections, concepts and a legend`, async ({ page }) => {
    await page.goto(`/#/${env.hash}`);
    await expect(page.locator('h1').first()).toContainText(env.title);
    await expect(page.locator('section.env-section')).not.toHaveCount(0);
    await expect(page.locator('section.env-section h2').first()).toBeVisible();
    await page.getByRole('button', { name: 'How settled is it?' }).click();
    await expect(page.locator('.env-legend')).toBeVisible();
    await shot(page, `31-hub-${env.hash}`, `${env.hash} hub: intro, section chips, concept list with status badges and the status legend.`);
  });
}

test('31-sim time: a registered simulation opens in place inside its environment', async ({ page }) => {
  await page.goto('/#/time/relativistic-clocks');
  await expect(page.locator('h1')).not.toContainText('Not found');
  await shot(page, '31-sim-relativistic-clocks', 'Relativistic clocks simulation opened in place under the Time environment.');
});

test('31-sim dimensions: a double-slit simulation opens in place', async ({ page }) => {
  await page.goto('/#/dimensions/electron-double-slit');
  await expect(page.locator('h1')).not.toContainText('Not found');
  await shot(page, '31-sim-double-slit', 'Electron double-slit simulation opened in place under Alternate Dimensions.');
});

test('31-sim perception: a Müller-Lyer simulation opens in place', async ({ page }) => {
  await page.goto('/#/perception/muller-lyer');
  await expect(page.locator('h1')).not.toContainText('Not found');
  await shot(page, '31-sim-muller-lyer', 'Müller-Lyer simulation opened in place under Psychology & Perception.');
});

test('31-timeline traditions: the timeline page loads', async ({ page }) => {
  await page.goto('/#/traditions/timeline');
  await expect(page.locator('h1')).not.toContainText('Not found');
  await shot(page, '31-traditions-timeline', 'Timeline of documented traditions page under Traditions.');
});

test('31-unknown: an unknown environment sub-route says it is not found', async ({ page }) => {
  await page.goto('/#/time/no-such-simulation');
  await expect(page.locator('h1')).toContainText('Not found');
});

test('31-mobile 390px: hub has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/perception');
  await expect(page.locator('h1').first()).toBeVisible();
  const overflow = await page.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  expect(overflow, 'horizontal overflow px').toBeLessThanOrEqual(0);
  await shot(page, '31-mobile-perception', 'Perception hub at 390 px wide, no horizontal overflow.');
});

test('31-entry index: the Index page lists the four environments and each link enters its hub', async ({ page }) => {
  await page.goto('/#/index');
  const envs = page.getByRole('navigation', { name: 'Environments' });
  await expect(envs.getByRole('link')).toHaveCount(4);
  await envs.getByRole('link', { name: 'Alternate Dimensions' }).click();
  await expect(page).toHaveURL(/#\/dimensions$/);
  await expect(page.locator('h1').first()).toContainText('Alternate Dimensions');
  await shot(page, '31-entry-index', 'Index page with the four environment links in a row under the Index tabs (desktop entry point).');
});

// Visual-review fixes (Phase 31, fix 1 and 2). Each one failed before its fix.
test('31-fit: every environment hub keeps the top bar inside 1440 px and shows its environment chip', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const env of ENVS) {
    await page.goto(`/#/${env.hash}`);
    await expect(page.locator('h1').first()).toContainText(env.title);
    const right = await page.locator('.topbar-actions').evaluate((el) => el.getBoundingClientRect().right);
    expect(right, `${env.hash}: top-bar icons right edge`).toBeLessThanOrEqual(1440);
    await expect(page.locator('header.topbar .chip', { hasText: /^(TIME|DIMENSIONS|PERCEPTION|TRADITIONS) ▾$/ }).first()).toBeVisible(); // first: the mobile menu repeats the chip
  }
});

test('31-landing caption: the source caption sits below the new ENTER buttons at 1280 and 1440 px', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/#/');
    const foot = await page.locator('.landing-foot').boundingBox();
    expect(foot, 'caption box').not.toBeNull();
    for (const name of ['time', 'dimensions', 'perception', 'traditions']) {
      const cta = await page.locator(`.portal.${name} .cta`).boundingBox();
      expect(cta, `${name} ENTER box`).not.toBeNull();
      expect(cta!.y + cta!.height, `${name} ENTER bottom vs caption top at ${width} px`).toBeLessThanOrEqual(foot!.y);
    }
  }
});

test('31-perception status: the status line does not cover the controls at 390 px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/#/perception/reaction-time', '/#/perception/muller-lyer']) {
    await page.goto(route);
    const msg = await page.locator('p.sim-message.inline').boundingBox();
    const clear = await page.getByRole('button', { name: 'Clear results' }).boundingBox();
    expect(msg, `${route}: status line`).not.toBeNull();
    expect(clear, `${route}: Clear results`).not.toBeNull();
    const overlaps = msg!.y < clear!.y + clear!.height && msg!.y + msg!.height > clear!.y;
    expect(overlaps, `${route}: status line overlaps Clear results`).toBe(false);
  }
});

test('31-sim readouts: slider values print to four significant figures', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#/time/relativistic-clocks');
  await expect(page.locator('.sim-control-value').first()).toBeVisible(); // the simulation renders lazily
  const values = await page.locator('.sim-control-value').allTextContents();
  expect(values.length).toBeGreaterThan(0);
  for (const v of values) expect(v.split(' ')[0].length, v).toBeLessThanOrEqual(8);
});

test('31-timeline axis: the BCE and CE tick labels do not overlap', async ({ page }) => {
  await page.goto('/#/traditions/timeline');
  await expect(page.locator('svg text', { hasText: '3000 BCE' }).first()).toBeAttached(); // the axis renders lazily
  const boxes = await page.locator('svg text').evaluateAll((els) => els
    .filter((e) => /(BCE|CE)$/.test(e.textContent ?? ''))
    .map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent ?? '', l: r.left, r: r.right }; }));
  expect(boxes.length).toBeGreaterThan(3);
  boxes.sort((a, b) => a.l - b.l);
  for (let i = 1; i < boxes.length; i++) expect(boxes[i].l, `${boxes[i - 1].t} vs ${boxes[i].t}`).toBeGreaterThanOrEqual(boxes[i - 1].r);
});
