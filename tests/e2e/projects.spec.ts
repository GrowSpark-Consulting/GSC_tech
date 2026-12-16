import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Projects listing (page-specifications.md §3, interactions.md §5.3). 14 placeholder records, 6 per page. */
const OUT = 'tests/visual/__out__';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

const cards = (page: Page) => page.locator('[data-project-card]:visible');
const names = (page: Page) => cards(page).locator('h3').allTextContents();
const loadMore = (page: Page) => page.locator('[data-load-more]');
const search = (page: Page) => page.getByRole('combobox', { name: 'Search a project' });
const listbox = (page: Page) => page.getByRole('listbox', { name: 'Matching projects' });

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

test('filter controls use the projects taxonomy with counts calculated from our 14 records', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'All projects (14)' })).toHaveAttribute('aria-pressed', 'true');
  const opts = (id: string) => page.locator(`#project-${id} option`).allTextContents();
  expect(await opts('type')).toEqual(['All', 'Strategy & Transformation (2)', 'Standard (5)', 'Custom (4)', 'Logo (2)', 'Photography (1)']);
  expect(await opts('app')).toEqual([
    'All', 'Website (12)', 'Ecommerce (2)', 'Blog (4)', 'Events (3)', 'Portal (3)', 'Jobs (2)', 'Appointments (2)', 'Ordering Platform (1)',
  ]);
  const industries = await opts('industry');
  expect(industries).toHaveLength(21);
  expect(industries.slice(1).every((o) => o.endsWith('(1)'))).toBe(true);
  await expect(page.getByLabel('Type of project')).toBeVisible();
  await expect(page.getByLabel('App used')).toBeVisible();
  await expect(page.getByLabel('Industries')).toBeVisible();
});

test('6 cards, then Load more shows 6 more, then the last 2', async ({ page }) => {
  await expect(cards(page)).toHaveCount(6);
  await expect(loadMore(page)).toHaveText('Load more (8)');
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(12);
  await expect(loadMore(page)).toHaveText('Load more (2)');
  // Focus moves to the first new card
  await expect(page.locator('[data-project-card]').nth(6)).toBeFocused();
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(14);
  await expect(loadMore(page)).toBeHidden();
  expect((await names(page))[13]).toBe('Placeholder project November');
});

test('filters combine (AND) and Load more keeps them', async ({ page }) => {
  await page.getByLabel('App used').selectOption('Blog');
  await expect(cards(page)).toHaveCount(4);
  await expect(loadMore(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'All projects (14)' })).toHaveAttribute('aria-pressed', 'false');
  await page.getByLabel('Type of project').selectOption('Custom');
  expect(await names(page)).toEqual(['Placeholder project Delta', 'Placeholder project November']);
  await page.getByLabel('Industries').selectOption('Science');
  expect(await names(page)).toEqual(['Placeholder project November']);

  // Website matches all 12 placeholders: paging works under a filter and does not reset it
  await page.getByRole('button', { name: 'All projects (14)' }).click();
  await page.getByLabel('App used').selectOption('Website');
  await expect(cards(page)).toHaveCount(6);
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(12);
  await expect(page.getByLabel('App used')).toHaveValue('Website');
  // A filter change starts again at page 1
  await page.getByLabel('Type of project').selectOption('Standard');
  await expect(cards(page)).toHaveCount(5);
  await expect(loadMore(page)).toBeHidden();
});

test('search is debounced (400 ms), filters the grid within the selected filters, and keeps the newest term', async ({ page }) => {
  // Fake timers make the debounce boundary deterministic, even under load.
  await page.clock.install();
  await page.reload();
  await expect(page.locator('[data-projects-filter][data-ready]')).toHaveCount(1);
  await page.getByLabel('Type of project').selectOption('Standard');
  await expect(cards(page)).toHaveCount(5);
  const box = search(page);
  await box.click();
  await page.clock.pauseAt(new Date(Date.now() + 5_000)); // time now moves only via runFor
  // Typed in quick succession: intermediate terms ("l", "li", "lix") must never win over the last one.
  for (const key of ['l', 'i', 'x']) {
    await box.press(key);
    await page.clock.runFor(100);
  }
  await box.press('Backspace');
  await page.clock.runFor(399);
  await expect(cards(page)).toHaveCount(5); // debounce still pending
  await expect(listbox(page)).toBeHidden();
  await page.clock.runFor(1);
  await expect.poll(() => names(page)).toEqual(['Placeholder project Charlie', 'Placeholder project Lima']);
  await expect(listbox(page)).toBeVisible();
  await expect(listbox(page).getByRole('option')).toHaveText(['Placeholder project Charlie', 'Placeholder project Lima']);
  await expect(box).toHaveAttribute('aria-expanded', 'true');
  // Thumbnail + name in each suggestion
  await expect(listbox(page).locator('.projects-suggestion__thumb')).toHaveCount(2);
});

