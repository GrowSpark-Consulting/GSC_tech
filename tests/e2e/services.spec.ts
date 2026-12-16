import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Services hub (/services) and service detail routes (/services/<slug>). */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const cards = (page: Page) => page.locator('[data-service-card]');

test('sections render in order, with the hero heading and highlight', async ({ page }) => {
  await page.goto('/services');
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'services-hero',
    'services-overview',
    'services-included',
    'services-faq',
  ]);
  await expect(page).toHaveTitle(/Website, App & Ecommerce Development Services/);
  await expect(page.locator('h1')).toHaveText('Website, App and Online Store Development Services');
  await expect(page.locator('h1 .highlight')).toBeVisible();
  await expect(page.locator('#services-overview-title')).toHaveText('What we build');
});

test('all 4 services are visible with number, price, name, description, tags and link', async ({ page }) => {
  await page.goto('/services');
  await expect(cards(page)).toHaveCount(4);
  await expect(cards(page).locator('h3')).toHaveText([
    'Website Development',
    'Ecommerce Development',
    'Mobile App Development',
    'Web Application Development',
  ]);
  await expect(cards(page).locator('.service-card__n')).toHaveText(['01', '02', '03', '04']);
  for (const card of await cards(page).all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    await expect(card.locator('.service-card__category')).toContainText('From ₹');
    await expect(card.locator('.service-card__text')).not.toBeEmpty();
    expect(await card.locator('.service-card__tags .badge').count()).toBeGreaterThanOrEqual(4);
    await expect(card.locator('a.btn')).toHaveAttribute('href', /^\/services\/.+/);
  }
});

test('grid: 2 columns from 768 px, 1 below', async ({ page }, info) => {
  await page.goto('/services');
  const lefts = await cards(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetLeft));
  expect(new Set(lefts).size).toBe(info.project.name === 'mobile' ? 1 : 2);
});

test('card hover fills the numeral and brightens the card', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'hover is a pointer interaction');
  await page.goto('/services');
  const card = cards(page).nth(2);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveCSS('opacity', '1', { timeout: 10_000 });
  const n = card.locator('.service-card__n');
  await expect(n).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  await card.hover();
  await expect(n).toHaveCSS('color', 'rgb(231, 254, 86)');
  await expect(card).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.1)');
});

test('navigation: services is a direct link, active on /services (header and mobile menu)', async ({ page }) => {
  await page.goto('/services');
  for (const sel of ['.nav-link', '.mobile-menu__link']) {
    const link = page.locator(sel, { hasText: /^services$/ });
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', '/services');
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  await expect(page.locator('header [aria-current="page"]')).toHaveCount(2);
});

test('footer service links resolve to the 4 dedicated service pages', async ({ page }) => {
  await page.goto('/services');
  const links = page.locator('footer#bottom nav[aria-label="Footer Services"] a');
  await expect(links).toHaveCount(4);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')!))) {
    expect(href).toMatch(/^\/services\/(website|ecommerce|mobile-app|web-app)-development$/);
    expect((await page.request.get(href)).status(), href).toBe(200);
  }
});

test('no content is left flagged as placeholder', async ({ page }) => {
  await page.goto('/services');
  await expect(page.locator('main [data-placeholder]')).toHaveCount(0);
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto('/services');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(
      () =>
        page
          .locator('[data-reveal]')
          .evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length),
      { timeout: 45_000 },
    )
    .toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.length}`),
  ).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/services-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately and hover does not move cards', async ({ page }, info) => {
    await page.goto('/services');
    const hidden = await page
      .locator('[data-reveal]')
      .evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
    if (info.project.name === 'desktop') {
      const card = cards(page).first();
      await card.hover();
      expect(await card.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
    }
  });
});
