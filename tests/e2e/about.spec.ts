import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** About page (page-specifications.md §2). */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

test('sections render in the documented order', async ({ page }) => {
  await page.goto('/about-us');
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'about-hero', 'team-title', 'team-photo', 'marquee', 'features',
  ]);
  await expect(page.locator('h1')).toHaveText('About us');
  await expect(page.locator('h1 .highlight, h1 [class*="highlight"]').first()).toBeVisible();
  await expect(page.locator('[data-section="team-title"] h2')).toHaveText('Meet our team');
});

test('intro: two columns from 768 px, one below', async ({ page }, info) => {
  await page.goto('/about-us');
  const cols = await page.locator('.text-two-col').evaluate((e) => getComputedStyle(e).columnCount);
  expect(cols).toBe(info.project.name === 'mobile' ? 'auto' : '2');
});

test('team photo: 3:2, 20 px radius, note only ≥ 768 px, no video until fish-1 is supplied', async ({ page }, info) => {
  await page.goto('/about-us');
  const fig = page.locator('.team-photo');
  // Layout size, not the bounding box: the reveal briefly rotates the figure by 1°.
  const ratio = await fig.evaluate((e) => (e as HTMLElement).offsetWidth / (e as HTMLElement).offsetHeight);
  expect(Math.abs(ratio - 1.5)).toBeLessThan(0.01);
  expect(await fig.evaluate((e) => getComputedStyle(e).borderTopLeftRadius)).toBe('20px');
  await expect(page.locator('.team-photo__note')).toBeVisible({ visible: info.project.name !== 'mobile' });
  await expect(page.locator('[data-section="team-photo"] video')).toHaveCount(0);
});

test('values: marquee + three pastel cards (3 columns ≥ 992)', async ({ page }, info) => {
  await page.goto('/about-us');
  await expect(page.locator('[data-section="marquee"]')).toHaveAttribute('aria-label', /Our values/);
  const cards = page.locator('[data-section="features"] li');
  await expect(cards).toHaveCount(3);
  const tops = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  if (info.project.name === 'desktop') expect(new Set(tops).size).toBe(1);
  else expect(new Set(tops).size).toBe(3);
  await expect(page.locator('[data-section="features"]')).toHaveAttribute('aria-label', 'Our values');
});

test('navigation: "about us" is the active link; header and footer links reach the page', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href="/about-us"]').count();
  expect(hrefs).toBeGreaterThanOrEqual(2); // header (+ mobile menu) and footer
  expect((await page.request.get('/about-us')).status()).toBe(200);
  await page.goto('/about-us');
  const active = await page.locator('header a[aria-current="page"]').allTextContents();
  expect(active.map((t) => t.trim().toLowerCase())).toContain('about us');
});

test('placeholder content is flagged', async ({ page }) => {
  await page.goto('/about-us');
  expect(await page.locator('main [data-placeholder]').count()).toBeGreaterThanOrEqual(5);
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto('/about-us');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  // Wait for reveals to finish (see home.spec): contrast is checked on the final state.
  await expect
    .poll(() => page.locator('[data-reveal]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 45_000 })
    .toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/about-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately', async ({ page }) => {
    await page.goto('/about-us');
    const hidden = await page.locator('[data-reveal]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
  });
});
