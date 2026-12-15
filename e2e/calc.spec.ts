import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { horizontalOffenders, smallTargets } from './helpers';

const open = async (page: Page) => {
  await page.goto('./calc.html');
  await page.evaluate(() => document.fonts.ready);
};
const kind = (page: Page, name: string) => page.getByRole('button', { name: new RegExp(`^${name}`) });
const answer = (page: Page) => page.locator('.sv-answer');
const boxes = (page: Page) => page.locator('.sv-work input');
const type = async (page: Page, vals: string[]) => {
  for (const [i, v] of vals.entries()) await boxes(page).nth(i).fill(v);
};
/** Opens the steps and shows them all; returns the answer card. */
const allSteps = async (page: Page) => {
  await answer(page).getByRole('button', { name: 'الخطوات' }).click();
  await answer(page).getByRole('button', { name: 'أظهر الحل كاملًا' }).click();
  return answer(page);
};

test('solver: greets like the lesson and explains the three steps', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('معكم زميلكم');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('سيف وليد عيسى عواد');
  await expect(page.locator('.sv-how')).toContainText('اختر نوع السؤال');
  for (const k of ['محدِّدة الدرجة الثانية', 'محدِّدة الدرجة الثالثة', 'قاعدة كرامر', 'مساحة المثلث']) await expect(kind(page, k)).toBeVisible();
  await expect(boxes(page)).toHaveCount(4);
  for (const v of await boxes(page).all()) await expect(v).toHaveValue(''); // empty boxes to fill
});

test('solver: the answer appears as soon as the boxes are filled', async ({ page }) => {
  await open(page);
  await expect(answer(page)).toContainText('اكتب كل الأرقام');
  await type(page, ['5', '-4', '8', '9']);
  await expect(answer(page).locator('.result-pill')).toContainText('77');

  await kind(page, 'محدِّدة الدرجة الثالثة').click();
  await type(page, ['4', '-8', '3', '-3', '2', '6', '-4', '5', '9']);
  await expect(answer(page).locator('.result-pill')).toContainText('-93');

  await kind(page, 'مساحة المثلث').click();
  await type(page, ['0', '0', '4', '12', '-2', '8']);
  await expect(answer(page).locator('.result-pill')).toContainText('28');

  await kind(page, 'قاعدة كرامر').click();
  await type(page, ['5', '-6', '15', '3', '4', '-29']);
  await expect(answer(page).locator('.result-pill')).toContainText('(x, y) = (-3,\\ -5)'); // TeX source beside the formula

  await page.getByRole('button', { name: '3 معادلات (x, y, z)' }).click();
  await page.getByRole('button', { name: /مثال 5 من الكتاب/ }).click();
  await expect(answer(page).locator('.result-pill')).toContainText('(x, y, z) = (5,\\ -2,\\ 4)');
});

test('solver: steps open with a button and move one press at a time', async ({ page }) => {
  await open(page);
  await type(page, ['5', '-4', '8', '9']);
  const steps = answer(page).locator('ol.steps > li');
  await expect(steps).toHaveCount(0);
  await answer(page).getByRole('button', { name: 'الخطوات' }).click();
  await expect(steps).toHaveCount(1);
  await page.waitForTimeout(1500);
  await expect(steps).toHaveCount(1); // never moves by itself
  await answer(page).getByRole('button', { name: 'الخطوة التالية' }).click();
  await expect(steps).toHaveCount(2);
});

test('solver: fractions, singular systems, bad input, pasted questions', async ({ page }) => {
  await open(page);
  await type(page, ['1/2', '0.25', '-3', '4']);
  await expect(await allSteps(page)).toContainText('11'); // ½·4 − (−3)(0.25) = 11/4

  await boxes(page).first().fill('abc');
  await expect(answer(page).getByRole('alert')).toBeVisible();

  await kind(page, 'قاعدة كرامر').click();
  await type(page, ['1', '2', '3', '2', '4', '6']);
  await expect(answer(page)).toContainText('لا يوجد حل وحيد');

  await page.getByRole('textbox', { name: 'أو اكتب سؤالك كاملًا' }).fill('٥س − ٦ص = ١٥ و ٣س + ٤ص = −٢٩');
  await page.getByRole('button', { name: 'حلّ السؤال' }).click();
  await expect(answer(page).locator('.result-pill')).toContainText('(x, y) = (-3,\\ -5)');

  await page.getByRole('textbox', { name: 'أو اكتب سؤالك كاملًا' }).fill('5 4 3');
  await page.getByRole('button', { name: 'حلّ السؤال' }).click();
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
  await kind(page, 'قاعدة كرامر').click();
  await page.getByRole('button', { name: '3 معادلات (x, y, z)' }).click();
  await page.getByRole('button', { name: /مثال 5 من الكتاب/ }).click();
  await allSteps(page);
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

test('solver: Enter jumps to the next box, so numbers can be typed without tapping each one', async ({ page }) => {
  await open(page);
  await kind(page, 'محدِّدة الدرجة الثانية').click();
  await kind(page, 'محدِّدة الدرجة الثالثة').click();
  const vals = ['1', '9', '11', '1', '4', '6', '1', '15', '3'];
  await boxes(page).first().click();
  for (const v of vals) {
    await page.keyboard.type(v);
    await page.keyboard.press('Enter');
  }
  for (const [i, v] of vals.entries()) await expect(boxes(page).nth(i)).toHaveValue(v);
  // 1(12−90) − 9(3−6) + 11(15−4) = −78 + 27 + 121 = 70
  await expect(answer(page)).toContainText('70');
  await expect(boxes(page).first()).toHaveAttribute('enterkeyhint', 'next');
  await expect(boxes(page).nth(8)).toHaveAttribute('enterkeyhint', 'done');
  // switching size keeps «Done» on the real last box only
  await kind(page, 'محدِّدة الدرجة الثانية').click();
  await kind(page, 'محدِّدة الدرجة الثالثة').click();
  await expect(boxes(page).nth(4)).toHaveAttribute('enterkeyhint', 'next');
  await expect(boxes(page).locator('xpath=.')).toHaveCount(9);
  await expect(page.locator('.sv-work input[enterkeyhint="done"]')).toHaveCount(1);
});
