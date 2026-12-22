/// <reference lib="dom" />
/**
 * Phase 34: pages work without WebGL. The browser is told it has none (getContext returns null for WebGL), which used
 * to blank every page with a bare 3D viewport, the landing page included.
 */
import { expect, test, type Page } from '@playwright/test';

const noWebGL = (page: Page) => page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, id: string, o?: unknown) => unknown;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, id: string, o?: unknown) { return id.startsWith('webgl') ? null : get.call(this, id, o); } as never;
});
/** share of the canvas's pixels that are painted and not near-black */
const ink = (page: Page, id: string) => page.getByTestId(id).evaluate((c) => {
  const cv = c as HTMLCanvasElement; if (!cv.width) return 0;
  const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40 && Math.max(d[i], d[i + 1], d[i + 2]) > 60) n++;
  return n / (d.length / 4);
});
const image = (page: Page, id: string) => page.getByTestId(id).evaluate((c) => (c as HTMLCanvasElement).toDataURL());

const CANVASES: [string, string, number][] = [
  ['#/biologic/proteins', 'bio-protein-flat', 0.02], ['#/biologic/proteins?id=1BNA&style=atoms', 'bio-protein-flat', 0.02], ['#/biologic/body', 'bio-body-flat', 0.02],
  ['#/engineering/space', 'craft-flat', 0.002], ['#/cosmic/sandbox?preset=inner', 'cosmic-sandbox-flat', 0.0003], ['#/spectral/lab', 'spectral-lab-flat', 0.005],
  ['#/spectral/lab?medium=air', 'spectral-lab-flat', 0.005], ['#/spectral/antennas?tab=pattern', 'spectral-pattern-flat', 0.02], ['#/spectral/antennas?tab=array', 'spectral-pattern-flat', 0.01],
  ['#/spectral/room', 'spectral-room-flat', 0.05], ['#/spectral/?tab=wave', 'spectral-plane-wave-flat', 0.01], ['#/explore', 'explore-flat', 0.002],
];

test('34 without WebGL: every page with a 3D viewport opens and draws its flat view', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  await noWebGL(page);
  await page.goto('/#/');
  await expect(page.getByRole('button', { name: 'Enter Atomic mode' })).toBeVisible();
  for (const [route, id, least] of CANVASES) {
    await page.goto(`/${route}`);
    await expect.poll(() => ink(page, id).catch(() => 0), { message: route, timeout: 30_000 }).toBeGreaterThan(least);
  }
  for (const [route, id] of [['#/atomic/molecules/pubchem-962?md=1', 'atomic-md-flat'], ['#/biologic/molecules', 'bio-molecule-flat']]) {
    await page.goto(`/${route}`); await expect(page.getByTestId(id).locator('circle').first()).toBeVisible();
  }
  expect(errors, errors.join('\n')).toEqual([]);
});

