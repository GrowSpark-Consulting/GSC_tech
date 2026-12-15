import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** About page (page-specifications.md §2). */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

test('sections render in the documented order', async ({ page }) => {
  await page.goto('/about-us');
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'about-hero', 'team-title', 'leadership', 'marquee', 'features', 'technology', 'methodology', 'reviews',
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

test('team: the three official leaders, then three team members, with portraits, roles and focus areas (3 columns ≥ 992)', async ({ page }, info) => {
  await page.goto('/about-us');
  const leaders = page.locator('[data-leader]');
  await expect(leaders.locator('h3')).toHaveText(['Pragadeesh', 'Susshinder S.A.', 'Raja V.', 'Nithisha Reddy', 'Dhatri Patel', 'Shaaz Alfaiz']);
  await expect(leaders.locator('.leader__role')).toHaveText([
    'Founder & Growth Strategist', 'Co-Founder & Chief Marketing Officer', 'Co-Founder, Technology & Operations',
    'Full Stack & AI Engineer', 'Full Stack & Mobile App Developer', 'Full Stack & Backend Developer',
  ]);
  for (const img of await leaders.locator('img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('alt', /Grow Spark Consulting/);
    expect(await img.evaluate((e) => (e as HTMLImageElement).naturalWidth)).toBe(720);
  }
  const tops = await leaders.evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetTop));
  expect(new Set(tops).size).toBe(info.project.name === 'desktop' ? 2 : 6);
  // No group-photo placeholder is rendered
  await expect(page.locator('.team-photo')).toHaveCount(0);
});

test('principles: "What we believe" marquee + four pastel cards (4 columns at 1440, 2 at 820, 1 at 390)', async ({ page }, info) => {
  await page.goto('/about-us');
  await expect(page.locator('[data-section="marquee"]')).toHaveAttribute('aria-label', /What we believe/);
  const cards = page.locator('[data-section="features"] li');
  await expect(cards.locator('h3')).toHaveText([
    'Execution Is The Strategy', 'Diagnose Before You Prescribe', 'Technology Serves The Business', 'Results Should Be Verifiable',
  ]);
  const tops = await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetTop));
  expect(new Set(tops).size).toBe({ desktop: 1, tablet: 2, mobile: 4 }[info.project.name]!);
  await expect(page.locator('[data-section="features"]')).toHaveAttribute('aria-label', 'What we believe');
});

test('technology & AI and methodology', async ({ page }) => {
  await page.goto('/about-us');
  await expect(page.locator('[data-section="technology"] h3')).toHaveText([
    'AI Agents & Automation', 'Cloud & Enterprise Systems', 'Modern Software Engineering', 'Legacy Modernization',
  ]);
  await expect(page.locator('[data-section="methodology"]')).toContainText('Grow Spark Business Transformation Framework™');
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

test('no content is left flagged as placeholder (except the labelled sample reviews)', async ({ page }) => {
  await page.goto('/about-us');
  await expect(page.locator('main [data-placeholder]:not([data-section="reviews"] *)')).toHaveCount(0);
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
