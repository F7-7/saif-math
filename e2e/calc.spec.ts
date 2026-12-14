import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { horizontalOffenders, smallTargets } from './helpers';

const open = async (page: Page) => {
  await page.goto('./calc.html');
  await page.evaluate(() => document.fonts.ready);
};
const size = async (page: Page, rows: number, cols: number) => {
  await page.getByRole('group', { name: 'الصفوف' }).getByRole('button', { name: String(rows), exact: true }).click();
  await page.getByRole('group', { name: 'الأعمدة' }).getByRole('button', { name: String(cols), exact: true }).click();
};
const fill = async (page: Page, rows: string[][]) => {
  for (const [i, r] of rows.entries())
    for (const [j, v] of r.entries()) await page.getByRole('textbox', { name: new RegExp(`^الصف ${i + 1}، العمود ${j + 1}`) }).fill(v);
};
const answer = (page: Page) => page.locator('.qc-answer');

test('quick calculator: every shape gives the book answer', async ({ page }) => {
  await open(page);
  await expect(answer(page)).toContainText('اكتب كل الأرقام');

  await fill(page, [['5', '-4'], ['8', '9']]);
  await expect(answer(page)).toContainText('|A| = 77');

  await size(page, 3, 3);
  await fill(page, [['4', '-8', '3'], ['-3', '2', '6'], ['-4', '5', '9']]);
  await expect(answer(page)).toContainText('|A| = -93');

  await size(page, 2, 3);
  await fill(page, [['5', '-6', '15'], ['3', '4', '-29']]);
  await expect(answer(page)).toContainText('x = -3');
  await expect(answer(page)).toContainText('y = -5');

  await size(page, 3, 4);
  await page.getByRole('button', { name: 'مثال من الكتاب' }).click();
  await expect(answer(page)).toContainText('x = 5');
  await expect(answer(page)).toContainText('y = -2');
  await expect(answer(page)).toContainText('z = 4');
});

test('quick calculator: fractions, singular systems, bad shapes and bad input', async ({ page }) => {
  await open(page);
  await fill(page, [['1/2', '0.25'], ['-3', '4']]);
  await expect(answer(page)).toContainText('2.75'); // 1/2·4 − (−3)(0.25) = 11/4

  await size(page, 2, 3);
  await fill(page, [['1', '2', '3'], ['2', '4', '6']]);
  await expect(answer(page)).toContainText('لا يوجد حل وحيد');

  await size(page, 2, 4);
  await expect(answer(page).getByRole('alert')).toContainText('المربعة');

  await size(page, 2, 2);
  await fill(page, [['abc', '1'], ['2', '3']]);
  await expect(answer(page).getByRole('alert')).toContainText('الصف 1، العمود 1');
});

test('quick calculator: links back to the lesson', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: 'العودة إلى الدرس' }).click();
  await expect(page.getByRole('button', { name: 'ابدأ', exact: true })).toBeVisible();
});

test('quick calculator: fits small screens, no console errors, accessible', async ({ page, isMobile }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (!isMobile) await page.setViewportSize({ width: 320, height: 720 });
  await open(page);
  await size(page, 3, 4);
  await page.getByRole('button', { name: 'مثال من الكتاب' }).click();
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
