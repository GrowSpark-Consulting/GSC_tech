import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const OUT = 'tests/visual/__out__';
const ORDER = ['hero', 'projects', 'marquee', 'services', 'testimonials', 'logos', 'features', 'estimate', 'faq'];
const consent = async (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const scrollThrough = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  await page.waitForTimeout(2600);
};

test('sections render in the documented order [page-specifications §1]', async ({ page }) => {
  await page.goto('/');
  expect(await page.$$eval('[data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual(ORDER);
});

test('six project cards; 3 columns at 1440, 1 column below 992', async ({ page }, info) => {
  await page.goto('/');
  const cards = page.locator('[data-project-card]');
  await expect(cards).toHaveCount(6);
  const lefts = new Set(await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left))));
  expect(lefts.size).toBe(info.project.name === 'desktop' ? 3 : 1);
  await expect(page.getByRole('link', { name: 'See all projects (6)' })).toHaveAttribute('href', '/projects');
});

test('project cards become visible after scrolling (entrance animation completes)', async ({ page }) => {
  await page.goto('/');
  await scrollThrough(page);
  // Poll: under heavy rendering GSAP's lag smoothing stretches the 2 s stagger.
  await expect
    .poll(() => page.locator('[data-project-card]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 10_000 })
    .toBe(0);
});

test('testimonials animate at ≥ 992 and stack below', async ({ page }, info) => {
  await page.goto('/');
  const anim = await page.locator('.testimonial').first().evaluate((e) => getComputedStyle(e).animationName);
  if (info.project.name === 'desktop') expect(anim).toBe('testimonial-left');
  else expect(anim).toBe('none');
  await expect(page.locator('.testimonial')).toHaveCount(9);
});

test('marquee: two rows moving in opposite directions', async ({ page }) => {
  await page.goto('/');
  const names = await page.locator('[data-marquee-row]').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
  expect(names).toEqual(['marquee', 'marquee-reverse']);
});

test('services list: 5 rows with 2px dividers from the token', async ({ page }) => {
  await page.goto('/');
  const rows = page.locator('[data-section="services"] li');
  await expect(rows).toHaveCount(5);
  expect(await rows.first().evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe('2px');
});

test('FAQ: keyboard toggles, one item open at a time', async ({ page }) => {
  await consent(page);
  await page.goto('/');
  const q = page.locator('.faq-item__btn');
  await expect(q).toHaveCount(6);
  await q.nth(0).focus();
  await page.keyboard.press('Enter');
  await expect(q.nth(0)).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#faq-a-0')).toBeVisible();
  await q.nth(1).click();
  await expect(q.nth(0)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#faq-a-0')).toBeHidden();
  await expect(page.locator('#faq-a-1')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#faq-a-1')).toBeHidden();
});

test('placeholder content is flagged', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('[data-placeholder]').count()).toBeGreaterThan(30);
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto('/');
  await scrollThrough(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  // Contrast is only meaningful once reveals have finished. Parallel headless workers software-render
  // the page at a few fps, and GSAP's lag smoothing then slows every tween, so a fixed wait can catch
  // cards mid-fade (measured: the same happens with the background videos blocked).
  await expect
    .poll(() => page.locator('[data-project-card], [data-reveal]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 45_000 })
    .toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/home-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('cards visible without scrolling; loops paused', async ({ page }) => {
    await page.goto('/');
    const hidden = await page.locator('[data-project-card]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
    expect(await page.locator('[data-marquee-row]').first().evaluate((e) => getComputedStyle(e).animationPlayState)).toBe('paused');
  });
});

test.describe('no JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all content visible', async ({ page }) => {
    await page.goto('/');
    const hidden = await page.locator('[data-reveal], [data-project-card]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
  });
});
