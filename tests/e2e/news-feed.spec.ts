import { test, expect, type Page } from '@playwright/test';

// The science news feed (#/news). /api/news and /api/img are answered here, so no outside site is asked.
const NOW = Date.now();
const row = (o: string, host: string, n: number, extra: object = {}) => ({ o, t: `Headline ${o} ${n}`, u: `https://${host}/story-${n}`, d: new Date(NOW - n * 36e5).toISOString().slice(0, 10), ts: NOW - n * 36e5, s: `Summary ${n}.`, img: '', ...extra });
const ANSWERS: Record<string, object[]> = {
  general: [row('eso', 'www.eso.org', 1), row('mit', 'news.mit.edu', 9)],
  cosmic: [row('eso', 'www.eso.org', 1), ...Array.from({ length: 30 }, (_, i) => row('nasa', 'www.nasa.gov', i + 2))],
  atomic: [row('eso', 'www.eso.org', 40), { ...row('eso', 'www.eso.org', 41), u: 'https://evil.example/x' }],
  spectral: [], biologic: [], engineering: [],
};
async function serve(page: Page, down = false) {
  await page.route('**/api/news?**', (route) => {
    const k = new URL(route.request().url()).searchParams.get('topic') ?? 'general';
    if (down || k === 'meteorology') return route.fulfill({ status: 502, body: 'down' });
    return route.fulfill({ json: { at: new Date().toISOString(), topic: k, feeds: { 'https://www.esa.int/rssfeed/Our_Activities/Space_Science': ANSWERS[k]?.length ?? 0, 'https://www.eso.org/public/news/feed/': 'HTTP 503' }, items: ANSWERS[k] ?? [] } });
  });
  await page.route('**/api/img?**', (route) => route.fulfill({ json: { img: null } }));
}
const cards = (page: Page) => page.locator('.news-card[data-u]');

test('All science merges the topics, newest first, and names what could not be reached', async ({ page }) => {
  await serve(page);
  await page.goto('/#/news');
  await expect(cards(page).first()).toContainText('Headline eso 1');
  await expect(cards(page).first().locator('.k')).toHaveText('Cosmic'); // filed under two topics: shown once, under the narrower one
  await expect(cards(page).first().getByRole('link', { name: 'Headline eso 1' })).toHaveAttribute('href', 'https://www.eso.org/story-1');
  await expect(cards(page).first().locator('.kind')).toHaveText('Lab or agency');
  await expect(cards(page)).toHaveCount(24); // the first batch of 33
  await expect(page.locator('.news-note')).toContainText('33 stories');
  await expect(page.locator('.news-note')).toContainText('not reached: Meteorology');
  await expect(page.getByText('evil.example')).toHaveCount(0);
  expect(await page.locator('.news-feed').evaluate((el) => el.scrollTop)).toBe(0);
  // more stories arrive as the reader goes down
  await page.locator('.news-feed').evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(cards(page)).toHaveCount(33);
});

