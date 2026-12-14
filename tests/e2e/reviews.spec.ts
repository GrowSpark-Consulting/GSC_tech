import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Reviews (/reviews). No genuine testimonials exist, so the page shows how work is documented
 * (official case-study format) and the verified engagements. No quotes, names, ratings or badges.
 */
const OUT = 'tests/visual/__out__';
const URL = '/reviews';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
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
    'reviews-hero', 'reviews-method', 'reviews-standard', 'reviews-cases', 'reviews-closing',
  ]);
  await expect(page).toHaveTitle(/^Reviews \|/);
  await expect(page.locator('h1')).toHaveText('How we document our work');
  await expect(page.locator('h1 .highlight')).toHaveText('document');
  await expect(page.locator('h1 .highlight svg')).toBeVisible();
  await expect(page.locator('[data-section="reviews-hero"] p')).toContainText("We'd rather show you the method than promise you the outcome.");
});

test('no testimonials, names, ratings, badges or verified claims are published', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('[data-review], blockquote, [data-review-grid]')).toHaveCount(0);
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/★|☆|\bstars?\b|rating|out of 5|verified|trustpilot|google|Client name|Placeholder testimonial/i);
  // Word-level class match: Tailwind's "self-start" is not a star
  await expect(page.locator('main [class~="star"], main [class*="stars"], main [class*="star-"], main [class*="rating"], main [aria-label*="star" i]')).toHaveCount(0);
  // Only the case-study cards' image blocks stay flagged: no project imagery exists
  await expect(page.locator('main [data-placeholder]:not(.project-card__media)')).toHaveCount(0);
});

test('documentation structure: five steps, the fifth spanning the row from 576 px', async ({ page }, info) => {
  await page.goto(URL);
  const steps = page.locator('[data-section="reviews-method"] [data-process-step]');
  await expect(steps.locator('h3')).toHaveText(['Problem', 'Assessment', 'Strategy', 'Implementation', 'Outcome']);
  await expect(page.locator('[data-section="reviews-standard"] [data-outcome]')).toHaveCount(4);
  await settled(page);
  if (info.project.name !== 'mobile') {
    const [first, last] = await Promise.all([steps.nth(0).boundingBox(), steps.nth(4).boundingBox()]);
    expect(last!.width).toBeGreaterThan(first!.width * 1.8);
  }
});

test('documented engagements: the two verified case studies, linked, plus the official source', async ({ page }) => {
  await page.goto(URL);
  const section = page.locator('[data-section="reviews-cases"]');
  await expect(section.locator('[data-project-card] h3')).toHaveText([
    'Building a Scalable Cloud-Kitchen Business', "Rebuilding a Water Manufacturer's Route to Market",
  ]);
  for (const href of await section.locator('[data-project-card] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')!))) {
    expect((await page.request.get(href)).status(), href).toBe(200);
  }
  await expect(section.getByRole('link', { name: /Official case studies/ })).toHaveAttribute('href', 'https://www.growsparkconsulting.com/case-studies/');
});

test('closing prompt links to /contactus and differs from the footer CTA', async ({ page }) => {
  await page.goto(URL);
  const closing = page.locator('[data-section="reviews-closing"]');
  await expect(closing.getByRole('link')).toHaveCount(1);
  await expect(closing.getByRole('link', { name: 'Discuss your business' })).toHaveAttribute('href', '/contactus');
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
