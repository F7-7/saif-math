import { expect, test } from '@playwright/test';
import { openLesson } from './helpers';

test.beforeEach(async ({ page }) => {
  await openLesson(page);
});

test('welcome screen greets, names the student, and «ابدأ» opens the lesson', async ({ page }) => {
  await page.goto('./');
  const welcome = page.locator('.welcome');
  await expect(welcome.getByRole('heading', { level: 1 })).toContainText('معكم زميلكم');
  await expect(welcome.getByRole('heading', { level: 1 })).toContainText('سيف وليد عيسى عواد');
  await expect(welcome).toContainText('مرحبًا بكم');
  await expect(welcome).toContainText('المحدِّدات وقاعدة كرامر');
  await expect(welcome).toContainText("Determinants & Cramer's Rule");
  await expect(welcome).toContainText('الرياضيات');
  await expect(welcome).toContainText('الصف الثاني الثانوي');
  await expect(page.locator('.tutor-fab')).toHaveCount(0); // nothing else competes with the greeting
  // the lesson behind the greeting can't be reached by Tab or a screen reader until «ابدأ»
  expect(await page.evaluate(() => !!document.getElementById('main')?.closest('[inert]'))).toBe(true);
  const start = page.getByRole('button', { name: 'ابدأ', exact: true });
  await expect(start).toBeFocused(); // keyboard users can press Enter straight away
  await page.keyboard.press('Enter');
  await expect(welcome).toHaveCount(0);
  await expect(page.locator('#main')).toBeFocused();
  await expect(page.locator('#det2 h2').first()).toBeInViewport();
  await expect(page.locator('.tutor-fab')).toBeVisible();
});

test('a shared section link skips the welcome screen', async ({ page }) => {
  await page.goto('./#cramer');
  await expect(page.locator('.welcome')).toHaveCount(0);
  await expect(page.locator('#cramer')).toBeInViewport();
});

test('every in-page link points at an existing section', async ({ page }) => {
  const missing = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
      .map((a) => a.getAttribute('href')!.slice(1))
      .filter((id) => id && !document.getElementById(id)),
  );
  expect(missing).toEqual([]);
});

test('worked example reveals step by step (Example 1a = 77)', async ({ page }) => {
  const sec = page.locator('#det2');
  await sec.scrollIntoViewIfNeeded();
  const next = sec.getByRole('button', { name: 'الخطوة التالية' }).first();
  await next.scrollIntoViewIfNeeded();
  const steps = sec.locator('ol.steps').first().locator('> li');
  const before = await steps.count();
  await next.click();
  await expect(steps).toHaveCount(before + 1);
  await sec.getByRole('button', { name: 'أظهر الحل كاملًا' }).first().click();
  await expect(sec.locator('ol.steps').first()).toContainText('77');
});

test('math lab: book examples, singular system, invalid input', async ({ page }) => {
  const lab = page.locator('#lab');
  await lab.scrollIntoViewIfNeeded();
  const solve = lab.getByRole('button', { name: 'حل المسألة' });
  const output = lab.locator('.lab-output');

  await solve.click();
  await expect(output).toContainText('77');

  await lab.getByRole('tab', { name: 'محدِّدة 3×3' }).click();
  await solve.click();
  await expect(output).toContainText('−93'.replace('−', '-'));

  await lab.getByRole('tab', { name: 'مساحة مثلث' }).click();
  await solve.click();
  await expect(output).toContainText('28');

  await lab.getByRole('tab', { name: 'كرامر: متغيران' }).click();
  await solve.click();
  await expect(output).toContainText('-3');
  await expect(output).toContainText('-5');

  await lab.getByRole('tab', { name: 'كرامر: 3 متغيرات' }).click();
  await solve.click();
  await expect(output.getByText('الحل').first()).toBeVisible();

  // singular system: x + 2y = 3, 2x + 4y = 6 → no unique solution, no fake numbers
  await lab.getByRole('tab', { name: 'كرامر: متغيران' }).click();
  const vals = ['1', '2', '3', '2', '4', '6'];
  const inputs = lab.locator('.sys-input input');
  for (let i = 0; i < vals.length; i++) await inputs.nth(i).fill(vals[i]);
  await solve.click();
  await expect(output).toContainText('لا يوجد حل وحيد');

  // invalid input is rejected with a message instead of a wrong answer
  await inputs.nth(0).fill('abc');
  await solve.click();
  await expect(lab.getByRole('alert')).toBeVisible();

  // fractions and decimals are exact
  await lab.getByRole('tab', { name: 'محدِّدة 2×2' }).click();
  const cells = lab.locator('.matrix-input input');
  for (const [i, v] of ['1/2', '0.25', '-3', '4'].entries()) await cells.nth(i).fill(v);
  await solve.click();
  await expect(output).toContainText('11'); // ½·4 − (−3)(0.25) = 2 + 0.75 = 11/4
});

test('practice: wrong answer, hint, then correct answer', async ({ page }) => {
  const card = page.locator('#practice .challenge').filter({ hasText: 'تمرين 1 ' }).first();
  await card.scrollIntoViewIfNeeded();
  const field = card.locator('input').first();
  await field.fill('5');
  await card.getByRole('button', { name: 'تحقّق' }).click();
  await expect(card.locator('.feedback')).toBeVisible();
  await field.fill('26');
  await card.getByRole('button', { name: 'تحقّق' }).click();
  await expect(card.locator('.feedback.ok')).toBeVisible();
  await expect(page.locator('#practice .scoreboard')).toContainText('1');
});

test('AI tutor opens, answers from the exact engine, and closes with Escape', async ({ page }) => {
  await page.getByRole('button', { name: /اسأل أ\. سلطان/ }).click();
  const dlg = page.getByRole('dialog', { name: /أ\. سلطان/ });
  await expect(dlg).toBeVisible();
  await expect(dlg).toContainText('وضع الشرح المحلي'); // no API key configured → honest local mode
  await dlg.getByRole('textbox').fill('5 -4; 8 9');
  await dlg.getByRole('button', { name: 'إرسال' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('77');
  await dlg.getByRole('button', { name: 'مثال مشابه' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('مثال مشابه');
  await dlg.getByRole('button', { name: 'تلميح' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('تلميح 1');
  // always replies — even off-topic — and points to the quick calculator
  await dlg.getByRole('textbox').fill('كيف حالك اليوم؟');
  await dlg.getByRole('button', { name: 'إرسال' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('خلاصة الدرس');
  await expect(dlg.locator('.msg.bot').last().getByRole('link', { name: 'الحاسبة السريعة' })).toHaveAttribute('href', /calc\.html$/);
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
});

test('mobile navigation sheet jumps to a section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'dock navigation is the mobile navigation');
  await page.getByRole('button', { name: /فهرس الدرس/ }).click();
  const sheet = page.getByRole('dialog', { name: 'فهرس الدرس' });
  await expect(sheet).toBeVisible();
  await sheet.getByRole('link', { name: 'قاعدة كرامر' }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/#cramer$/);
  await expect(page.locator('#cramer')).toBeInViewport();
});

test('desktop rail highlights the section in view', async ({ page, isMobile }) => {
  test.skip(isMobile, 'rail is desktop only');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('#cramer').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('cramer')!.scrollIntoView());
  await expect(page.locator('nav.rail a[aria-current="true"]')).toHaveAttribute('href', '#cramer');
});

test('reduced motion: content is still fully visible', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await openLesson(page);
  await page.locator('#summary .formula-card').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const op = await page.locator('#summary .formula-card').first().evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(op).toBeGreaterThan(0.95);
  await ctx.close();
});
