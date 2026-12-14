import { expect, type Page } from '@playwright/test';

/** Opens the site and presses «ابدأ» on the welcome screen, the way a visitor enters the lesson. */
export async function openLesson(page: Page) {
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page.locator('.welcome')).toHaveCount(0);
}

/** Scrolls through the whole page so every scroll-reveal has fired, then returns to the top. */
export async function revealAll(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 300));
  });
  await page.waitForTimeout(1400);
}

/**
 * Elements that stick out of the viewport horizontally.
 * Children of horizontal scroll containers (tabs, wide equations) are allowed.
 */
export async function horizontalOffenders(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out: string[] = [];
    const scrollerAncestor = (el: Element) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const s = getComputedStyle(p);
        if (['auto', 'scroll', 'hidden', 'clip'].includes(s.overflowX)) return true;
      }
      return false;
    };
    for (const el of Array.from(document.body.querySelectorAll('*'))) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const s = getComputedStyle(el);
      if (s.position === 'fixed' || s.visibility === 'hidden') continue;
      if (r.right > vw + 1 || r.left < -1) {
        if (scrollerAncestor(el)) continue;
        const id = el.id ? `#${el.id}` : '';
        const cls = typeof el.className === 'string' && el.className ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
        out.push(`${el.tagName.toLowerCase()}${id}${cls} [${Math.round(r.left)}, ${Math.round(r.right)}] vw=${vw}`);
      }
    }
    return out.slice(0, 15);
  });
}

/** Interactive controls smaller than `min` px in either dimension (inline text links excluded). */
export async function smallTargets(page: Page, min: number, root = 'body') {
  return page.evaluate(([min, root]) => {
    const sel = 'button, a[href], input, textarea, select, [role="tab"]';
    const out: string[] = [];
    for (const el of Array.from(document.querySelector(root)?.querySelectorAll<HTMLElement>(sel) ?? [])) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (el.closest('p, li, dd') && el.tagName === 'A') continue; // inline links are exempt (WCAG 2.5.8)
      if (el.classList.contains('skip-link')) continue;
      if (r.width < min || r.height < min) {
        const label = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30);
        out.push(`${el.tagName.toLowerCase()} "${label}" ${Math.round(r.width)}×${Math.round(r.height)}`);
      }
    }
    return out;
  }, [min, root] as const);
}
