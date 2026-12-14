import { expect, test } from '@playwright/test';
import { horizontalOffenders, revealAll, smallTargets } from './helpers';

const noScrollX = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920];

test.describe('responsive layout', () => {
  test.skip(({ isMobile }) => isMobile, 'width sweep runs on the desktop engines; mobile projects run their own device test');

  for (const width of WIDTHS) {
    test(`width ${width}px — no overflow, no console errors`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));

      await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
      await page.goto('./');
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(2200); // let the welcome entrance finish
      await page.screenshot({ path: `screenshots/${info.project.name}/${width}-welcome.png` });
      const start = page.getByRole('button', { name: 'ابدأ', exact: true });
      await expect(start).toBeInViewport();
      expect(await noScrollX(page), 'welcome screen is wider than the viewport').toBeLessThanOrEqual(1);
      await start.click();
      await expect(page.locator('.welcome')).toHaveCount(0);
      await page.waitForTimeout(700);
      await page.screenshot({ path: `screenshots/${info.project.name}/${width}-top.png` });
      await revealAll(page);

      const scrollW = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(scrollW, 'document is wider than the viewport').toBeLessThanOrEqual(1);
      expect(await horizontalOffenders(page), 'elements stick out of the viewport').toEqual([]);

      if (width <= 430) {
        expect(await smallTargets(page, 24), 'touch targets under 24px').toEqual([]);
        // navigation: rail hidden, dock visible
        await expect(page.locator('.dock-btn')).toBeVisible();
        await expect(page.locator('nav.rail')).toBeHidden();
      } else if (width >= 1180) {
        await expect(page.locator('nav.rail')).toBeVisible();
      }

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `screenshots/${info.project.name}/${width}-full.png`, fullPage: true, scale: 'css' });
      expect(errors, 'console errors').toEqual([]);
    });
  }
});

test('mobile device — layout, touch targets and screenshot', async ({ page, isMobile }, info) => {
  test.skip(!isMobile, 'mobile projects only');
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `screenshots/${info.project.name}/device-welcome.png` });
  expect(await smallTargets(page, 44, '.welcome'), 'welcome start button under 44px').toEqual([]);
  await page.getByRole('button', { name: 'ابدأ', exact: true }).tap();
  await expect(page.locator('.welcome')).toHaveCount(0);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `screenshots/${info.project.name}/device-top.png` });
  await revealAll(page);
  expect(await horizontalOffenders(page)).toEqual([]);
  expect(await smallTargets(page, 24)).toEqual([]);
  const under44 = await smallTargets(page, 44);
  info.annotations.push({ type: 'targets-under-44px', description: under44.join(' | ') || 'none' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `screenshots/${info.project.name}/device-full.png`, fullPage: true, scale: 'css' });
  expect(errors).toEqual([]);
});
