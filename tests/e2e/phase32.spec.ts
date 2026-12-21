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

/** a capture with one part of a long page scrolled to the top (the 3D picture and the panels under it sit far apart) */
const shotAt = async (page: Page, selector: string, name: string) => {
  await page.locator(selector).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await shot(page, name);
};
const NO_CONTACT = 'No source in this collection documents contact between';

test('32-14 traditions hub: turn the archive, compare two records, documented links apart from resemblances; reload, Back, fallback', async ({ page }) => {
  await page.goto('/#/traditions');
  const lead = page.locator('.env-lead a');
  await expect(lead).toHaveText(/Turn the archive of dated records/);
  const order = await page.evaluate(`!!(document.querySelector('.env-lead').compareDocumentPosition(document.querySelector('.env-intro')) & Node.DOCUMENT_POSITION_FOLLOWING)`);
  expect(order).toBe(true);
  await lead.click();
  await expect(page).toHaveURL(/#\/traditions\/timeline$/); // do=archive is the default state, so the address is clean
  await expect(page.locator('.arch-scene[data-renderer="3d"] .scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expect(page.locator('#arch-h')).toBeFocused();
  // what the page had before is still there: heading, count, the list in date order and a citation on every entry
  await expect(page.locator('h1#tl-h')).toHaveText('Timeline of documented traditions');
  await expect(page.getByText('34 of 34 entries')).toBeVisible();
  await expect(page.locator('ol.env-list > li')).toHaveCount(34);
  expect(await page.locator('ol.env-list > li').evaluateAll((els) => els.every((li) => li.querySelector('button[data-source]')))).toBe(true);
  await expect(page.getByTestId('archive-compare')).toContainText('Choose record A and record B');

  // from the origins section, so that Back has a section to return to
  await page.goBack();
  await page.locator('#env-origins .env-actions').getByRole('link', { name: /Turn the archive: time, theme and record type/ }).click();
  await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);

  // a pair WITH a documented link, chosen with the two lists (reachable by keyboard)
  const a = page.getByTestId('archive-a'), b = page.getByTestId('archive-b');
  await expect(b).toBeDisabled();
  await a.focus();
  await a.selectOption('first-ghost-dance-tavibo');
  await expect(page.getByTestId('archive-selected')).toContainText('First Ghost Dance (Tävibo)');
  await b.focus();
  await b.selectOption('wovoka-ghost-dance');
  const documented = page.getByTestId('archive-documented'), resemblance = page.getByTestId('archive-resemblance');
  await expect(documented.locator('ul.arch-links > li')).toHaveCount(1);
  await expect(documented).toContainText('Wovoka revived the movement');
  await expect(documented.locator('button[data-source]').first()).toBeVisible(); // the link carries its source
  await expect(documented).not.toContainText(NO_CONTACT);
  await expect(resemblance.locator('li').first()).toContainText('Both entries are filed under the theme "movement" in this collection.');
  await expect(page.getByTestId('archive-dates')).toContainText('Earlier: First Ghost Dance (Tävibo)');
  await expect(page).toHaveURL(/sel=first-ghost-dance-tavibo&cmp=wovoka-ghost-dance/);
  await shotAt(page, '.arch-scene', 'stage5-timeline-3d-1440');
  await shotAt(page, '[data-testid="archive-compare"]', 'stage5-timeline-compare-1440');

  // a pair WITHOUT one: the documented block says so, and what the two share is listed apart as resemblance
  await a.selectOption('atrahasis-sippar-tablet');
  await b.selectOption('dasilva-tehrani-folktales-2016');
  await expect(documented.locator('ul.arch-links')).toHaveCount(0);
  await expect(documented).toContainText(`${NO_CONTACT} "Atrahasis epic tablet from Sippar" and "Folktale phylogeny study"`);
  await expect(documented).toContainText('resemblance only');
  await expect(resemblance.locator('li')).toHaveText(['Both entries are filed under the theme "mythology" in this collection.']);
  await expect(page.getByTestId('archive-selected')).toContainText('No documented link in this collection touches this entry.');

  // the two kinds of line switch on separately, and the legend counts them
  const legend = page.getByTestId('archive-legend');
  await expect(legend).toContainText('8 documented links are recorded in all');
  await page.getByTestId('archive-links').check();
  await expect(legend).toContainText('8 documented links drawn among the entries shown');
  await expect(legend).not.toContainText('resemblance lines drawn');
  await page.getByTestId('archive-like').check();
  await expect(legend).toContainText(/\d+ resemblance lines drawn/);
  await expect.poll(() => canvasNotBlank(page)).toBe(true);
  await shotAt(page, '.arch-scene', 'stage5-timeline-3d-lines-1440');

  // regrouping by region opens the table of counts; a cell sets the filters
  await page.getByTestId('archive-by').selectOption('region');
  const table = page.getByTestId('archive-crosstab').locator('table');
  await expect(table).toBeVisible();
  await expect(table.locator('thead th')).toHaveText(['Region', 'Archaeological record', 'Textual record', 'Institutional record', 'Scholarly interpretation']);
  const cells = await table.locator('tbody td').allTextContents();
  expect(cells.reduce((n, t) => n + Number(t), 0)).toBe(34);

  // the address holds the whole view; a reload gives it back
  await expect(page).toHaveURL(/sel=atrahasis-sippar-tablet/);
  for (const part of ['cmp=dasilva-tehrani-folktales-2016', 'by=region', 'links=1', 'like=1']) expect(page.url()).toContain(part);
  const shared = page.url();
  await page.reload();
  await expect(page.getByTestId('archive-a')).toHaveValue('atrahasis-sippar-tablet');
  await expect(page.getByTestId('archive-b')).toHaveValue('dasilva-tehrani-folktales-2016');
  await expect(page.getByTestId('archive-by')).toHaveValue('region');
  await expect(page.getByTestId('archive-links')).toBeChecked();
  await expect(page.getByTestId('archive-like')).toBeChecked();
  await expect(page.getByTestId('archive-documented')).toContainText(NO_CONTACT);
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  expect(page.url()).toBe(shared);

  // a filter that leaves the chosen records out clears the choice and says so
  await page.getByRole('group', { name: 'Filters' }).locator('select').first().selectOption('divination');
  await expect(page.getByText('2 of 34 entries')).toBeVisible();
  await expect(page.locator('ol.env-list > li')).toHaveCount(2);
  await expect(page.getByTestId('archive-a')).toHaveValue('');
  await expect(page.getByTestId('archive-notice')).toContainText(/no longer include records A and B, so those choices were cleared/);

  // reset: clean address, nothing chosen, everything listed again
  await page.getByTestId('archive-reset').click();
  await expect(page).toHaveURL(/#\/traditions\/timeline$/);
  await expect(page.getByTestId('archive-a')).toHaveValue('');
  await expect(page.getByTestId('archive-links')).not.toBeChecked();
  await expect(page.getByText('34 of 34 entries')).toBeVisible();

  // Back returns to the section the action was in
  await page.goBack();
  await expect(page).toHaveURL(/#\/traditions\?s=origins/);
  await expect(page.locator('#env-h-origins')).toBeFocused();

  // without WebGL the same state is drawn flat and stays usable
  await page.goto('/#/traditions/timeline?gl=off&sel=first-ghost-dance-tavibo&links=1');
  await page.reload();
  await expect(page.locator('.scene3d-canvas')).toHaveCount(0);
  const flat = page.locator('.arch-scene[data-renderer="2d"] svg.arch-flat');
  await expect(flat).toBeVisible();
  await expect(flat.locator('.arch-link-line')).toHaveCount(8);
  await expect(page.getByTestId('archive-a')).toHaveValue('first-ghost-dance-tavibo');
  await page.getByRole('button', { name: 'Compare with this entry' }).first().click();
  await expect(page.getByTestId('archive-documented').locator('ul.arch-links > li')).toHaveCount(1);
  await expect(page.getByText('34 of 34 entries')).toBeVisible();
  await expect(page.locator('ol.env-list > li')).toHaveCount(34);
});

test('32-15 traditions origins and myth: every hub action opens its own working state; evidence desk; Life; 390 px', async ({ page }) => {
  const A = () => page.getByTestId('archive-a'), B = () => page.getByTestId('archive-b');
  const cards = () => page.getByTestId('evidence-card');
  const layer = (k: string) => page.getByTestId(`evidence-layer-${k}`);
  const KINDS = ['term', 'finding', 'history', 'open', 'misconception', 'record'];
  const subject = async (slug: string) => { await expect(page.locator('h1#ev-h')).toHaveText('Evidence desk'); await expect(page.getByTestId('evidence-concept')).toHaveValue(slug); };
  const noLink = async (a: string, b: string) => {
    await expect(A()).toHaveValue(a); await expect(B()).toHaveValue(b);
    await expect(page.getByTestId('archive-documented')).toContainText(NO_CONTACT);
    await expect(page.getByTestId('archive-documented').locator('ul.arch-links')).toHaveCount(0);
    await expect(page.locator('#arch-compare-h')).toBeFocused();
  };
  /** [hub section or 'card', link text, what must be true on arrival] */
  const journeys: [string, RegExp, () => Promise<void>][] = [
    ['origins', /^Turn the archive: time, theme and record type in three dimensions/, async () => {
      await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
      await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
      await expect(page.locator('#arch-h')).toBeFocused();
    }],
    ['origins', /^Regroup the records by theme, region and type/, async () => {
      await expect(page.getByTestId('archive-by')).toHaveValue('region');
      await expect(page.getByTestId('archive-crosstab').locator('table tbody tr')).toHaveCount(15);
      await expect(page.locator('#arch-crosstab-h')).toBeFocused();
      await page.getByTestId('archive-by').selectOption('theme');
      await expect(page.getByTestId('archive-crosstab').locator('table thead th').first()).toHaveText('Theme');
    }],
    ['origins', /^Put the two terms side by side with their sources/, async () => {
      await subject('animism-and-shamanism');
      await expect(layer('term')).toBeChecked(); await expect(layer('finding')).not.toBeChecked();
      await expect(cards()).toHaveCount(2);
      expect(await cards().evaluateAll((els) => els.map((e) => e.getAttribute('data-card-id')))).toEqual(['term.animism', 'term.shamanism']);
      await expect(page.locator('.ev-slot[data-slot="A"]')).toHaveAttribute('data-card-id', 'term.animism');
      await expect(page.locator('.ev-slot[data-slot="B"]')).toHaveAttribute('data-card-id', 'term.shamanism');
      await expect(page.locator('.ev-slot button[data-source]')).toHaveCount(2);
      await expect(page.getByTestId('evidence-compare-result')).toContainText('Same kind of statement');
    }],
    ['origins', /^Read the statements that carry stated limits/, async () => {
      await subject('ritual-and-social-cohesion');
      await expect(page.getByTestId('evidence-limits')).toBeChecked();
      await expect(cards()).toHaveCount(2);
      expect(await cards().evaluateAll((els) => els.every((e) => e.getAttribute('data-kind') === 'finding' && !!e.querySelector('.ev-limits') && !!e.querySelector('button[data-source]')))).toBe(true);
      // the filter is real: switching it off and choosing all layers shows more
      await page.getByTestId('evidence-reset').click();
      await expect(cards()).toHaveCount(4);
      await expect(page).toHaveURL(/#\/traditions\/evidence\?c=ritual-and-social-cohesion$/);
    }],
    ['origins', /^Read a divination record with its source/, async () => {
      await expect(page.getByRole('group', { name: 'Filters' }).locator('select').first()).toHaveValue('divination');
      await expect(page.getByText('2 of 34 entries')).toBeVisible();
      await expect(A()).toHaveValue('shang-oracle-bones');
      await expect(page.getByTestId('archive-selected')).toContainText('Shang oracle-bone divination');
      await expect(page.getByTestId('archive-selected').locator('button[data-source]').first()).toBeVisible();
      await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
      await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
    }],
    ['origins', /^Sort the statements into layers by kind/, async () => {
      await subject('mysticism-and-mystical-experience');
      for (const k of KINDS) await expect(layer(k)).toBeChecked();
      await expect(page.locator('section[data-layer]')).toHaveCount(6);
      await expect(cards()).toHaveCount(8);
      await expect(page.getByText('No entries of this kind yet.')).toHaveCount(2);
      await layer('finding').uncheck();
      await expect(cards()).toHaveCount(3);
    }],
    ['myth', /^Compare two records and see what is documented between them/, async () => {
      await expect(A()).toHaveValue('first-ghost-dance-tavibo'); await expect(B()).toHaveValue('wovoka-ghost-dance');
      await expect(page.getByTestId('archive-documented').locator('ul.arch-links > li')).toHaveCount(1);
      await expect(page.getByTestId('archive-documented')).not.toContainText(NO_CONTACT);
      await expect(page.locator('#arch-compare-h')).toBeFocused();
    }],
    ['myth', /^Check two mythology records for a cited link/, async () => {
      await expect(page.getByRole('group', { name: 'Filters' }).locator('select').first()).toHaveValue('mythology');
      await noLink('atrahasis-sippar-tablet', 'dasilva-tehrani-folktales-2016');
    }],
    ['myth', /^Separate statements, open question and record/, async () => {
      await subject('mesopotamian-flood-narratives-and-transmission');
      for (const k of KINDS) await expect(layer(k)).toBeChecked();
      await expect(page.locator('[data-testid="evidence-card"][data-kind="finding"]')).toHaveCount(2);
      await expect(page.locator('[data-testid="evidence-card"][data-kind="open"]')).toHaveCount(1);
      await expect(page.locator('[data-testid="evidence-card"][data-card-id="record.atrahasis-sippar-tablet"]')).toContainText('cites the same source');
    }],
    ['myth', /^Check two novels in the archive for a cited link/, async () => {
      await noLink('twain-connecticut-yankee', 'zelazny-lord-of-light');
      await expect(page.getByTestId('archive-resemblance')).toContainText('Both entries cite the same source.');
    }],
    ['card', /^Draw documented links apart from resemblances/, async () => {
      await expect(page.getByTestId('archive-links')).toBeChecked(); await expect(page.getByTestId('archive-like')).toBeChecked();
      await expect(page.getByTestId('archive-legend')).toContainText('8 documented links drawn');
      await expect(page.locator('#arch-lines')).toBeFocused();
    }],
    ['card', /^Show only the three record layers of the archive/, async () => {
      await expect(page.getByTestId('archive-layer-s')).not.toBeChecked();
      for (const l of ['a', 't', 'i']) await expect(page.getByTestId(`archive-layer-${l}`)).toBeChecked();
      await expect(page.locator('#arch-layers')).toBeFocused();
    }],
  ];
  await page.goto('/#/traditions');
  // the hub offers exactly these: one action per concept in the two sections, plus the section and Life links
  await expect(page.locator('#env-origins a[data-action]')).toHaveCount(7);
  await expect(page.locator('#env-myth a[data-action]')).toHaveCount(5);
  // Stage 6: lead + one per concept + Life in each of the later sections
  for (const [id, n] of [['mind', 8], ['society', 5], ['science', 6]] as const) await expect(page.locator(`#env-${id} a[data-action]`)).toHaveCount(n);
  for (const [where, name, check] of journeys) {
    const scope = where === 'card' ? page.locator('.env-distinctions') : page.locator(`#env-${where}`);
    await scope.getByRole('link', { name }).click();
    await expect(page).toHaveURL(/#\/traditions\/(timeline|evidence)/);
    await check();
    await page.goto(where === 'card' ? '/#/traditions' : `/#/traditions?s=${where}`);
    await expect(page.locator('.env-lead a')).toBeVisible();
  }
  // Back from an action returns to its section with the heading focused
  await page.locator('#env-myth').getByRole('link', { name: /^Check two novels/ }).click();
  await expect(B()).toHaveValue('zelazny-lord-of-light');
  await page.goBack();
  await expect(page).toHaveURL(/#\/traditions\?s=myth/);
  await expect(page.locator('#env-h-myth')).toBeFocused();
  // the evidence desk is also listed as a page of the section
  await page.locator('#env-myth').getByRole('link', { name: 'Evidence desk' }).click();
  await subject('defining-magic-religion-and-sorcery');

  // both Life experiments open from their sections and run with two boards
  for (const [id, preset, la, lb] of [['origins', 'traditions-origins', 'Live · Close spacing', 'Live · Wide spacing'], ['myth', 'traditions-myth', 'Live · Board A (seed motif-a)', 'Live · Board B (independent seed motif-b)']]) {
    await page.goto('/#/traditions');
    await page.locator(`#env-${id}`).getByRole('link', { name: /Life experiment/ }).click();
    await expect(page).toHaveURL(new RegExp(`#/traditions/game-of-life\\?p=${preset}`));
    await expectReadout(page, 'Generation', '0');
    await expect(page.locator('canvas.life-canvas')).toHaveCount(2);
    const a0 = await readoutValue(page, la), b0 = await readoutValue(page, lb);
    expect(Number(a0)).toBeGreaterThan(0); expect(Number(b0)).toBeGreaterThan(0);
    for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Advance one step' }).click();
    await expectReadout(page, 'Generation', '6');
    expect(Number(await readoutValue(page, 'Cells that differ'))).toBeGreaterThan(0);
    expect(Number(await readoutValue(page, la))).toBeGreaterThan(0);
    await page.getByRole('slider', { name: /Generation shown/ }).fill('0');
    await expectReadout(page, la, a0); await expectReadout(page, lb, b0);
    if (id === 'origins') await shot(page, 'stage5-life-origins-1440');
    await page.goBack();
    await expect(page.locator(`#env-h-${id}`)).toBeFocused();
  }

  // a page keeps its state when only the address changes, so each capture starts from a reload (as the tests above do)
  await page.goto('/#/traditions/evidence?c=mysticism-and-mystical-experience&show=layers');
  await page.reload();
  await subject('mysticism-and-mystical-experience');
  await shot(page, 'stage5-evidence-1440');
  await shotAt(page, '#ev-h-entries', 'stage5-evidence-layers-1440');
  await page.goto('/#/traditions/evidence?c=animism-and-shamanism&show=terms');
  await page.reload();
  await subject('animism-and-shamanism');
  await shotAt(page, '#ev-h-compare', 'stage5-evidence-terms-1440');
  await page.goto('/#/traditions');
  await shot(page, 'stage5-hub-1440');

  // 390 × 844: nothing runs off the side
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/#/traditions', '/#/traditions/timeline', '/#/traditions/timeline?do=compare&sel=first-ghost-dance-tavibo&cmp=wovoka-ghost-dance&links=1&like=1&flat=0', '/#/traditions/timeline?do=regroup', '/#/traditions/timeline?gl=off&flat=1&links=1',
    '/#/traditions/evidence?c=animism-and-shamanism&show=terms', '/#/traditions/evidence?c=mysticism-and-mystical-experience&show=layers', '/#/traditions/game-of-life?p=traditions-myth']) {
    await page.goto(route);
    await page.reload();
    await page.waitForTimeout(500);
    const over = (await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')) as number;
    expect(over, route).toBeLessThanOrEqual(1);
    // these pages scroll inside .env-page, so that box must not scroll sideways either, and no control may run past its edge
    const inner = (await page.evaluate(`(() => { const el = document.querySelector('.env-page'); return el ? el.scrollWidth - el.clientWidth : 0; })()`)) as number;
    expect(inner, `${route} (.env-page)`).toBeLessThanOrEqual(1);
    const cut = (await page.evaluate(`[...document.querySelectorAll('.env-page select, .env-page button, .env-page a, .env-page p')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !e.closest('.arch-flat-scroll, .arch-table-scroll') && r.right > window.innerWidth + 1; }).map((e) => e.tagName + ':' + (e.textContent || '').slice(0, 40))`)) as string[];
    expect(cut, `${route}: ${cut.join(' | ')}`).toEqual([]);
    if (route.includes('do=compare')) { await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true); await shotAt(page, '.arch-scene', 'stage5-timeline-3d-390'); await shotAt(page, '[data-testid="archive-compare"]', 'stage5-timeline-compare-390'); }
    if (route.includes('show=layers')) { await shot(page, 'stage5-evidence-390'); await shotAt(page, '#ev-h-entries', 'stage5-evidence-layers-390'); }
    if (route.endsWith('show=terms')) await shotAt(page, '#ev-h-compare', 'stage5-evidence-terms-390');
  }
});

test('32-16 traditions society: trace a movement through its documented links; trial records by period with gaps; reload, Back, fallback', async ({ page }) => {
  await page.goto('/#/traditions');
  await page.locator('#env-society').getByRole('link', { name: /^Trace a movement through its documented links/ }).click();
  await expect(page).toHaveURL(/#\/traditions\/timeline\?.*do=trace.*sel=first-ghost-dance-tavibo/);
  await expect(page.locator('#arch-trace-h')).toBeFocused();
  await expect(page.locator('.scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expect(page.getByTestId('archive-trace-summary')).toContainText('3 documented links lead to 3 other entries');
  await expect(page.getByTestId('archive-trace-panel').locator('ol.arch-trace > li')).toHaveCount(4);
  await expect(page.getByTestId('archive-trace-panel').locator('ol.arch-trace > li').first()).toHaveAttribute('data-record', 'first-ghost-dance-tavibo');
  await shot(page, 'stage6-trace-3d');
  // change one thing: another start gives another chain
  await page.getByTestId('archive-a').selectOption('free-african-society');
  await expect(page.getByTestId('archive-trace-summary')).toContainText('1 documented link leads to 1 other entry');
  await page.getByTestId('archive-a').selectOption('shang-oracle-bones');
  await expect(page.getByTestId('archive-trace-summary')).toContainText('No documented link in this collection touches');
  await page.getByTestId('archive-trace').uncheck();
  await expect(page.getByTestId('archive-trace-panel')).toContainText('Tick “Trace documented links from record A”');
  await expect(page).toHaveURL(/trace=0/); // the entry state starts with the trace on, so switching it off is written
  await page.getByTestId('archive-reset').click();
  await expect(page.getByTestId('archive-a')).toHaveValue('');
  await page.goBack();

  // witch trials: period filter with gaps, nothing estimated
  await page.goto('/#/traditions');
  await page.locator('#env-society').getByRole('link', { name: /^Filter trial records to 1450–1800/ }).click();
  await expect(page).toHaveURL(/do=period.*theme=persecution.*from=1450.*to=1800|do=period.*from=1450.*to=1800.*theme=persecution/);
  await expect(page.locator('#arch-period-h')).toBeFocused();
  const gaps = page.getByTestId('archive-gaps');
  await expect(gaps).toContainText('4 entries under the filters fall in 1450 CE to 1800 CE');
  await expect(gaps.locator('li')).toHaveText(['1450 CE to 1485 CE', '1488 CE to 1519 CE', '1778 CE to 1800 CE']);
  await expect(gaps).toContainText('no missing total is estimated');
  await page.getByTestId('archive-from').fill('1520');
  await expect(gaps).toContainText('3 entries under the filters fall in 1520 CE to 1800 CE');
  await expect(gaps.locator('li')).toHaveText(['1778 CE to 1800 CE']);
  await expect(page).toHaveURL(/from=1520/);
  await page.reload();
  await expect(page.getByTestId('archive-from')).toHaveValue('1520');
  await expect(gaps.locator('li')).toHaveText(['1778 CE to 1800 CE']);
  await shot(page, 'stage6-period');
  await page.getByTestId('archive-period-on').uncheck();
  await expect(page).not.toHaveURL(/from=/);

  // political authority and mutual aid open their own traces; Back returns to the section
  await page.goto('/#/traditions');
  await page.locator('#env-society').getByRole('link', { name: /^Trace the Zhou mandate claim/ }).click();
  await expect(page.getByTestId('archive-trace-summary')).toContainText('1 documented link leads to 1 other entry');
  await expect(page.getByTestId('archive-trace-panel')).toContainText('Eastern Zhou');
  await page.goBack();
  await expect(page).toHaveURL(/#\/traditions\?s=society/);
  await expect(page.locator('#env-h-society')).toBeFocused();
  await page.locator('#env-society').getByRole('link', { name: /^Trace the Free African Society/ }).click();
  await expect(page.getByTestId('archive-trace-panel')).toContainText('Mother Bethel');

  // without WebGL the same trace is drawn flat, with the traced entries marked
  await page.goto('/#/traditions/timeline?do=trace&sel=first-ghost-dance-tavibo&gl=off');
  await page.reload();
  await expect(page.locator('.arch-scene[data-renderer="2d"]')).toBeVisible();
  await expect(page.locator('svg.arch-flat rect.arch-marked')).toHaveCount(3);
  await expect(page.locator('svg.arch-flat line.arch-link-line')).toHaveCount(3);

  // Life: the bridge
  await page.goto('/#/traditions');
  await page.locator('#env-society').getByRole('link', { name: /Life experiment/ }).click();
  await expect(page).toHaveURL(/p=traditions-society/);
  for (let i = 0; i < 30; i++) await page.getByRole('button', { name: 'Advance one step' }).click();
  await expectReadout(page, 'Generation', '30');
  expect(Number(await readoutValue(page, 'Right of the wall · Board A: bridge open'))).toBeGreaterThan(0);
  await expectReadout(page, 'Right of the wall · Board B: bridge closed', '0');
  await shot(page, 'stage6-life-society');
});

test('32-17 traditions mind: read moving shapes, reveal the rules; readings stay private; evidence entries; Life observers', async ({ page }) => {
  await page.goto('/#/traditions');
  await page.locator('#env-mind').getByRole('link', { name: /^Watch shapes move in 3D/ }).click();
  await expect(page).toHaveURL(/#\/traditions\/agency-field$/);
  await expect(page.locator('[data-testid="agency-scene"][data-renderer="3d"] .scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expectReadout(page, 'Movers', '4');
  await expect(page.getByRole('button', { name: '▶ Play' })).toBeVisible(); // starts paused
  await page.getByRole('slider', { name: /^Time/ }).fill('150');
  await expectReadout(page, 'Time', '10.0 s');
  await shot(page, 'stage6-agency-3d');

  const url = page.url(), before = await storageState(page);
  const requests: string[] = [];
  page.on('request', (r) => { if (!/^(data|blob):/.test(r.url())) requests.push(r.url()); });
  // read every mover as "no aim": exactly the two movers that neither chase nor avoid match
  for (let i = 0; i < 4; i++) await page.getByTestId(`agency-read-${i}-none`).check();
  await page.getByTestId('agency-reveal').click();
  await expect(page.getByTestId('agency-result')).toContainText('2 of 4 readings match');
  await expect(page.getByTestId('agency-result').locator('tbody tr')).toHaveCount(4);
  await expect(page.getByTestId('agency-result')).toContainText('from the mover it chases');
  expect(page.url()).toBe(url);
  expect(await storageState(page)).toBe(before);
  expect(requests, requests.join(' ')).toEqual([]);
  const leaked = await page.evaluate(`[...document.querySelectorAll('main.stage table, main.stage [role=status]')].filter((d) => !d.closest('[data-private]')).some((d) => /readings match/.test(d.textContent))`);
  expect(leaked).toBe(false);
  await shot(page, 'stage6-agency-revealed');
  // change one thing: noise changes the motion, not the rules, and keeps the readings
  await page.getByRole('slider', { name: /Random turning/ }).fill('70');
  await expect(page).toHaveURL(/noise=70/);
  await expect(page.getByTestId('agency-result')).toContainText('2 of 4 readings match');
  // a new deal clears them
  await page.getByRole('button', { name: 'New movers (next seed)' }).click();
  await expect(page.getByTestId('agency-result')).toContainText('The rules are hidden');
  await page.reload();
  await expectReadout(page, 'Random turning', '70%');
  await expect(page.getByTestId('agency-result')).toContainText('The rules are hidden');
  // the concept action opens at the readings
  await page.goto('/#/traditions');
  await page.locator('#env-mind').getByRole('link', { name: /^Read the motion, then reveal/ }).click();
  await expect(page.locator('#agency-read-h')).toBeFocused();
  await page.goBack();
  await expect(page.locator('#env-h-mind')).toBeFocused();
  // fallback
  await page.goto('/#/traditions/agency-field?gl=off');
  await page.reload();
  await expect(page.locator('[data-testid="agency-scene"][data-renderer="2d"] svg.tsim-flat')).toBeVisible();

  // every evidence-desk action of the mind section opens its subject with entries shown
  for (const [name, slug, focus] of [
    [/^Read each study finding/, 'cognitive-science-of-religion', '#ev-h-entries'],
    [/^Hold one study fixed/, 'mysticism-and-mystical-experience', '#ev-h-compare'],
    [/^See what each placebo finding/, 'placebo-and-nocebo-effects', '#ev-h-entries'],
    [/^Keep only statements of reported experience/, 'hallucinations-and-altered-states', ''],
    [/^Set a cultural reading beside the sleep term/, 'dreaming-rem-and-lucid-dreams', '#ev-h-compare'],
  ] as const) {
    await page.goto('/#/traditions');
    await page.locator('#env-mind').getByRole('link', { name }).click();
    await expect(page.getByTestId('evidence-concept')).toHaveValue(slug);
    await expect(page.getByTestId('evidence-shown')).not.toContainText('Showing 0 of');
    if (focus) await expect(page.locator(focus)).toBeFocused();
    if (focus === '#ev-h-compare') { await expect(page.locator('.ev-slot[data-slot="A"]')).not.toHaveAttribute('data-card-id', ''); await expect(page.locator('.ev-slot[data-slot="B"]')).not.toHaveAttribute('data-card-id', ''); }
  }

  // Life: two observers of one run
  await page.goto('/#/traditions');
  await page.locator('#env-mind').getByRole('link', { name: /Life experiment/ }).click();
  await expect(page).toHaveURL(/p=traditions-mind/);
  await expect(page.locator('canvas.life-canvas')).toHaveCount(2);
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Advance one step' }).click();
  const w1 = Number(await readoutValue(page, 'Seen · Observer 1 (left window)')), w2 = Number(await readoutValue(page, 'Seen · Observer 2 (right window)'));
  expect(w1 + w2).toBeLessThanOrEqual(Number(await readoutValue(page, 'Live cells in the whole run')));
  expect(await readNow(page, 'Cells that differ')).toBe('');
  await shot(page, 'stage6-life-mind');
});

test('32-18 traditions science: watch a tabletop move, guess, replay from a second camera; evidence entries; hidden-rule Life', async ({ page }) => {
  await page.goto('/#/traditions');
  await page.locator('#env-science').getByRole('link', { name: /^Watch a tabletop move/ }).click();
  await expect(page).toHaveURL(/#\/traditions\/misdirection-stage$/);
  await expect(page.locator('[data-testid="misdirection-scene"] .scene3d[data-renderer="3d"]')).toBeVisible();
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await expectReadout(page, 'Share of the move hidden from the audience seat', '100%');
  const url = page.url();
  await page.getByRole('button', { name: '▶ Play' }).click();
  await expect(page.getByTestId('mis-guess-left')).toBeVisible({ timeout: 15_000 });
  await expectReadout(page, 'Time', '5.2 s');
  await page.getByTestId('mis-guess-left').click();
  await expect(page.getByTestId('mis-result')).toContainText('It is under the right cup');
  expect(page.url()).toBe(url); // the guess is not in the address
  await shot(page, 'stage6-misdirection-audience');
  // change one thing: lower the wall
  await page.getByRole('slider', { name: /Front wall height/ }).fill('0');
  await expectReadout(page, 'Share of the move hidden from the audience seat', '49%');
  await expect(page).toHaveURL(/wall=0/);
  // replay from above
  await page.getByRole('button', { name: 'Replay from above' }).click();
  await expect(page).toHaveURL(/cam=above/);
  await expectReadout(page, 'Time', '0.0 s');
  await expect.poll(() => canvasNotBlank(page), { timeout: 15_000 }).toBe(true);
  await shot(page, 'stage6-misdirection-above');
  // concept action: the second camera with the line of sight drawn
  await page.goto('/#/traditions');
  await page.locator('#env-science').getByRole('link', { name: /^Replay the move from above/ }).click();
  await expect(page).toHaveURL(/do=second/);
  await expect(page.getByRole('combobox', { name: 'Camera' })).toHaveValue('above');
  await page.goBack();
  await expect(page.locator('#env-h-science')).toBeFocused();
  await page.goto('/#/traditions/misdirection-stage?gl=off');
  await page.reload();
  await expect(page.locator('[data-testid="misdirection-scene"][data-renderer="2d"] svg.tsim-flat')).toBeVisible();

  for (const [name, slug] of [
    [/^Set transmutation beside/, 'alchemy-and-the-origins-of-chemistry'],
    [/^Set the horoscope beside/, 'astrology-and-the-history-of-astronomy'],
    [/^Set Twain’s novel beside/, 'myth-in-modern-fiction'],
  ] as const) {
    await page.goto('/#/traditions');
    await page.locator('#env-science').getByRole('link', { name }).click();
    await expect(page.getByTestId('evidence-concept')).toHaveValue(slug);
    await expect(page.locator('#ev-h-compare')).toBeFocused();
    await expect(page.locator('.ev-slot[data-slot="A"]')).not.toHaveAttribute('data-card-id', '');
    await expect(page.locator('.ev-slot[data-slot="B"]')).not.toHaveAttribute('data-card-id', '');
  }
  // the two cards that were open in Stage 5
  await page.goto('/#/traditions');
  await page.getByRole('link', { name: /^Show only the scholarly-interpretation layer/ }).click();
  await expect(page.getByTestId('archive-layer-s')).toBeChecked();
  await expect(page.getByTestId('archive-layer-t')).not.toBeChecked();
  await page.goto('/#/traditions');
  await page.getByRole('link', { name: /^Read the placebo findings labelled established/ }).click();
  await expect(page.getByTestId('evidence-status')).toHaveValue('established');

  // Life: predict the next board under a hidden rule
  await page.goto('/#/traditions');
  await page.locator('#env-science').getByRole('link', { name: /Life experiment/ }).click();
  await expect(page).toHaveURL(/p=traditions-science/);
  await expectReadout(page, 'Rule', 'hidden until you reveal');
  await expectReadout(page, 'Cells to predict', '36');
  await page.getByRole('button', { name: 'Reveal the next generation and the rule' }).click();
  await expectReadout(page, 'Rule', 'B36/S23 (variant)');
  await expectReadout(page, 'Cells in the square where the classic rule differs', '2');
  expect(Number(await readoutValue(page, 'Missed'))).toBeGreaterThan(0); // nothing was painted
  await shot(page, 'stage6-life-science');
  await page.getByRole('button', { name: 'Advance one step' }).click();
  await expectReadout(page, 'Rule', 'hidden until you reveal');

  // 390 × 844: nothing runs off the side
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/#/traditions/agency-field', '/#/traditions/misdirection-stage', '/#/traditions/timeline?do=trace&sel=first-ghost-dance-tavibo', '/#/traditions/timeline?do=period&theme=persecution&from=1450&to=1800', '/#/traditions/game-of-life?p=traditions-science']) {
    await page.goto(route);
    await page.reload();
    await page.waitForTimeout(500);
    const over = (await page.evaluate('document.documentElement.scrollWidth - window.innerWidth')) as number;
    expect(over, route).toBeLessThanOrEqual(1);
    const inner = (await page.evaluate(`(() => { const el = document.querySelector('.env-page'); return el ? el.scrollWidth - el.clientWidth : 0; })()`)) as number;
    expect(inner, `${route} (.env-page)`).toBeLessThanOrEqual(1);
  }
  await shot(page, 'stage6-390');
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
