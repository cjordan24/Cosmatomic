/** Phase 32 browser checks: from hub text to a working 3D interaction and back. Offline and deterministic. */
import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../screenshots/phase-32');
mkdirSync(OUT, { recursive: true });
const shot = async (page: Page, name: string) => { await page.waitForTimeout(500); await page.screenshot({ path: join(OUT, `${name}.png`), animations: 'disabled' }); };

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|WebGL|THREE\.WebGLRenderer/i.test(m.text())) errors.push(m.text()); });
});
test.afterEach(() => { expect(errors, errors.join(' | ')).toEqual([]); });

async function readNow(page: Page, label: string): Promise<string> {
  return page.evaluate(`(() => { for (const dt of document.querySelectorAll('dl.kv dt')) if (dt.textContent.trim() === ${JSON.stringify(label)}) return (dt.nextElementSibling ? dt.nextElementSibling.textContent : '').trim(); return ''; })()`) as Promise<string>;
}
/** wait until the readout exists (views load lazily), then return its value */
async function readoutValue(page: Page, label: string): Promise<string> {
  await expect.poll(() => readNow(page, label), { timeout: 15_000 }).not.toBe('');
  return readNow(page, label);
}
/** wait for a readout to reach a value */
const expectReadout = (page: Page, label: string, value: string) => expect.poll(() => readNow(page, label), { timeout: 15_000 }).toBe(value);
/** the 3D canvas drew something: some pixels differ from the corner colour */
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

test('32-01 dimensions hub: "Slice a tesseract" sits under the tagline and opens a working 3D slice', async ({ page }) => {
  await page.goto('/#/dimensions');
  const lead = page.locator('.env-lead a');
  await expect(lead).toHaveText(/Slice a tesseract/);
  // it comes before the long introduction
  const order = await page.evaluate(`!!(document.querySelector('.env-lead').compareDocumentPosition(document.querySelector('.env-intro')) & Node.DOCUMENT_POSITION_FOLLOWING)`);
  expect(order).toBe(true);
  await lead.click();
  await expect(page).toHaveURL(/#\/dimensions\/hypercube-projection\?.*do=slice/);
  await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expectReadout(page, 'Slice points', '8');
  await expectReadout(page, 'Slice segments', '12');
  // the clock starts paused
  await expect(page.getByRole('button', { name: '▶ Play' })).toBeVisible();
  await shot(page, '32-01-slice-3d');
});

test('32-02 slice at w = 1 is a whole cube; beyond the cube it is empty; reset and reload keep the address state', async ({ page }) => {
  await page.goto('/#/dimensions/hypercube-projection?do=slice&mode=slice');
  await page.getByRole('button', { name: /slice exactly on a cell/ }).click();
  await expectReadout(page, 'Slice points', '8');
  await expectReadout(page, 'Slice segments', '12');
  await expect(page).toHaveURL(/c=1(&|$)/);
  await page.reload();
  await expectReadout(page, 'Slice points', '8');
  const slider = page.getByRole('slider', { name: /Slice position c/ });
  await slider.fill('1.5');
  await expectReadout(page, 'Slice points', '0');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expectReadout(page, 'Slice points', '8');
  await expect(page).not.toHaveURL(/c=1\.5/);
});

test('32-03 camera moves leave coordinates alone; Rotate through W changes them', async ({ page }) => {
  await page.goto('/#/dimensions/hypercube-projection?v=13');
  await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
  const before = await readoutValue(page, '#13 transformed');
  expect(before).toBe('(1.00, -1.00, 1.00, 1.00)');
  for (const name of ['Turn view left', 'Tilt view up', 'Zoom in']) await page.getByRole('button', { name }).click();
  expect(await readoutValue(page, '#13 transformed')).toBe(before);
  expect(await readoutValue(page, '#13 original')).toBe(before);
  await page.getByRole('button', { name: 'Rotate through W' }).click();
  await page.getByRole('button', { name: /Rotate 15° in the x–w plane/ }).click();
  const after = await readoutValue(page, '#13 transformed');
  expect(after).not.toBe(before);
  expect(after).toMatch(/^\([-0-9.]+, -1\.00, 1\.00, [-0-9.]+\)$/); // y and z unchanged
  await expect(page).toHaveURL(/a=xw15/);
  // keyboard: arrows on the focused scene rotate through W while that mode is on
  await page.locator('.scene3d-view').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/a=xw30/);
  await shot(page, '32-03-rotate-w');
});

