import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Services overview (/services). The reference has no overview page, so the layout is our proposal. */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const cards = (page: Page) => page.locator('[data-service-card]');

test('sections render in order, with the hero heading and highlight', async ({ page }) => {
  await page.goto('/services');
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'services-hero', 'services-overview', 'process', 'reviews',
  ]);
  await expect(page).toHaveTitle(/^Services \|/);
  await expect(page.locator('h1')).toHaveText('Services built around your business');
  await expect(page.locator('h1 .highlight')).toBeVisible();
  await expect(page.locator('#services-overview-title')).toHaveText('What we do');
  await expect(page.locator('#process-title')).toHaveText('How we work');
});

test('all 10 official services are visible with number, category, name, description and tags', async ({ page }) => {
  await page.goto('/services');
  await expect(cards(page)).toHaveCount(10);
  await expect(cards(page).locator('h3')).toHaveText([
    'Business Transformation Strategy', 'AI Agents & Automation', 'CRM & ERP Implementation', 'Cloud & Enterprise Systems',
    'Custom Software Development', 'Web Development', 'SaaS Product Development', 'Mobile App Development',
    'Legacy Modernization', 'Marketing Strategy & Customer Acquisition',
  ]);
  await expect(cards(page).locator('.service-card__n')).toHaveText(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
  for (const card of await cards(page).all()) {
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    await expect(card.locator('.service-card__category')).not.toBeEmpty();
    await expect(card.locator('.service-card__text')).not.toBeEmpty();
    expect(await card.locator('.service-card__tags .badge').count()).toBeGreaterThanOrEqual(1);
  }
});

test('grid: 2 columns from 768 px, 1 below; framework phases in 2 columns from 576 px, the fifth spanning the row', async ({ page }, info) => {
  await page.goto('/services');
  const lefts = await cards(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetLeft));
  expect(new Set(lefts).size).toBe(info.project.name === 'mobile' ? 1 : 2);
  const steps = page.locator('[data-process-step]');
  await expect(steps.locator('h3')).toHaveText(['Discover', 'Diagnose', 'Design', 'Deploy', 'Drive']);
  await expect(page.locator('section#framework')).toContainText('Grow Spark Business Transformation Framework™');
  if (info.project.name !== 'mobile') {
    const [first, last] = await Promise.all([steps.nth(0).boundingBox(), steps.nth(4).boundingBox()]);
    expect(last!.width).toBeGreaterThan(first!.width * 1.8);
  }
  const stepLefts = await steps.evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetLeft));
  expect(new Set(stepLefts).size).toBe(info.project.name === 'mobile' ? 1 : 2);
  // Title column sits beside the steps only on desktop
  const titleBox = await page.locator('#process-title').boundingBox();
  const firstStep = await steps.first().boundingBox();
  if (info.project.name === 'desktop') expect(firstStep!.x).toBeGreaterThan(titleBox!.x + titleBox!.width);
  else expect(firstStep!.y).toBeGreaterThan(titleBox!.y + titleBox!.height);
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

test('one closing CTA: the footer\'s, with no duplicate page CTA above it', async ({ page }) => {
  await page.goto('/services');
  await expect(page.locator('main [data-section="estimate"]')).toHaveCount(0);
  await expect(page.locator('main a.btn')).toHaveCount(0);
  await expect(page.locator('footer#bottom').getByRole('link', { name: /Request Business Assessment/ })).toHaveAttribute('href', '/contactus');
  // The shared reviews carousel is the last section before the footer
  expect(await page.$$eval('main > section', (els) => els.at(-1)?.getAttribute('data-section'))).toBe('reviews');
});

test('footer service links land on their cards', async ({ page }) => {
  await page.goto('/services');
  const links = page.locator('footer#bottom nav[aria-label="Footer Services"] a');
  await expect(links).toHaveCount(5);
  for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')!))) {
    const id = href.split('#')[1];
    await expect(page.locator(`#${id}[data-service-card]`)).toHaveCount(1);
  }
  await links.first().click();
  await expect(page).toHaveURL(/\/services#business-transformation-strategy$/);
  await expect(page.locator('#business-transformation-strategy')).toBeInViewport();
});

test('cards are not tab stops; main has no interactive content outside the reviews carousel', async ({ page }) => {
  await page.goto('/services');
  expect(await page.locator('main a, main button, main [tabindex]:not([tabindex="-1"])').evaluateAll((els) =>
    els.filter((e) => !e.closest('[data-section="reviews"]')).length)).toBe(0);
});

test('no content is left flagged as placeholder (except the labelled sample reviews)', async ({ page }) => {
  await page.goto('/services');
  await expect(page.locator('main [data-placeholder]:not([data-section="reviews"] *)')).toHaveCount(0);
});

test('the Home methodology link lands on the framework', async ({ page }) => {
  await page.goto('/services#framework');
  await expect(page.locator('#process-title')).toBeInViewport();
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto('/services');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => page.locator('[data-reveal]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 45_000 })
    .toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/services-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately and hover does not move cards', async ({ page }, info) => {
    await page.goto('/services');
    const hidden = await page.locator('[data-reveal]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
    if (info.project.name === 'desktop') {
      const card = cards(page).first();
      await card.hover();
      expect(await card.evaluate((e) => getComputedStyle(e).transform)).toBe('none');
    }
  });
});