test('autocomplete keyboard: arrows, Enter opens the project, Escape and focus-out close', async ({ page }) => {
  const box = search(page);
  await box.fill('placeholder');
  await expect(listbox(page)).toBeVisible();
  await expect(listbox(page).getByRole('option')).toHaveCount(5);

  await box.press('Escape');
  await expect(listbox(page)).toBeHidden();
  await expect(box).toHaveAttribute('aria-expanded', 'false');
  await expect(box).toBeFocused();

  await box.press('ArrowDown'); // reopens on the first option
  await expect(listbox(page)).toBeVisible();
  await box.press('ArrowDown');
  const second = listbox(page).getByRole('option').nth(1);
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(box).toHaveAttribute('aria-activedescendant', (await second.getAttribute('id'))!);
  // Focus-out closes
  await page.keyboard.press('Tab');
  await expect(listbox(page)).toBeHidden();

  // Enter on the active suggestion opens that project's page
  await box.focus();
  await box.fill('o');
  await expect(listbox(page)).toBeVisible();
  await box.press('ArrowDown');
  await box.press('ArrowDown');
  await expect(listbox(page).getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/projects\/water-manufacturer$/);
  await expect(page.locator('h1')).toHaveText("Rebuilding a Water Manufacturer's Route to Market");
});

test('clicking a suggestion opens the project page', async ({ page }) => {
  await search(page).fill('kilo');
  await listbox(page).getByRole('option', { name: 'Placeholder project Kilo' }).click();
  await expect(page).toHaveURL(/\/projects\/placeholder-project-kilo$/);
});

test('empty state and Reset filters restore the full list', async ({ page }) => {
  await page.getByLabel('Type of project').selectOption('Logo');
  await page.getByLabel('App used').selectOption('Ecommerce');
  await expect(page.getByRole('heading', { name: 'No project found' })).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
  await expect(loadMore(page)).toBeHidden();
  await expect(page.locator('[data-status]')).toHaveText('No project found');
  if (test.info().project.name === 'desktop') await page.screenshot({ path: `${OUT}/projects-empty-desktop.png` });

  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(cards(page)).toHaveCount(6);
  await expect(loadMore(page)).toHaveText('Load more (8)');
  await expect(page.getByLabel('Type of project')).toHaveValue('');
  await expect(page.getByLabel('App used')).toHaveValue('');
  await expect(page.getByRole('button', { name: 'All projects (14)' })).toBeFocused();

  // Empty result from search alone; "All projects" resets the search as well
  await search(page).fill('zzz');
  await expect(page.getByRole('heading', { name: 'No project found' })).toBeVisible();
  await page.getByRole('button', { name: 'All projects (14)' }).click();
  await expect(search(page)).toHaveValue('');
  await expect(cards(page)).toHaveCount(6);
});

test('fully keyboard operable', async ({ page }) => {
  await page.getByRole('button', { name: 'All projects (14)' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Type of project')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('App used')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Industries')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(search(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /^Discover more\s?: Building a Scalable Cloud-Kitchen Business$/ })).toBeFocused();
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /^Discover more\s?: Placeholder project Echo$/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(loadMore(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(cards(page)).toHaveCount(12);
});

test('the 12 placeholders are flagged, the 2 case studies are not; every card links to an existing detail page', async ({ page }) => {
  expect(await page.locator('[data-project-card][data-placeholder]').count()).toBe(12);
  await expect(page.locator('[data-project-card][data-verified]:not([data-placeholder])')).toHaveCount(2);
  await expect(page.locator('[data-section="projects-hero"] [data-placeholder]')).toHaveCount(0);
  const hrefs = await page.locator('[data-project-card] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs).toHaveLength(14);
  for (const href of hrefs) {
    expect(href).toMatch(/^\/projects\/(cloud-kitchen|water-manufacturer|placeholder-project-[a-z]+)$/);
    expect((await page.request.get(href!)).status()).toBe(200);
  }
});

test('layout: filters in one row ≥ 992 px, stacked below; grid columns per viewport', async ({ page }, info) => {
  // Layout boxes (offset*), not bounding boxes: the reveal briefly rotates the bar by 1°.
  const bottoms = await page.locator('.projects-filter__item')
    .evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetTop + (e as HTMLElement).offsetHeight));
  expect(bottoms).toHaveLength(5);
  if (info.project.name === 'desktop') expect(new Set(bottoms).size).toBe(1);
  else expect(new Set(bottoms).size).toBe(5);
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

  // Autocomplete open: also checked by axe, and no overflow with the list open
  await search(page).fill('placeholder');
  await expect(listbox(page)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  // The search filters the grid (the two case studies drop out), so wait for the new cards' entrance
  await expect.poll(settled, { timeout: 45_000 }).toBe(0);
  const axe2 = await new AxeBuilder({ page }).include('[data-projects-filter]').analyze();
  expect(axe2.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  await page.locator('.projects-filter__bar').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/projects-search-${info.project.name}.png` });

  // All pages loaded: everything visible after loading more
  await page.getByRole('button', { name: 'All projects (14)' }).click(); // resets and cancels the pending search
  await expect(cards(page)).toHaveCount(6);
  await loadMore(page).click();
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(14);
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
  test('all 14 projects are listed and the JS-only controls are hidden', async ({ page }) => {
    await expect(cards(page)).toHaveCount(14);
    await expect(page.locator('.projects-filter__bar')).toBeHidden();
    await expect(loadMore(page)).toBeHidden();
  });
});