test('32-04 concept actions: lock axes, two-vertex vector; Back returns to the section', async ({ page }) => {
  await page.goto('/#/dimensions');
  await page.locator('#env-geometry').getByRole('link', { name: /Lock axes and count directions/ }).click();
  await expect(page).toHaveURL(/do=axes/);
  await expectReadout(page, 'Free directions', '3');
  await expectReadout(page, 'Vertices left', '8');
  await page.getByRole('checkbox', { name: 'Lock x at +1' }).check();
  await expectReadout(page, 'Free directions', '2');
  await expectReadout(page, 'Vertices left', '4');
  await page.goBack();
  await expect(page).toHaveURL(/#\/dimensions\?s=geometry/);
  await expect(page.locator('#env-h-geometry')).toBeFocused();
  await page.locator('#env-geometry').getByRole('link', { name: /Trace the vector/ }).click();
  await expectReadout(page, 'Length', '4.000');
  await expectReadout(page, '#0 → #15 components', '(2.00, 2.00, 2.00, 2.00)');
});

test('32-05 without WebGL the same state is drawn flat and stays interactive', async ({ page }) => {
  await page.goto('/#/dimensions/hypercube-projection?gl=off&do=slice&mode=slice&c=0.5');
  await expect(page.locator('.scene3d')).toHaveCount(0);
  await expect(page.locator('.hc-wrap[data-renderer="2d"] canvas.sim-canvas')).toBeVisible();
  await expectReadout(page, 'Slice points', '8');
  await page.getByRole('button', { name: /Rotate 15° in the x–w plane/ }).click();
  await expect(page).toHaveURL(/a=xw15/);
});

test('32-06 guided tour steps through five stages', async ({ page }) => {
  await page.goto('/#/dimensions/hypercube-projection');
  await page.getByRole('button', { name: /Guided tour/ }).click();
  await expect(page.getByText('Stage 1 of 5')).toBeVisible();
  await page.getByRole('button', { name: 'Next stage' }).click();
  await page.getByRole('button', { name: 'Next stage' }).click();
  await expect(page.getByText('Stage 3 of 5')).toBeVisible();
  await expect(page).toHaveURL(/a=xw30/);
});

test('32-07 Life: the Dimensions experiment stacks generations and the cut recovers a past board', async ({ page }) => {
  await page.goto('/#/dimensions');
  await page.locator('#env-geometry').getByRole('link', { name: /Life experiment/ }).click();
  await expect(page).toHaveURL(/#\/dimensions\/game-of-life\?p=dimensions-geometry/);
  await expectReadout(page, 'Generation', '0');
  const live0 = await readoutValue(page, 'Live cells');
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Advance one step' }).click();
  await expectReadout(page, 'Generation', '4');
  await page.getByRole('slider', { name: /Cut plane/ }).fill('0');
  await expect(page.getByText('The cut: generation 0')).toBeVisible();
  await page.getByRole('slider', { name: /Generation shown/ }).fill('0');
  await expectReadout(page, 'Live cells', live0);
  await shot(page, '32-07-life-stack');
});

test('32-08 Life classic: draw by keyboard, step, reseed replays exactly', async ({ page }) => {
  await page.goto('/#/sim/game-of-life?p=classic&seed=7');
  const a = await readoutValue(page, 'Live cells');
  await page.getByRole('button', { name: 'Clear board' }).click();
  await expectReadout(page, 'Live cells', '0');
  const board = page.locator('canvas.life-canvas').first();
  await board.focus();
  for (const k of ['Space', 'ArrowRight', 'Space', 'ArrowRight', 'Space']) await page.keyboard.press(k);
  await expectReadout(page, 'Live cells', '3');
  await page.getByRole('button', { name: 'Advance one step' }).click();
  await expectReadout(page, 'Live cells', '3'); // a blinker
  await page.reload();
  await expectReadout(page, 'Live cells', a);
});

test('32-10 time hub: GPS clock race opens a 3D orbit; motion and gravity separate; scrub and reload keep state', async ({ page }) => {
  await page.goto('/#/time');
  await page.locator('.env-lead a').click();
  await expect(page).toHaveURL(/#\/time\/relativistic-clocks\?.*do=gps/);
  await expect(page.locator('.clocks-wrap[data-renderer="3d"] .scene3d')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  const net = parseFloat(await readoutValue(page, 'A gains per day of B'));
  expect(net).toBeGreaterThan(38); expect(net).toBeLessThan(39);
  await page.getByRole('checkbox', { name: 'Include the speed effect' }).uncheck();
  await expectReadout(page, 'Effects included', 'gravity effect only');
  const g = parseFloat(await readoutValue(page, 'A gains per day of B'));
  expect(g).toBeGreaterThan(45); expect(g).toBeLessThan(46);
  await page.getByRole('checkbox', { name: 'Include the speed effect' }).check();
  await page.getByRole('checkbox', { name: 'Include the gravity effect' }).uncheck();
  const v = parseFloat(await readoutValue(page, 'A gains per day of B'));
  expect(v).toBeLessThan(-7); expect(v).toBeGreaterThan(-7.3);
  await page.getByRole('checkbox', { name: 'Include the gravity effect' }).check();
  await page.getByRole('slider', { name: /Elapsed time on clock B/ }).fill('2');
  await expectReadout(page, 'Elapsed on B', '2.00 days');
  const off = parseFloat(await readoutValue(page, 'Offset since the clocks started'));
  expect(Math.abs(off - 2 * net)).toBeLessThan(0.2); // both readouts are rounded for display
  await page.reload();
  await expectReadout(page, 'Elapsed on B', '2.00 days');
  expect(parseFloat(await readoutValue(page, 'A gains per day of B'))).toBe(net); // same orbit after reload
  await expectReadout(page, 'A distance from centre r', '26560.0 km');
  await shot(page, '32-10-clocks-3d');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expectReadout(page, 'Elapsed on B', '0.00 days');
});

test('32-11 time concept actions: speed-only and gravity-only clocks; spacetime entries; fallback', async ({ page }) => {
  await page.goto('/#/time');
  await page.locator('#env-relativity').getByRole('link', { name: /Speed up a clock/ }).click();
  await expectReadout(page, 'Effects included', 'speed effect only');
  expect(parseFloat(await readoutValue(page, 'A gains per day of B'))).toBeLessThan(0);
  await page.goBack();
  await expect(page.locator('#env-h-relativity')).toBeFocused();
  await page.locator('#env-relativity').getByRole('link', { name: /Raise a clock/ }).click();
  await expectReadout(page, 'Effects included', 'gravity effect only');
  expect(parseFloat(await readoutValue(page, 'A gains per day of B'))).toBeGreaterThan(0);
  await page.goto('/#/time/spacetime-diagram?do=cone');
  await page.reload();
  await expectReadout(page, 'Separation of A and C', 'timelike');
  // neutron-star entry gives a defined rate
  await page.goto('/#/time/relativistic-clocks?body=ns&alt=0&circ=0&v=0&ref=far');
  await page.reload();
  expect(parseFloat(await readoutValue(page, 'A gains per day of B'))).toBeLessThan(-1e9);
  // Life: board B shows every second generation of the same run
  await page.goto('/#/time');
  await page.locator('#env-relativity').getByRole('link', { name: /Life experiment/ }).click();
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Advance one step' }).click();
  await expectReadout(page, 'Generation', '3');
  await expectReadout(page, 'Generation shown on B', '2');
  await page.goto('/#/time/relativistic-clocks?do=gps&gl=off');
  await page.reload();
  await expect(page.locator('.clocks-wrap[data-renderer="2d"] canvas.sim-canvas')).toBeVisible();
});

async function storageState(page: Page): Promise<string> {
  return page.evaluate(`(async () => JSON.stringify({ l: { ...localStorage }, s: { ...sessionStorage }, i: indexedDB.databases ? (await indexedDB.databases()).map((d) => d.name + ':' + d.version).sort() : [] }))()`) as Promise<string>;
}

test('32-12 perception hub: rebuild a room from memory; the trial changes no storage, no requests and no address', async ({ page }) => {
  await page.goto('/#/perception');
  await expect(page.locator('.env-lead a')).toHaveText(/Rebuild a room from memory/);
  await page.locator('.env-lead a').click();
  await expect(page).toHaveURL(/#\/perception\/memory-room$/);
  await expect(page.locator('.room-wrap[data-renderer="3d"] .scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expectReadout(page, 'Step', 'Study');
  await expectReadout(page, 'Objects in the room', '6');
  await shot(page, '32-12a-memory-study');

  const url = page.url(), before = await storageState(page);
  const requests: string[] = [];
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url())) requests.push(r.url()); });

  await page.getByRole('button', { name: 'Hide the room' }).click();
  await expectReadout(page, 'Step', 'Hide');
  await page.getByRole('button', { name: 'Rebuild from memory' }).click();
  await expectReadout(page, 'Step', 'Rebuild');
  // two objects, by keyboard-reachable controls only
  await page.getByRole('button', { name: /^Row 1, column 1: empty/ }).click();
  await page.getByLabel('Shape').selectOption('wedge');
  await page.getByLabel('Colour').selectOption('green');
  await page.getByRole('button', { name: /Turn 45° clockwise/ }).click();
  await page.getByRole('button', { name: 'Place here' }).click();
  await expect(page.getByRole('button', { name: 'Row 1, column 1: green wedge, turned 45°' })).toBeVisible();
  await page.getByRole('button', { name: /^Row 3, column 4: empty/ }).click();
  await page.getByLabel('Shape').selectOption('sphere');
  await page.getByRole('button', { name: 'Place here' }).click();
  await page.getByRole('button', { name: 'Overlay the original' }).click();
  await expectReadout(page, 'Step', 'Overlay');
  await expectReadout(page, 'Objects placed', '2 of 6');
  const n = async (l: string) => Number(await readoutValue(page, l));
  const total = (await n('Same cell and turn')) + (await n('Same cell, turned')) + (await n('Moved')) + (await n('Mixed up (right cell, other shape or colour)'));
  expect(total + (await n('Added (not in the room)'))).toBe(2); // every placed object is accounted for once
  expect(total + (await n('Missed'))).toBe(6); // and every original
  await expect(page.locator('.room-diffs li')).toHaveCount(total + (await n('Added (not in the room)')) + (await n('Missed')));
  await shot(page, '32-12b-memory-overlay');

  // the trial left no trace outside React state
  expect(page.url()).toBe(url);
  expect(await storageState(page)).toBe(before);
  expect(requests, requests.join(' ')).toEqual([]);
  // a notebook snapshot would not read the private readouts
  const leaked = await page.evaluate(`[...document.querySelectorAll('main.stage dl')].filter((d) => !d.closest('[data-private]')).some((d) => /Objects placed|Missed/.test(d.textContent))`);
  expect(leaked).toBe(false);

  await page.getByRole('button', { name: 'Clear' }).click();
  await expectReadout(page, 'Step', 'Study');
  await expect(page.locator('.room-result')).toHaveCount(0);
  // reload: same room, no trial
  await page.getByRole('button', { name: 'New room' }).click();
  await expect(page).toHaveURL(/seed=2/);
  await page.reload();
  await expectReadout(page, 'Room number (seed)', '2');
  await expectReadout(page, 'Step', 'Study');
});

test('32-13 memory concept actions: duration and density estimates stay private; Back; Life; fallback', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/perception');
  await page.locator('#env-memory').getByRole('link', { name: /Estimate a scene’s length/ }).click();
  await expect(page).toHaveURL(/do=duration/);
  await expectReadout(page, 'Step', 'Ready');
  const url = page.url();
  await page.getByRole('button', { name: 'Start' }).click();
  await expectReadout(page, 'Step', 'Watching');
  await page.clock.runFor(13_000);
  await expectReadout(page, 'Step', 'Estimating');
  await page.getByRole('slider', { name: /Your estimate/ }).fill('7');
  await page.getByRole('button', { name: 'Submit estimate' }).click();
  await expectReadout(page, 'Your estimate', '7.0 s');
  expect(['6.0 s', '8.0 s', '10.0 s', '12.0 s']).toContain(await readoutValue(page, 'Clock'));
  expect(page.url()).toBe(url);
  await page.getByRole('button', { name: /Replay the scene with the clock/ }).click();
  await expect(page.locator('.room-clock')).toBeVisible();
  await page.clock.runFor(13_000);
  await expectReadout(page, 'Step', 'Compare');
  await page.reload();
  await expectReadout(page, 'Step', 'Ready');
  await expect(page.locator('.room-result')).toHaveCount(0);

  await page.goto('/#/perception');
  await page.locator('#env-memory').getByRole('link', { name: /busy and a quiet scene/ }).click();
  for (const est of ['6', '9']) {
    await page.getByRole('button', { name: /^(Start|Play the next scene)$/ }).click();
    await page.clock.runFor(9_000);
    await page.getByRole('slider', { name: /Your estimate/ }).fill(est);
    await page.getByRole('button', { name: 'Submit estimate' }).click();
  }
  await expectReadout(page, 'Few objects: clock', '8.0 s');
  await expectReadout(page, 'Many objects: clock', '8.0 s');
  expect(Math.abs(parseFloat(await readoutValue(page, 'Busy scene minus quiet scene (your estimates)')))).toBe(3);
  await page.goBack();
  await expect(page.locator('#env-h-memory')).toBeFocused();
  await page.locator('#env-memory').getByRole('link', { name: /Life experiment/ }).click();
  await expect(page).toHaveURL(/p=perception-memory/);
  await page.goto('/#/perception/memory-room?gl=off');
  await page.reload();
  await expect(page.locator('.room-wrap[data-renderer="2d"] svg.room-plan')).toBeVisible();
});

for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`32-09 layout at ${vp.width}×${vp.height}: no sideways overflow; the Simulation bar does not cover the scene`, async ({ page }) => {
    await page.setViewportSize(vp);
    for (const route of ['/#/dimensions', '/#/dimensions/hypercube-projection?do=slice&mode=slice', '/#/dimensions/game-of-life?p=dimensions-geometry', '/#/perception/reaction-time', '/#/time/relativistic-clocks?do=gps', '/#/perception/memory-room']) {
      await page.goto(route);
      await page.waitForTimeout(400);
      const over = (await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')) as number;
      expect(over, route).toBeLessThanOrEqual(1);
      if (vp.width < 900 && route.includes('/', 3) && !route.endsWith('/dimensions')) {
        const t = await page.locator('.panel-mobile-toggle').boundingBox();
        const s = await page.locator('.center-stage.sim-stage').boundingBox();
        expect(t && s && t.y >= s.y + s.height - 1, `${route}: toggle over content`).toBe(true);
      }
    }
    await shot(page, `32-09-${vp.width}`);
  });
}
