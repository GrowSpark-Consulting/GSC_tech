import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Projects listing (page-specifications.md §3). The 12 portfolio projects, 6 per page; no filter bar (removed 2026-12-18). */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

const cards = (page: Page) => page.locator('[data-project-card]:visible');
const names = (page: Page) => cards(page).locator('h3').allTextContents();
const loadMore = (page: Page) => page.locator('[data-load-more]');

test.beforeEach(async ({ page, javaScriptEnabled }) => {
  await consent(page);
  await page.goto('/projects');
  if (javaScriptEnabled) await expect(page.locator('[data-projects-filter][data-ready]')).toHaveCount(1);
});

test('hero, sections and navigation', async ({ page }) => {
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'projects-hero', 'projects-list', 'reviews',
  ]);
  await expect(page.locator('h1')).toHaveText("Our Work: Websites, Apps and Online Stores We've Built");
  await expect(page.locator('h1 .highlight')).toHaveText("We've Built");
  const active = await page.locator('header a[aria-current="page"]').allTextContents();
  expect(active.map((t) => t.trim().toLowerCase())).toContain('projects');
});

test('6 cards, then Load more shows the last 6', async ({ page }) => {
  await expect(cards(page)).toHaveCount(6);
  await expect(loadMore(page)).toHaveText('Load more (6)');
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(12);
  // Focus moves to the first new card
  await expect(page.locator('[data-project-card]').nth(6)).toBeFocused();
  await expect(loadMore(page)).toBeHidden();
  expect(await names(page)).toEqual([
    'BoutiqueWare', 'Chelliah Website', 'Nenjam Matrimony', 'McCarthy Website', 'Sales & Marketing CRM', 'HR & People CRM', 'Project Management CRM',
    'McCarthy Tech', 'DreamFit', 'mbiz.online', 'Spark Agent', 'Water Vita',
  ]);
});

test('no filter bar or search anywhere on the page', async ({ page }) => {
  await expect(page.locator('.projects-filter__bar, select, [data-filter-search], [data-filter-all], [data-empty]')).toHaveCount(0);
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /All projects/ })).toHaveCount(0);
});

test('fully keyboard operable', async ({ page }) => {
  await page.getByRole('link', { name: /^Discover more\s?: BoutiqueWare$/ }).focus();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /^Discover more\s?: HR & People CRM$/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(loadMore(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(cards(page)).toHaveCount(12);
});

test('the 12 projects: 11 real screenshots, 1 labelled placeholder (Water Vita); every card links to an existing detail page', async ({ page }) => {
  await expect(page.locator('[data-project-card][data-placeholder]')).toHaveCount(0);
  await expect(page.locator('[data-project-card][data-verified]')).toHaveCount(12);
  const shots = page.locator('[data-project-card] .project-card__media img');
  expect(await shots.evaluateAll((els) => els.map((e) => e.getAttribute('src')))).toEqual([
    '/media/projects/boutiqueware.webp', '/media/projects/chelliah-website.webp', '/media/projects/nenjam-matrimony.webp',
    '/media/projects/mccarthy-website.webp', '/media/projects/sales-marketing-crm.webp',
    '/media/projects/hr-people-crm.webp', '/media/projects/project-management-crm.webp', '/media/projects/mccarthy-tech.webp',
    '/media/projects/dreamfit.webp',
    '/media/projects/mbiz-online.webp', '/media/projects/spark-agent.webp',
  ]);
  for (const src of await shots.evaluateAll((els) => els.map((e) => e.getAttribute('src')!))) {
    expect((await page.request.get(src)).status(), src).toBe(200);
  }
  await expect(page.locator('[data-project-card] .project-card__media[data-placeholder]')).toHaveCount(1);
  await expect(page.locator('[data-section="projects-hero"] [data-placeholder]')).toHaveCount(0);
  // Cards open the detail page (the live site is linked from there)
  const hrefs = await page.locator('[data-project-card] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs).toEqual([
    '/projects/boutiqueware', '/projects/chelliah-website', '/projects/nenjam-matrimony', '/projects/mccarthy-website', '/projects/sales-marketing-crm',
    '/projects/hr-people-crm', '/projects/project-management-crm', '/projects/mccarthy-tech', '/projects/dreamfit',
    '/projects/mbiz-online', '/projects/spark-agent', '/projects/water-vita',
  ]);
  for (const href of hrefs) expect((await page.request.get(href!)).status()).toBe(200);
  await expect(page.locator('[data-project-card]', { hasText: 'HR & People CRM' })).toContainText('In development');
});

test('layout: grid columns per viewport', async ({ page }, info) => {
  const lefts = await cards(page).evaluateAll((els) => els.map((e) => Math.round((e as HTMLElement).offsetLeft)));
  expect(new Set(lefts).size).toBe(info.project.name === 'desktop' ? 3 : 1);
});

test('no overflow, console errors or serious a11y issues; screenshots', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.reload();
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  const settled = () =>
    page.locator('[data-reveal], [data-project-card]:visible').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
  await expect.poll(settled, { timeout: 45_000 }).toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} ${n.failureSummary ?? ''}`).join(' | ')}`)).toEqual([]);
  await page.screenshot({ path: `${OUT}/projects-${info.project.name}.png`, fullPage: true });

  // All pages loaded: everything visible after loading more
  await expect(cards(page)).toHaveCount(6);
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(12);
  await expect.poll(settled, { timeout: 15_000 }).toBe(0);
  await page.screenshot({ path: `${OUT}/projects-all-${info.project.name}.png`, fullPage: true });
  expect(errors).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately, including cards shown by Load more', async ({ page }) => {
    const hidden = () =>
      page.locator('[data-reveal], [data-project-card]:visible').evaluateAll((els) =>
        els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(await hidden()).toBe(0);
    await loadMore(page).click();
    await expect(cards(page)).toHaveCount(12);
    expect(await hidden()).toBe(0);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('all 12 projects are listed and Load more (JS only) is hidden', async ({ page }) => {
    await expect(cards(page)).toHaveCount(12);
    await expect(loadMore(page)).toBeHidden();
  });
});
