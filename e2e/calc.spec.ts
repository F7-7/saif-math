import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { horizontalOffenders, smallTargets } from './helpers';

const open = async (page: Page) => {
  await page.goto('./calc.html');
  await page.evaluate(() => document.fonts.ready);
};
const ask = async (page: Page, q: string) => {
  await page.getByRole('textbox', { name: 'اكتب سؤالك' }).fill(q);
  await page.getByRole('button', { name: 'حلّ السؤال' }).click();
};
const out = (page: Page) => page.locator('.lab-output');
/** Shows the whole solution and returns its text. */
const showAll = async (page: Page) => {
  await out(page).getByRole('button', { name: 'أظهر الحل كاملًا' }).click();
  return out(page);
};

test('solver: reads any kind of question and gives the book answer', async ({ page }) => {
  await open(page);

  await ask(page, '5 -4 8 9');
  await expect(page.getByRole('tab', { name: 'محدِّدة 2×2' })).toHaveAttribute('aria-selected', 'true');
  await expect(await showAll(page)).toContainText('77');

  await ask(page, '4 -8 3 -3 2 6 -4 5 9');
  await expect(await showAll(page)).toContainText('-93');

  await ask(page, 'مساحة المثلث (0,0) (4,12) (-2,8)');
  await expect(page.getByRole('tab', { name: 'مساحة مثلث' })).toHaveAttribute('aria-selected', 'true');
  await expect(await showAll(page)).toContainText('28');

  // answers are checked in the TeX source KaTeX keeps beside each formula
  await ask(page, '5x - 6y = 15, 3x + 4y = -29');
  await expect(page.getByRole('tab', { name: /^معادلتان/ })).toHaveAttribute('aria-selected', 'true');
  await expect(await showAll(page)).toContainText('(x, y) = (-3,\\ -5)');

  // Arabic digits and letters, as a student might type them
  await ask(page, '٥س − ٦ص = ١٥ و ٣س + ٤ص = −٢٩');
  await expect(await showAll(page)).toContainText('(x, y) = (-3,\\ -5)');
});

test('solver: the student walks the solution one step at a time', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: '5 -4 8 9' }).click();
  const steps = out(page).locator('ol.steps > li');
  await expect(steps).toHaveCount(0); // nothing is shown until the student starts
  await out(page).getByRole('button', { name: 'ابدأ الحل' }).click();
  await expect(steps).toHaveCount(1);
  await out(page).getByRole('button', { name: 'الخطوة التالية' }).click();
  await expect(steps).toHaveCount(2);
  await expect(out(page).locator('.result-pill')).toHaveCount(0); // the answer waits for the last step
  await out(page).getByRole('button', { name: 'من البداية' }).click();
  await expect(steps).toHaveCount(0);
  // or just the answer
  await out(page).getByRole('button', { name: 'أظهر الجواب فقط' }).click();
  await expect(out(page).locator('.result-pill').first()).toContainText('77');
});

test('solver: boxes, book examples, singular systems and bad input', async ({ page }) => {
  await open(page);
  await page.getByRole('tab', { name: /^3 معادلات/ }).click();
  await page.getByRole('button', { name: /مثال 5 من الكتاب/ }).click();
  await expect(await showAll(page)).toContainText('(x, y, z) = (5,\\ -2,\\ 4)');

  await ask(page, 'x + 2y = 3, 2x + 4y = 6');
  await expect(await showAll(page)).toContainText('لا يوجد حل وحيد');

  await page.getByRole('tab', { name: 'محدِّدة 2×2' }).click();
  for (const [i, v] of ['1/2', '0.25', '-3', '4'].entries()) await page.locator('.matrix-input input').nth(i).fill(v);
  await page.getByRole('button', { name: 'حلّ خطوة خطوة' }).click();
  await expect(await showAll(page)).toContainText('11'); // ½·4 − (−3)(0.25) = 11/4

  await page.locator('.matrix-input input').first().fill('abc');
  await page.getByRole('button', { name: 'حلّ خطوة خطوة' }).click();
  await expect(page.locator('.input-error')).toBeVisible();

  await ask(page, '5 4 3');
  await expect(page.locator('.ask-note')).toContainText('وجدت 3 أرقام');
});

test('solver: links back to the lesson', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'العودة إلى الدرس' }).click();
  await expect(page.locator('#welcome h1')).toContainText('سيف وليد عيسى عواد');
});

test('solver: fits small screens, no console errors, accessible', async ({ page, isMobile }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (!isMobile) await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  await page.getByRole('tab', { name: /^3 معادلات/ }).click();
  await page.getByRole('button', { name: /مثال 5 من الكتاب/ }).click();
  await showAll(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  expect(await horizontalOffenders(page)).toEqual([]);
  expect(await smallTargets(page, 24)).toEqual([]);
  await page.screenshot({ path: `screenshots/${info.project.name}/calc.png`, fullPage: true });
  if (info.project.name === 'chromium' || info.project.name === 'mobile-chromium') {
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.katex-mathml').analyze();
    expect(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  }
  expect(errors).toEqual([]);
});
