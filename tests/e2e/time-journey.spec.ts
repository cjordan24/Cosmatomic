import { test, expect } from '@playwright/test';

test('The Time journey stays hidden while its sources are unchecked', async ({page}) => {
  for (const address of ['/#/time', '/#/time?era=future&topic=work']) {
    await page.goto('about:blank');
    await page.goto(address);
    await expect(page.locator('.env-section')).toHaveCount(7);
    await expect(page.locator('.tab-hero h1')).toBeVisible();
    await expect(page.locator('.env-lead a')).toHaveAttribute('href','#/time/relativistic-clocks?do=gps');
    await expect(page.locator('.tj')).toHaveCount(0);
    await expect(page.getByText('Review draft')).toHaveCount(0);
  }
});

// The journey's own tests: unskip them (and drop the one above) when it is shown again.
test.describe('Time journey', () => {
test.skip(true, 'hidden until its sources are checked: research/time/README.md');

test('Time navigation, keyboard, history and preserved sections', async ({page}) => {
  await page.goto('/#/time');
  const journey = page.locator('.tj');
  await expect(journey.locator('[aria-current]').first()).toHaveText(/present/i);
  await expect(journey.getByText(/Observation · December/)).toHaveCount(0);
  await journey.getByRole('button',{name:/Advance/}).click();
  await expect(journey).toContainText('Observation · December');
  await page.reload();
  await journey.getByRole('button',{name:/Rewind/}).click();
  await expect(journey).not.toContainText('1759');
  await journey.getByRole('link',{name:'Past'}).press('Enter');
  await journey.getByRole('link',{name:'Light',exact:true}).click();
  await expect(page).toHaveURL(/era=past&topic=cmb/);
  await page.reload();
  await expect(journey.locator('a[href*="tab=spectrum"]')).toBeVisible();
  await page.goBack();
  await expect(journey).toContainText('Five toes');
  await page.goto('/#/time?era=bad&topic=cosmos');
  await expect(journey).toContainText('Three comets');
  await expect(page.locator('.env-section')).toHaveCount(7);
  await expect(page.locator('.env-distinctions > div')).toHaveCount(4);
  await expect(page.locator('.env-lead a')).toHaveAttribute('href','#/time/relativistic-clocks?do=gps');
  await page.goto('/#/time?s=arrow');
  await page.reload();
  await expect(page.locator('#env-h-arrow')).toBeFocused();
  await page.goto('/#/dimensions');
  await expect(page.locator('.env-section').first()).toBeVisible();
  await expect(journey).toHaveCount(0);
});

for (const width of [390,1440]) test(`Time chapters and controls at ${width}`, async ({page}) => {
  await page.setViewportSize({width,height:850});
  await page.emulateMedia({reducedMotion:'reduce',forcedColors:'active'});
  await page.goto('/#/time?era=future&topic=work');
  const j = page.locator('.tj');
  await expect(j).toContainText('2 hours of overlap');
  const url = page.url();
  await j.getByRole('button',{name:'Mixed'}).click();
  await j.getByRole('button',{name:/Republican/}).click();
  await j.getByRole('button',{name:/Allow refusal/}).click();
  await expect(j).toContainText('0 hours of overlap');
  expect(page.url()).toBe(url);
  await expect(page.locator('.env-page')).toHaveCSS('scroll-behavior','auto');
  for (const topic of ['work','worlds','choices','signals','cosmos']) {
    await j.locator(`nav a[href*="topic=${topic}"]`).last().click();
    await expect(j.locator('nav a[aria-current]').last()).toHaveAttribute('href',new RegExp('topic='+topic));
    await j.locator('details').evaluateAll(nodes => nodes.forEach(n => n.setAttribute('open','')));
    expect(await page.locator('.env-page').evaluate(n => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
    if (topic==='signals') {
      await expect(j).toContainText('+200 yr');
      await j.getByRole('slider').fill('37');
      await expect(j).toContainText('+74 yr');
    }
  }
  await j.getByRole('button',{name:/Big Rip/}).click();
  await expect(j.locator('.tj-panel')).toContainText('tear the universe apart');
  await j.getByRole('link',{name:/ancient light/}).click();
  await expect(page).toHaveURL(/era=past&topic=cmb/);
});

test('A chapter address opens at the journey; the plain tab opens at the living model', async ({page}) => {
  const top = () => page.locator('.tj').evaluate(n => Math.round(n.getBoundingClientRect().top));
  await page.goto('/#/time?era=future&topic=work');
  await expect(page.locator('.tj')).toContainText('2 hours of overlap');
  await expect.poll(top).toBeLessThan(200);
  await page.goto('about:blank');
  await page.goto('/#/time');
  await expect(page.locator('.tj')).toBeVisible();
  await expect.poll(top).toBeGreaterThan(400);
});
});
