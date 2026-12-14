import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Reviews (/reviews). No genuine testimonials exist yet: every card must read as a sample. */
const OUT = 'tests/visual/__out__';
const URL = '/reviews';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const cards = (page: Page) => page.locator('[data-review]');
/** Reveals finished: fully opaque and untransformed (GSAP leaves an identity matrix). */
const settled = async (page: Page) => {
  // Reveals trigger on scroll: pass through the page once so every section starts
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    window.scrollTo(0, 0);
  });
  await expect
    .poll(() => page.locator('[data-reveal]').evaluateAll((els) =>
      els.filter((e) => {
        const { opacity, transform } = getComputedStyle(e);
        return parseFloat(opacity) < 0.99 || !['none', 'matrix(1, 0, 0, 1, 0, 0)'].includes(transform);
      }).length), { timeout: 45_000 })
    .toBe(0);
};

test('sections render in order with the highlighted hero heading', async ({ page }) => {
  await page.goto(URL);
  expect(await page.$$eval('main > section', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'reviews-hero', 'reviews-list', 'reviews-closing',
  ]);
  await expect(page).toHaveTitle(/^Reviews \|/);
  await expect(page.locator('h1')).toHaveText('What our clients say');
  await expect(page.locator('h1 .highlight')).toHaveText('clients');
  await expect(page.locator('h1 .highlight svg')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Client testimonials' })).toBeAttached();
});

test('one featured card above a list of six', async ({ page }) => {
  await page.goto(URL);
  await expect(cards(page)).toHaveCount(7);
  await expect(page.locator('.review-card--featured')).toHaveCount(1);
  await expect(page.locator('[data-review-grid] > li[data-review]')).toHaveCount(6);
  await settled(page);
  const f = (await page.locator('.review-card--featured').boundingBox())!;
  const g = (await page.locator('[data-review-grid]').boundingBox())!;
  expect(g.y).toBeGreaterThan(f.y + f.height - 1);
});

test('each card: quote, name, role + company, related work; no ratings or verified claims', async ({ page }) => {
  await page.goto(URL);
  for (const card of await cards(page).all()) {
    await expect(card.locator('blockquote')).toContainText('Placeholder testimonial');
    await expect(card.locator('.review-card__name')).toHaveText('Client name');
    await expect(card.locator('.review-card__role')).toHaveText('Role, Company name');
    await expect(card.locator('figcaption')).toBeVisible();
  }
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/★|☆|\bstars?\b|rating|out of 5|verified|trustpilot|google/i);
  await expect(page.locator('main [class*="star"], main [class*="rating"], main [aria-label*="star" i]')).toHaveCount(0);
});

test('placeholders are flagged in markup AND visibly labelled, with a screen-reader explanation', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('[data-review][data-placeholder]')).toHaveCount(7);
  await expect(page.locator('.review-card__sample')).toHaveCount(7);
  for (const s of await page.locator('.review-card__sample').all()) {
    await expect(s).toBeVisible();
    await expect(s).toContainText('not real client feedback');
  }
  await expect(page.locator('[data-section="reviews-hero"] p[data-placeholder]')).toHaveCount(1);
  await expect(page.locator('[data-section="reviews-closing"] [data-placeholder]')).toHaveCount(1);
  // Initials avatars stand in for photos; no image is loaded for a placeholder
  await expect(page.locator('main img')).toHaveCount(0);
});

test('related-work links resolve to existing pages and anchors', async ({ page }) => {
  await page.goto(URL);
  const hrefs = await page.locator('.review-card__related-link').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThanOrEqual(5);
  for (const href of hrefs) {
    const [path, hash] = href.split('#');
    const res = await page.request.get(path);
    expect(res.status(), href).toBe(200);
    if (hash) expect(await res.text(), href).toContain(`id="${hash}"`);
  }
});

test('columns: 3 on desktop, 2 on tablet, 1 on mobile', async ({ page }, info) => {
  await page.goto(URL);
  await settled(page);
  const lefts = await page.locator('[data-review-grid] > li').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(new Set(lefts).size).toBe({ desktop: 3, tablet: 2, mobile: 1 }[info.project.name]);
});

test('closing prompt links to /contactus and differs from the footer CTA', async ({ page }) => {
  await page.goto(URL);
  const closing = page.locator('[data-section="reviews-closing"]');
  await expect(closing.getByRole('link')).toHaveCount(1);
  await expect(closing.getByRole('link', { name: 'Discuss your project' })).toHaveAttribute('href', '/contactus');
  const footerTitle = await page.locator('footer#bottom h2').first().innerText();
  expect(await closing.locator('h2').innerText()).not.toBe(footerTitle);
});

test('navigation: reviews is a direct link, marked current in header and mobile menu', async ({ page }) => {
  await page.goto(URL);
  for (const sel of ['.nav-link', '.mobile-menu__link']) {
    const link = page.locator(sel, { hasText: /^reviews$/ });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', '/reviews');
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  await expect(page.locator('header [aria-current="page"]')).toHaveCount(2);
});

test('keyboard: only the related links and the CTA are tab stops in main, in reading order', async ({ page }) => {
  await page.goto(URL);
  const stops = await page.locator('main a, main button, main [tabindex]:not([tabindex="-1"])').count();
  expect(stops).toBe((await page.locator('.review-card__related-link').count()) + 1);
  await page.locator('.review-card--featured .review-card__related-link').focus();
  await expect(page.locator('.review-card--featured .review-card__related-link')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-review-grid] .review-card__related-link').first()).toBeFocused();
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto(URL);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settled(page);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/reviews-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately and nothing is transformed', async ({ page }) => {
    await page.goto(URL);
    const hidden = await page.locator('[data-reveal]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99 || getComputedStyle(e).transform !== 'none').length);
    expect(hidden).toBe(0);
  });
});
