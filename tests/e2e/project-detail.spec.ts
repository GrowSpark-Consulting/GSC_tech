import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Project detail pages (page-specifications.md §4): the 12 portfolio projects. */
const OUT = 'tests/visual/__out__';
const URL = '/projects/sales-marketing-crm';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

test.beforeEach(async ({ page }) => consent(page));

test('sections render in the reference order; the body is only the screenshot', async ({ page }) => {
  await page.goto(URL);
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'project-hero', 'project-tags', 'project-body', 'similar-title', 'similar-projects',
  ]);
  await expect(page.locator('h1')).toHaveText('Sales & Marketing CRM');
  await expect(page).toHaveTitle(/^Sales & Marketing CRM \|/);
  await expect(page.locator('.project-lead')).toHaveText(
    'An end-to-end sales management platform for handling leads, contacts, companies, deals, activities, quotations and sales reporting.',
  );
  // No invented case study: no headings or copy, only the supplied screenshot
  const body = page.locator('[data-section="project-body"]');
  await expect(body.locator('h2')).toHaveCount(0);
  await expect(body.locator('.case-text, .case-mission, .case-source')).toHaveCount(0);
  await expect(body.locator('img.case-media__shot')).toHaveAttribute('src', '/media/projects/sales-marketing-crm.webp');
  await expect(body.locator('.case-media__image')).toHaveCount(0);
  await expect(body.locator('section').first()).toHaveClass(/case-media--first/);
  // Real project: the title is not flagged as placeholder
  await expect(page.locator('h1')).not.toHaveAttribute('data-placeholder', '');
});

test('back link and tag strip (tags, category); no hours, no external links', async ({ page }) => {
  await page.goto(URL);
  const back = page.getByRole('link', { name: 'Back to all projects' });
  await expect(back).toHaveAttribute('href', '/projects');
  const strip = page.locator('[data-section="project-tags"]');
  await expect(strip.locator('dt')).toHaveText(['Tags', 'Type of project']);
  await expect(strip.getByRole('list', { name: 'Tags' }).locator('.badge--app')).toHaveText(['CRM', 'Sales Automation', 'Analytics']);
  await expect(strip.getByRole('list', { name: 'Type of project' }).locator('.badge--type')).toHaveText(['Business Software']);
  await expect(strip).not.toContainText('hours');
  await expect(page.getByRole('link', { name: /Visit website/ })).toHaveCount(0);
  await expect(page.locator('main a[href^="http"]')).toHaveCount(0);
  await back.click();
  await expect(page).toHaveURL(/\/projects$/);
});

test('a supplied site: screenshot in the body and a "Visit website" link to the live URL', async ({ page }) => {
  await page.goto('/projects/boutiqueware');
  const body = page.locator('[data-section="project-body"]');
  await expect(body).not.toHaveAttribute('data-placeholder', '');
  const shot = body.locator('img.case-media__shot');
  await expect(shot).toHaveAttribute('src', '/media/projects/boutiqueware.webp');
  await expect(shot).toHaveAttribute('alt', 'BoutiqueWare home page screenshot');
  await expect(body.locator('.case-media__image')).toHaveCount(0);
  const visit = page.getByRole('link', { name: /Visit website/ });
  await expect(visit).toHaveAttribute('href', 'https://boutiqueware.in');
  await expect(visit).toHaveAttribute('target', '_blank');
});

test('HR & People CRM is presented as a platform foundation in development', async ({ page }) => {
  await page.goto('/projects/hr-people-crm');
  await expect(page.locator('h1')).toHaveText('HR & People CRM');
  await expect(page.locator('.project-lead')).toContainText('platform foundation');
  const strip = page.locator('[data-section="project-tags"]');
  await expect(strip.locator('dt')).toHaveText(['Tags', 'Type of project', 'Timeline']);
  await expect(strip.locator('dd').last()).toHaveText('In development');
  await expect(page.locator('main')).not.toContainText(/payroll|attendance|leave|recruitment/i);
  await expect(page.locator('[data-section="project-body"] img.case-media__shot')).toHaveAttribute('src', '/media/projects/hr-people-crm.webp');
  await expect(page.getByRole('link', { name: /Visit website/ })).toHaveCount(0);
});

