import { expect, test } from '@playwright/test';
import { openLesson } from './helpers';

test.beforeEach(async ({ page }) => {
  await openLesson(page);
});

test('welcome screen greets, names the student, and scrolling leads straight into the lesson', async ({ page }) => {
  const welcome = page.locator('#welcome');
  await expect(welcome.getByRole('heading', { level: 1 })).toContainText('معكم زميلكم');
  await expect(welcome.getByRole('heading', { level: 1 })).toContainText('سيف وليد عيسى عواد');
  await expect(welcome).toContainText('مرحبًا بكم');
  await expect(welcome).toContainText('المحدِّدات وقاعدة كرامر');
  await expect(welcome).toContainText("Determinants & Cramer's Rule");
  await expect(welcome).toContainText('الرياضيات');
  await expect(welcome).toContainText('الصف الثاني الثانوي');
  await expect(page.getByRole('button', { name: 'ابدأ', exact: true })).toHaveCount(0); // no gate: just scroll
  // one screen down = the first lesson section
  await page.evaluate(() => window.scrollBy(0, window.innerHeight));
  await expect(page.locator('#det2 .section-head')).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, 0));
  await welcome.getByRole('link', { name: /انزل لبدء الدرس/ }).click();
  await expect(page).toHaveURL(/#det2$/);
  await expect(page.locator('#det2')).toBeInViewport();
});