test('A topic has its own address, and the arrow keys move one story at a time', async ({ page }) => {
  await serve(page);
  await page.goto('/#/news/cosmic');
  await expect(page.getByRole('button', { name: 'Cosmic', exact: true, pressed: true })).toBeVisible();
  await expect(page.locator('.news-note')).toContainText('31 stories · astronomy and space');
  await page.locator('.news-feed').focus();
  await page.keyboard.press('ArrowDown');
  await expect(cards(page).nth(1)).toBeInViewport({ ratio: 0.9 });
  await page.getByRole('button', { name: 'Atomic', exact: true }).click();
  await expect(page).toHaveURL(/#\/news\/atomic$/);
  await expect(cards(page)).toHaveCount(1);
  await page.goto('/#/news/gossip'); // an unknown topic is the whole feed
  await expect(page.getByRole('button', { name: 'All science', pressed: true })).toBeVisible();
});

test('A story can be filed in a list that survives a reload', async ({ page }) => {
  await serve(page);
  await page.goto('/#/news/cosmic');
  await cards(page).first().getByRole('button', { name: 'Add to a list' }).click();
  await page.getByRole('dialog', { name: 'Add this story to a list' }).getByRole('button', { name: /Read later/ }).click();
  await page.getByPlaceholder('New list').fill('Telescopes');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.keyboard.press('Escape');
  await expect(cards(page).first().getByRole('button', { name: 'Saved. Change its lists' })).toBeFocused(); // Escape gives the keyboard back to the button
  await page.reload();
  await page.getByRole('button', { name: /Telescopes 1/ }).click();
  await expect(cards(page)).toHaveCount(1);
  await expect(page.getByText('1 saved in “Telescopes”')).toBeVisible();
});

for (const height of [664, 568]) test(`On a phone ${height} high the list menu can be reached to its end`, async ({ page }) => {
  await page.setViewportSize({ width: height === 568 ? 320 : 390, height });
  await serve(page);
  await page.route('**/api/news?topic=cosmic', (route) => route.fulfill({ json: { at: new Date().toISOString(), topic: 'cosmic', feeds: {}, items: [row('eso', 'www.eso.org', 1, { s: '' }), row('eso', 'www.eso.org', 2)] } }));
  await page.addInitScript(() => localStorage.setItem('vv.news.lists', JSON.stringify(['One', 'Two', 'Three'].map((n) => ({ n, items: [] })))));
  await page.goto('/#/news/cosmic');
  await cards(page).first().getByRole('button', { name: 'Add to a list' }).click();
  await page.getByPlaceholder('New list').click({ timeout: 5000 }); // a short card used to cut the menu off above this
  await page.getByPlaceholder('New list').fill('Telescopes');
  await page.getByRole('button', { name: 'Create' }).click({ timeout: 5000 });
  await expect(page.locator('.news-menu').getByRole('button', { name: /Telescopes/, pressed: true })).toBeVisible();
  await expect(page.getByPlaceholder('New list')).toBeInViewport({ ratio: 1 });
});

test('Leaving a list returns to the first story, and "Copied" does not follow to another list', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await serve(page);
  await page.goto('/#/news/cosmic');
  const first = await cards(page).first().getAttribute('data-u');
  await cards(page).first().getByRole('button', { name: 'Add to a list' }).click();
  await page.getByRole('dialog', { name: 'Add this story to a list' }).getByRole('button', { name: /Read later/ }).click();
  await page.getByPlaceholder('New list').fill('Telescopes');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.keyboard.press('Escape');
  await page.locator('.news-feed').evaluate((el) => { el.scrollTop = el.clientHeight * 2; });
  await page.getByRole('button', { name: /Read later 1/ }).click();
  await page.getByRole('button', { name: 'Copy the list as text' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  await page.getByRole('button', { name: /Telescopes 1/ }).click();
  await expect(page.getByRole('button', { name: 'Copy the list as text' })).toBeVisible();
  await page.locator('.news-feed').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  await page.getByRole('button', { name: 'Back to the feed' }).click();
  await expect(cards(page).first()).toHaveAttribute('data-u', first!);
  await expect.poll(() => page.locator('.news-feed').evaluate((el) => el.scrollTop)).toBe(0);
});

test('Remix puts unseen stories first; About lists the feeds and their answers', async ({ page }) => {
  await serve(page);
  await page.goto('/#/news/cosmic');
  const first = await cards(page).first().getAttribute('data-u');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('vv.news.seen'))).toBe(JSON.stringify([first])); // on screen for half a second: seen
  await page.getByRole('button', { name: /Remix/ }).click();
  await expect(page.locator('.news-note')).toContainText('remixed, unseen first');
  await expect(cards(page).first()).not.toHaveAttribute('data-u', first!);
  const mixed = await cards(page).first().getAttribute('data-u');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('vv.news.seen'))).toBe(JSON.stringify([first, mixed])); // the first card after Remix is seen too
  await page.getByRole('button', { name: 'About this feed' }).click();
  const about = page.getByRole('dialog', { name: 'About this feed' });
  await expect(about).toContainText('word for word');
  await expect(about.locator('li', { hasText: 'eso.org/public' })).toContainText('did not answer (HTTP 503)');
});

test('Without the live feed the page says so and invents nothing', async ({ page }) => {
  await serve(page, true);
  await page.goto('/#/news');
  await expect(page.getByText('The live feed cannot be reached right now')).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'About this feed' }).click();
  const about = page.getByRole('dialog', { name: 'About this feed' });
  await expect(about).toContainText('not read');
  await expect(about).not.toContainText('just now'); // nothing was read, so no time of reading is given
});

for (const width of [390, 1440]) test(`The feed fits the window at ${width}`, async ({ page }) => {
  await page.setViewportSize({ width, height: 844 });
  await serve(page);
  await page.goto('/#/news/cosmic');
  await expect(cards(page).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const box = await cards(page).first().locator('.news-clip').boundingBox(), feed = await page.locator('.news-feed').boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(feed!.y);
  expect(box!.y + box!.height).toBeLessThanOrEqual(feed!.y + feed!.height + 1);
});

test('The top bar and a mode’s opening lead to that mode’s news', async ({ page }) => {
  await serve(page);
  await page.goto('/#/cosmic/stars');
  await page.getByRole('button', { name: 'Science news' }).click();
  await expect(page).toHaveURL(/#\/news\/cosmic$/);
  await page.goto('/#/sources');
  await page.getByRole('button', { name: 'Science news' }).click();
  await expect(page).toHaveURL(/#\/news$/);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#/engineering/chips');
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('menuitem', { name: /Science news/ }).click();
  await expect(page).toHaveURL(/#\/news\/engineering$/);
  await page.goto('/#/meteorology');
  await page.getByRole('button', { name: /Latest meteorology news/ }).click();
  await expect(page).toHaveURL(/#\/news\/meteorology$/);
});
