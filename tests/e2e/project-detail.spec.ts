import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Project detail pages (page-specifications.md §4). 2 verified case studies + 12 placeholder projects. */
const OUT = 'tests/visual/__out__';
const URL = '/projects/placeholder-project-juliett';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);

test.beforeEach(async ({ page }) => consent(page));

test('sections render in the reference order', async ({ page }) => {
  await page.goto(URL);
  expect(await page.$$eval('main [data-section]', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'project-hero', 'project-tags', 'project-body', 'similar-title', 'similar-projects',
  ]);
  await expect(page.locator('h1')).toHaveText('Placeholder project Juliett');
  await expect(page).toHaveTitle(/^Placeholder project Juliett \|/);
  // Body: cover → mission → 4 numbered sections; 5 single images + one row of 3
  const body = page.locator('[data-section="project-body"]');
  expect(await body.locator('h2').allTextContents()).toEqual(['Our mission', ...Array(4).fill('Section title placeholder')]);
  expect(await body.locator('.case-text__number').allTextContents()).toEqual(['01', '02', '03', '04']);
  await expect(body.locator('.case-media__image')).toHaveCount(8);
  await expect(body.locator('.case-media__image--portrait')).toHaveCount(3);
  await expect(body.locator('section').first()).toHaveClass(/case-media--first/);
});

test('back link, tag strip and hours', async ({ page }) => {
  await page.goto(URL);
  const back = page.getByRole('link', { name: 'Back to all projects' });
  await expect(back).toHaveAttribute('href', '/projects');
  const strip = page.locator('[data-section="project-tags"]');
  await expect(strip.locator('dt')).toHaveText(['Apps', 'Industry', 'Type of project', 'Hours spent']);
  await expect(strip.getByRole('list', { name: 'Apps' }).locator('.badge--app')).toHaveText(['Website', 'Portal', 'Jobs']);
  await expect(strip.getByRole('list', { name: 'Industry' }).locator('.badge--industry')).toHaveText(['Technology & Gaming', 'Software']);
  await expect(strip.getByRole('list', { name: 'Type of project' }).locator('.badge--type')).toHaveText(['Custom']);
  await expect(strip.locator('dd').last()).toHaveText('00 hours');
  // Placeholders have no live site, so no "Visit website" button (no fake link)
  await expect(page.getByRole('link', { name: /Visit website/ })).toHaveCount(0);
  await back.click();
  await expect(page).toHaveURL(/\/projects$/);
});

test('tag strip: 2 × 2 below 992 px, one row from 992 px', async ({ page }, info) => {
  await page.goto(URL);
  const tops = await page.locator('.tag-strip__group').evaluateAll((els) => els.map((e) => (e as HTMLElement).offsetTop));
  expect(new Set(tops).size).toBe(info.project.name === 'desktop' ? 1 : 2);
});

test('similar projects: 3 linked cards, current project excluded', async ({ page }, info) => {
  await page.goto(URL);
  await expect(page.locator('[data-section="similar-title"] h2')).toHaveText('Similar projects');
  const cards = page.locator('[data-section="similar-projects"] [data-project-card]');
  await expect(cards.locator('h3')).toHaveText(['Placeholder project Bravo', 'Placeholder project November', 'Placeholder project Delta']);
  const lefts = await cards.evaluateAll((els) => els.map((e) => Math.round((e as HTMLElement).offsetLeft)));
  expect(new Set(lefts).size).toBe(info.project.name === 'desktop' ? 3 : 1);
  await cards.first().getByRole('link').click();
  await expect(page).toHaveURL(/\/projects\/placeholder-project-bravo$/);
});

test('all 14 detail pages exist and every internal link on them resolves', async ({ page }) => {
  test.skip(test.info().project.name !== 'desktop', 'one viewport is enough for route checks');
  test.setTimeout(90_000);
  await page.goto('/projects');
  const hrefs = await page.locator('[data-project-card] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')!));
  expect(hrefs).toHaveLength(14);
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
});

test('/projects/<number> redirects to the slug', async ({ page }) => {
  await page.goto('/projects/10');
  await expect(page).toHaveURL(/\/projects\/placeholder-project-juliett$/);
  await expect(page.locator('h1')).toHaveText('Placeholder project Juliett');
});

test('navigation marks "projects" as active', async ({ page }) => {
  await page.goto(URL);
  const active = await page.locator('header a[aria-current="page"]').allTextContents();
  expect(active.map((t) => t.trim().toLowerCase())).toContain('projects');
});

test('placeholder content is flagged', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('h1')).toHaveAttribute('data-placeholder', '');
  await expect(page.locator('[data-section="project-body"]')).toHaveAttribute('data-placeholder', '');
  expect(await page.locator('main [data-placeholder]').count()).toBeGreaterThanOrEqual(7);
});

test.describe('verified case study (official source)', () => {
  const CASE = '/projects/cloud-kitchen';

  test('summarises the official case study: problem → assessment → strategy → implementation → outcome', async ({ page }) => {
    await page.goto(CASE);
    await expect(page.locator('h1')).toHaveText('Building a Scalable Cloud-Kitchen Business');
    await expect(page.locator('h1')).not.toHaveAttribute('data-placeholder', '');
    const body = page.locator('[data-section="project-body"]');
    await expect(body).not.toHaveAttribute('data-placeholder', '');
    expect(await body.locator('h2').allTextContents()).toEqual(['The problem', 'Assessment', 'Strategy', 'Implementation', 'Outcome']);
    // No invented imagery: the verified record has no image placeholders
    await expect(body.locator('.case-media__image')).toHaveCount(0);
    // Qualifiers of the official results are kept
    await expect(body).toContainText('assumptions tested');
    await expect(body).toContainText('reported a footprint of three cloud-kitchen locations');
    const source = body.getByRole('link', { name: /Official case study: Cloud Kitchen/ });
    await expect(source).toHaveAttribute('href', 'https://www.growsparkconsulting.com/case-studies/cloud-kitchen/');
    await expect(source).toHaveAttribute('target', '_blank');
  });

  test('tag strip: no hours are invented; the qualified timeline is shown; empty groups are omitted', async ({ page }) => {
    await page.goto(CASE);
    const strip = page.locator('[data-section="project-tags"]');
    await expect(strip.locator('dt')).toHaveText(['Industry', 'Type of project', 'Timeline']);
    await expect(strip.locator('dd').last()).toHaveText('3 locations in 8 months (reported)');
    await expect(strip).not.toContainText('hours');
  });

  test('no overflow, console errors or serious a11y issues; screenshot', async ({ page }, info) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto('/projects/water-manufacturer');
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
    await page.screenshot({ path: `${OUT}/project-detail-verified-${info.project.name}.png`, fullPage: true });
  });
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