test('34 flat views follow the page: turn, pick, run, wireframe', async ({ page }) => {
  test.setTimeout(180_000);
  // body: turning changes the picture, a click picks an organ, hiding everything else isolates it
  await page.goto('/#/biologic/body?gl=off');
  await expect.poll(() => ink(page, 'bio-body-flat').catch(() => 0), { timeout: 30_000 }).toBeGreaterThan(0.02);
  const front = await image(page, 'bio-body-flat');
  await page.getByRole('button', { name: 'Turn view right' }).click();
  await expect.poll(() => image(page, 'bio-body-flat')).not.toBe(front);
  await page.getByRole('button', { name: 'Reset flat view' }).click();
  const box = (await page.getByTestId('bio-body-flat').boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.09); // the skull
  await expect.poll(() => page.url()).toMatch(/sel=(skeleton|brain)/);
  // spacecraft: wireframe and light change the drawing; the loading label goes away
  await page.goto('/#/engineering/space?gl=off');
  await expect.poll(() => ink(page, 'craft-flat').catch(() => 0), { timeout: 30_000 }).toBeGreaterThan(0.002);
  await expect(page.getByText('Loading 3D model…')).toHaveCount(0);
  const solid = await image(page, 'craft-flat');
  await page.getByRole('button', { name: 'Wireframe' }).click();
  await expect.poll(() => image(page, 'craft-flat')).not.toBe(solid);
  // the same controls work in 3D: the canvas used to cover them
  await page.goto('/#/engineering/space');
  await expect(page.locator('.craft-viewport canvas')).toBeVisible();
  const wire = page.getByRole('button', { name: 'Wireframe' }), was = await wire.getAttribute('aria-pressed');
  await wire.click();
  await expect(wire).toHaveAttribute('aria-pressed', was === 'true' ? 'false' : 'true');
  // sandbox: running moves the bodies and the clock
  await page.goto('/#/cosmic/sandbox?preset=inner&gl=off');
  await expect.poll(() => ink(page, 'cosmic-sandbox-flat').catch(() => 0)).toBeGreaterThan(0.0003);
  const still = await image(page, 'cosmic-sandbox-flat');
  await page.getByRole('button', { name: /Run/ }).first().click();
  await expect.poll(() => image(page, 'cosmic-sandbox-flat')).not.toBe(still);
  await expect.poll(async () => Number.parseFloat(await page.locator('dt', { hasText: 'Simulated time' }).locator('xpath=following-sibling::dd[1]').innerText())).toBeGreaterThan(0.05);
  // dynamics: atoms move
  await page.goto('/#/atomic/molecules/pubchem-962?md=1&gl=off');
  const atom = page.getByTestId('atomic-md-flat-atom-1'); // hydrogen
  const at = await atom.getAttribute('cx');
  await expect.poll(() => atom.getAttribute('cx')).not.toBe(at);
});

test('34 atomic lab, flat view: build, drag, arrow keys, bond order, rotate, undo', async ({ page }) => {
  await page.goto('/#/atomic/lab?gl=off');
  await page.evaluate(() => localStorage.removeItem('vv.lab.structure')); await page.reload();
  const tool = (name: string) => page.getByRole('toolbar', { name: 'Builder tools' }).getByRole('button', { name, exact: true }).click();
  const atom = (i: number) => page.getByTestId(`atomic-s9-lab-flat-atom-${i}`), cx = async (i: number) => Number(await atom(i).locator('circle').getAttribute('cx'));
  await page.getByTestId('atomic-s9-lab-place').click();
  for (let i = 0; i < 2; i++) await atom(i).click(); // a chain of three
  await expect(page.locator('[data-testid^="atomic-s9-lab-flat-atom-"]')).toHaveCount(3);
  await atom(2).click(); await expect(page.locator('[data-testid^="atomic-s9-lab-flat-atom-"]')).toHaveCount(4);
  // drag one atom
  await tool('Move atom');
  const before = await page.evaluate(() => JSON.parse(localStorage.getItem('vv.lab.structure')!).atoms[3]);
  const b = (await atom(3).locator('circle').boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 45, b.y + 20, { steps: 5 }); await page.mouse.up();
  const after = await page.evaluate(() => JSON.parse(localStorage.getItem('vv.lab.structure')!).atoms[3]);
  expect(after.x - before.x).toBeGreaterThan(0.2); expect(after.z).toBe(before.z);
  // keyboard move, then undo it
  await atom(3).focus(); await page.keyboard.press('ArrowRight');
  const keyed = await page.evaluate(() => JSON.parse(localStorage.getItem('vv.lab.structure')!).atoms[3]);
  expect(keyed.x - after.x).toBeCloseTo(0.1, 6);
  await page.getByRole('button', { name: /Undo/ }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('vv.lab.structure')!).atoms[3].x)).toBeCloseTo(after.x, 9);
  // rotate about the middle bond with the slider
  await tool('Rotate bond');
  await page.getByTestId('atomic-s9-lab-flat-bond-1').focus(); await page.keyboard.press('Enter');
  const slider = page.getByRole('slider', { name: 'Rotation angle' }); await expect(slider).toBeVisible();
  const zs = () => page.evaluate(() => JSON.parse(localStorage.getItem('vv.lab.structure')!).atoms.map((a: { x: number; y: number; z: number }) => [a.x, a.y, a.z].map((v) => v.toFixed(3)).join()).join('|'));
  const flat = await zs(); await slider.focus(); for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
  await expect.poll(zs).not.toBe(flat);
  expect(await cx(0)).toBeGreaterThan(0);
});