test('a shared section link opens that section directly', async ({ page }) => {
  await page.goto('./#cramer');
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

test('worked example: Example 1a is a drawing that reaches 77, written steps folded', async ({ page }) => {
  const sec = page.locator('#det2 .panel');
  const viz = sec.locator('.viz').first();
  await viz.scrollIntoViewIfNeeded();
  await expect(viz.locator('input')).toHaveCount(0); // book numbers are fixed
  const step = viz.getByRole('button', { name: 'خطوة', exact: true });
  for (let i = 0; i < 3; i++) await step.click();
  await expect(viz.locator('.viz-caption annotation')).toContainText('77');
  // the written steps are still there, under a button
  const written = sec.locator('details.more').first();
  await written.locator('summary').click();
  const next = written.getByRole('button', { name: 'الخطوة التالية' });
  const steps = written.locator('ol.steps > li');
  const before = await steps.count();
  await next.click();
  await expect(steps).toHaveCount(before + 1);
  await written.getByRole('button', { name: 'أظهر الحل كاملًا' }).click();
  await expect(written.locator('ol.steps')).toContainText('77');
});

test('lesson is short: one question per section, five in practice, and a way to the solver', async ({ page }) => {
  for (const id of ['det2', 'det3', 'area', 'cramer']) await expect(page.locator(`#${id} .challenge`)).toHaveCount(1);
  await expect(page.locator('#practice .challenge')).toHaveCount(5);
  // the solver link is on screen from the first moment, and in the solve section
  await expect(page.locator('.solve-fab')).toBeInViewport();
  await expect(page.locator('.solve-fab')).toHaveAttribute('href', /calc\.html$/);
  await expect(page.locator('#solve').getByRole('link', { name: /افتح صفحة الحل/ })).toHaveAttribute('href', /calc\.html$/);
});

test('drawings move only when the presenter presses «خطوة»', async ({ page }) => {
  for (const id of ['det2', 'det3']) {
    const viz = page.locator(`#${id} .viz`).first();
    await viz.scrollIntoViewIfNeeded();
    const caption = await viz.locator('p').first().innerText();
    await page.waitForTimeout(2000);
    await expect(viz.locator('p').first()).toHaveText(caption); // still on the first frame
    await viz.getByRole('button', { name: 'خطوة', exact: true }).click();
    await expect(viz.locator('p').first()).not.toHaveText(caption);
  }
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
  // block the online model so this test checks the built-in answers on any build
  await page.route('https://generativelanguage.googleapis.com/**', (r) => r.abort());
  await page.getByRole('button', { name: /اسأل أ\. سلطان/ }).click();
  const dlg = page.getByRole('dialog', { name: /أ\. سلطان/ });
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('.mode')).toContainText('المساعد الذكي الخاص بسيف');
  await expect(dlg.locator('.msg.bot').first()).toContainText('معك الأستاذ سلطان');
  await expect(dlg).not.toContainText('ذكاء اصطناعي'); // no notes about how answers are made
  await dlg.getByRole('textbox').fill('5 -4; 8 9');
  await dlg.getByRole('button', { name: 'إرسال' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('77');
  await dlg.getByRole('button', { name: 'مثال مشابه' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('مثال مشابه');
  await dlg.getByRole('button', { name: 'تلميح' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('تلميح 1');
  // always replies — even off-topic — and points to the solver page
  await dlg.getByRole('textbox').fill('كيف حالك اليوم؟');
  await dlg.getByRole('button', { name: 'إرسال' }).click();
  await expect(dlg.locator('.msg.bot').last()).toContainText('خلاصة الدرس');
  await expect(dlg.locator('.msg.bot').last().getByRole('link', { name: 'صفحة الحل' })).toHaveAttribute('href', /calc\.html$/);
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

test('method 2 drawing: picks the easiest row and expands it one press at a time', async ({ page }) => {
  await page.goto('./#det3');
  const viz = page.locator('#det3 .exp-viz:not(.exp-book)');
  await viz.scrollIntoViewIfNeeded();
  await expect(viz.getByRole('button', { name: /الصف الثاني/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(viz.locator('.viz-caption p')).toContainText('الأسهل الصف الثاني');
  const step = viz.getByRole('button', { name: 'خطوة', exact: true });
  await step.click();
  await expect(viz.locator('.viz-caption p')).toContainText('− ثم + ثم −');
  await step.click();
  await expect(viz.locator('.viz-caption')).toContainText('-261');
  for (let i = 0; i < 3; i++) await step.click();
  await expect(viz.locator('.viz-caption annotation')).toContainText('-93');
  await viz.getByRole('button', { name: 'مصفوفة فيها أصفار' }).click();
  for (let i = 0; i < 5; i++) await step.click();
  await expect(viz.locator('.viz-caption annotation')).toContainText('76');
});

test('Example 2, method 2: solved by the moving drawing along the first row, written steps folded', async ({ page }) => {
  await page.goto('./#det3');
  await page.locator('#det3').getByRole('tab', { name: /الطريقة 2/ }).click();
  const viz = page.locator('#det3 .exp-book');
  await viz.scrollIntoViewIfNeeded();
  await expect(viz.getByRole('button', { name: /الصف الثاني/ })).toHaveCount(0); // book: first row only
  await expect(viz.locator('.viz-caption p')).toContainText('بالصف الأول مثل الكتاب');
  const step = viz.getByRole('button', { name: 'خطوة', exact: true });
  await step.click();
  await expect(viz.locator('.viz-caption p')).toContainText('+ ثم − ثم +');
  await step.click();
  await expect(viz.locator('.viz-caption')).toContainText('-48');
  for (let i = 0; i < 3; i++) await step.click();
  await expect(viz.locator('.viz-caption annotation')).toContainText('-93');
  const written = page.locator('#det3 details.more', { hasText: 'الخطوات مكتوبة' });
  await expect(written).not.toHaveAttribute('open', '');
  await written.locator('summary').click();
  await expect(written.locator('.steps li').first()).toBeVisible();
});

test('try it yourself: the solution of a determinant question is the drawing, written steps folded', async ({ page }) => {
  await page.goto('./#det2');
  const card = page.locator('#det2 .challenge').first();
  await card.scrollIntoViewIfNeeded();
  await card.locator('input').first().fill('5');
  await card.getByRole('button', { name: 'تحقّق' }).click();
  await card.getByRole('button', { name: 'أظهر الحل' }).click();
  const viz = card.locator('.viz');
  await expect(viz).toBeVisible();
  await expect(viz.locator('input')).toHaveCount(0);
  const step = viz.getByRole('button', { name: 'خطوة', exact: true });
  for (let i = 0; i < 3; i++) await step.click();
  // −6(8) − 10(−7) = −48 + 70 = 22
  await expect(viz.locator('.viz-caption annotation')).toContainText('22');
  const written = card.locator('details.more', { hasText: 'الخطوات مكتوبة' });
  await expect(written).not.toHaveAttribute('open', '');
});
