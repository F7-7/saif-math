import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { revealAll } from './helpers';

test('axe: no serious or critical WCAG 2.1 AA violations', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium' && info.project.name !== 'mobile-chromium', 'axe runs on Chromium (desktop + mobile)');
  await page.goto('/');
  await revealAll(page);
  const res = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .exclude('.katex-mathml') // hidden MathML copy of each equation, read by screen readers only
    .analyze();
  const bad = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  const summary = res.violations.map((v) => `${v.impact} ${v.id} ×${v.nodes.length}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
  info.annotations.push({ type: 'axe', description: summary.join('\n') || 'no violations' });
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join(' | ')}`)).toEqual([]);
});

test('keyboard: skip link and focusable tutor', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'keyboard test on desktop engines');
  // WebKit (like Safari's default setting) does not move Tab focus to links, so the skip link is unreachable by design there.
  test.skip(browserName === 'webkit', 'WebKit skips links on Tab by default');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.getByRole('button', { name: /اسأل المعلم الذكي/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('textbox', { name: 'اكتب سؤالك' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: /اسأل المعلم الذكي/ })).toBeFocused();
});
