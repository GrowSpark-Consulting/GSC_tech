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
    'services-hero', 'services-overview', 'process', 'estimate',
  ]);
  await expect(page).toHaveTitle(/^Services \|/);
  await expect(page.locator('h1')).toHaveText('Services built around your business');
  await expect(page.locator('h1 .highlight')).toBeVisible();
  await expect(page.locator('#services-overview-title')).toHaveText('What we do');
  await expect(page.locator('#process-title')).toHaveText('How we work');
});

test('all 10 services are visible with number, category, name, description and tags', async ({ page }) => {
  await page.goto('/services');
  await expect(cards(page)).toHaveCount(10);
  await expect(cards(page).locator('h3')).toHaveText([
    'Website Design', 'Web Development', 'CRM Development', 'ERP Solutions', 'SaaS Product Development',
    'Mobile App Development', 'Custom Software Development', 'AI Integration and Automation',
    'SEO and Search Optimization', 'Digital Marketing',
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

test('grid: 2 columns from 768 px, 1 below; process 2 × 2 from 576 px', async ({ page }, info) => {
  await page.goto('/services');
  const lefts = await cards(page).evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetLeft));
  expect(new Set(lefts).size).toBe(info.project.name === 'mobile' ? 1 : 2);
  const steps = page.locator('[data-process-step]');
  await expect(steps).toHaveCount(4);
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

test('navigation: services stays a dropdown, reaches /services and is active there', async ({ page }, info) => {
  await page.goto('/');
  expect((await page.request.get('/services')).status()).toBe(200);
  if (info.project.name === 'desktop') {
    await page.getByRole('button', { name: 'services' }).click();
    await page.locator('[data-dropdown-panel] a', { hasText: 'All services' }).click();
  } else {
    await page.locator('[data-menu-toggle]').click();
    await page.locator('[data-mobile-menu]').getByRole('button', { name: 'services' }).click();
    await page.locator('[data-mobile-menu] a', { hasText: 'All services' }).click();
  }
  await expect(page).toHaveURL(/\/services$/);
  const toggle = info.project.name === 'desktop' ? page.locator('[data-dropdown-toggle]') : page.locator('[data-submenu-toggle]');
  await expect(toggle).toHaveClass(/is-active/);
  await expect(page.locator('header a[aria-current="page"]')).toHaveText(['All services', 'All services']);
});

test('CTA links to an existing page, and no link in main is broken', async ({ page }) => {
  await page.goto('/services');
  const cta = page.locator('[data-section="estimate"] a.btn');
  await expect(cta).toHaveCount(1);
  const contact = await page.request.get('/contactus');
  if (contact.ok()) await expect(cta).toHaveAttribute('href', '/contactus');
  else {
    await expect(cta).toHaveAttribute('href', '/projects');
    await expect(page.locator('[data-cta-note]')).toHaveText('Contact page coming soon');
  }
  const hrefs = await page.locator('main a[href]').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  for (const href of new Set(hrefs)) expect((await page.request.get(href)).status(), href).toBe(200);
});

test('keyboard: Tab order reaches the CTA from the page content', async ({ page }) => {
  await page.goto('/services');
  // Cards are not links (no detail pages), so the CTA is the only tab stop inside main
  const focusables = await page.locator('main a, main button, main [tabindex]:not([tabindex="-1"])').count();
  expect(focusables).toBe(1);
  // From the skip link, the next Tab stops inside main are header items, then the CTA
  const cta = page.locator('[data-section="estimate"] a.btn');
  await page.locator('main').focus();
  await page.keyboard.press('Tab');
  await expect(cta).toBeFocused();
  // Focus ring is the design system's box-shadow (global.css :focus-visible)
  expect(await cta.evaluate((e) => e.matches(':focus-visible') && getComputedStyle(e).boxShadow !== 'none')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/(projects|contactus)$/);
});

test('placeholder content is flagged', async ({ page }) => {
  await page.goto('/services');
  await expect(page.locator('[data-service-card][data-placeholder]')).toHaveCount(10);
  await expect(page.locator('[data-process-step][data-placeholder]')).toHaveCount(4);
  expect(await page.locator('main [data-placeholder]').count()).toBeGreaterThanOrEqual(17);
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
