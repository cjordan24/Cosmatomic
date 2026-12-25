/** Computing now: the four sourced tabs under Engineering (data-centre needs, clouds, language-model chips, the AI race). */
import { expect, test } from '@playwright/test';

const TABS = [
  { name: 'needs', url: '/#/engineering/datacentres?tab=needs', h1: 'What a data centre needs', scene: 'datacentres-needs' },
  { name: 'cloud', url: '/#/engineering/datacentres?tab=cloud', h1: 'How a cloud like AWS runs', scene: 'datacentres-cloud' },
  { name: 'llm', url: '/#/engineering/chips?tab=llm', h1: 'Machines built for language models', scene: 'chips-llm' },
  { name: 'race', url: '/#/engineering/ai?tab=race', h1: 'Computing and the AI race', scene: 'ai-race' },
];
for (const t of TABS) test(`${t.name}: opens, quotes its sources and fits a phone`, async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(t.url);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(t.h1);
  const first = page.locator('.cn-claim details').first();
  await expect(first.locator('blockquote')).toBeHidden();
  await first.locator('summary').click();
  await expect(first.locator('blockquote')).toBeVisible();
  await expect(page.getByTestId(`engineering-s9-${t.scene}-readout`)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
test('the controls change the answers', async ({ page }) => {
  await page.goto('/#/engineering/chips?tab=llm&b=70');
  const v = page.getByLabel('Model memory values');
  await expect(v).toContainText('140 GB');
  await page.getByRole('button', { name: '8-bit (FP8)' }).click();
  await expect(v).toContainText('70 GB');
  await page.goto('/#/engineering/datacentres?tab=cloud&z=3&down=2');
  await expect(page.getByTestId('engineering-s9-datacentres-cloud-readout')).toContainText('too much for the zones left');
  await page.goto('/#/engineering/ai?tab=race');
  await page.getByRole('group', { name: 'Topic' }).getByRole('button', { name: 'Money' }).click();
  await expect(page.locator('.cn-card')).toHaveCount(1);
});
test('the first tabs still open, and the menus reach the new ones', async ({ page }) => {
  await page.goto('/#/engineering/chips'); await expect(page.getByRole('heading', { level: 1 })).toContainText('A whole circuit in one crystal');
  await page.goto('/#/engineering/datacentres'); await expect(page.getByRole('heading', { level: 1 })).toContainText('Data centres and electricity');
  const menus = page.getByRole('navigation', { name: 'Engineering sections' });
  await menus.getByRole('button', { name: /^Hardware/ }).click(); await page.getByRole('menuitem', { name: 'How a cloud like AWS runs' }).click();
  await expect(page).toHaveURL(/datacentres\?tab=cloud/);
  await menus.getByRole('button', { name: /^AI/ }).click(); await page.getByRole('menuitem', { name: 'The AI race now' }).click();
  await expect(page).toHaveURL(/ai\?tab=race/);
});