test('Nenjam Matrimony: screenshot, verified scope and status, no live link', async ({ page }) => {
  await page.goto('/projects/nenjam-matrimony');
  await expect(page.locator('h1')).toHaveText('Nenjam Matrimony');
  const strip = page.locator('[data-section="project-tags"]');
  await expect(strip.getByRole('list', { name: 'Type of project' }).locator('.badge--type')).toHaveText(['Matrimony App / Mobile Application']);
  await expect(strip.getByRole('list', { name: 'Tags' }).locator('.badge--app')).toHaveText(['Matrimony', 'Flutter', 'Mobile App', 'Membership', 'Razorpay', 'Agent Portal']);
  const body = page.locator('[data-section="project-body"]');
  await expect(body.locator('h2')).toHaveText(['Project scope']);
  await expect(body).toContainText('native payment checkout is not available on web');
  await expect(body).toContainText('tested with mock data');
  await expect(body.locator('img.case-media__shot')).toHaveAttribute('src', '/media/projects/nenjam-matrimony.webp');
  await expect(body.locator('.case-media__image')).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Visit website/ })).toHaveCount(0);
});

test('a project without a screenshot keeps the labelled placeholder', async ({ page }) => {
  await page.goto('/projects/project-management-crm');
  const body = page.locator('[data-section="project-body"]');
  await expect(body).toHaveAttribute('data-placeholder', '');
  await expect(body.locator('.case-media__image')).toHaveAttribute('aria-label', 'Project image placeholder');
  await expect(body.locator('img')).toHaveCount(0);
});

test('tag strip: 2 × 2 below 992 px, one row from 992 px', async ({ page }, info) => {
  // DreamFit has three groups (tags, industry, category): two rows below 992 px
  await page.goto('/projects/dreamfit');
  const tops = await page.locator('.tag-strip__group').evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetTop));
  expect(tops).toHaveLength(3);
  expect(new Set(tops).size).toBe(info.project.name === 'desktop' ? 1 : 2);
});

test('similar projects: 3 linked cards, current project excluded', async ({ page }, info) => {
  await page.goto(URL);
  await expect(page.locator('[data-section="similar-title"] h2')).toHaveText('Similar projects');
  const cards = page.locator('[data-section="similar-projects"] [data-project-card]');
  await expect(cards.locator('h3')).toHaveText(['Project Management CRM', 'BoutiqueWare', 'Chelliah Website']);
  const lefts = await cards.evaluateAll((els) => els.map((e) => Math.round((e as HTMLElement).offsetLeft)));
  expect(new Set(lefts).size).toBe(info.project.name === 'desktop' ? 3 : 1);
  await cards.first().getByRole('link').click();
  await expect(page).toHaveURL(/\/projects\/project-management-crm$/);
});

test('all 12 detail pages exist and every internal link on them resolves', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'one viewport is enough for route checks');
  test.setTimeout(90_000);
  await page.goto('/projects');
  const hrefs = await page.locator('[data-project-card] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  expect(hrefs).toHaveLength(12);
  const checked = new Set<string>();
  for (const href of hrefs) {
    await page.goto(href);
    await expect(page.locator('h1')).toBeVisible();
    const links = await page.locator('main a[href^="/projects"]').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
    for (const l of links) {
      if (checked.has(l)) continue;
      checked.add(l);
      expect((await page.request.get(l)).status(), l).toBe(200);
    }
  }
  // The removed records are gone
  for (const gone of ['/projects/cloud-kitchen', '/projects/water-manufacturer', '/projects/placeholder-project-juliett', '/projects/sales-n-crm']) {
    expect((await page.request.get(gone)).status(), gone).toBe(404);
  }
});

test('/projects/<number> redirects to the slug', async ({ page }) => {
  await page.goto('/projects/5');
  await expect(page).toHaveURL(/\/projects\/sales-marketing-crm$/);
  await expect(page.locator('h1')).toHaveText('Sales & Marketing CRM');
});

test('navigation marks "projects" as active', async ({ page }) => {
  await page.goto(URL);
  const active = await page.locator('header a[aria-current="page"]').allTextContents();
  expect(active.map((t) => t.trim().toLowerCase())).toContain('projects');
});

test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => page.locator('[data-reveal], [data-project-card]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 45_000 })
    .toBe(0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  expect(errors).toEqual([]);
  await page.screenshot({ path: `${OUT}/project-detail-${info.project.name}.png`, fullPage: true });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately', async ({ page }) => {
    await page.goto(URL);
    const hidden = await page.locator('[data-reveal], [data-project-card]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
  });
});
