import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Design refinements (2026-12-15): home contact form, calmer marquees, shared reviews carousel,
 * navigation order, footer Blog link and /blog, removal of /reviews.
 */
const OUT = 'tests/visual/__out__';
const isDesktop = (name: string) => name === 'desktop';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const scrollThrough = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
};
const noOverflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.describe('home contact form', () => {
  test('sits between the hero and Latest projects, centred, with the requested fields', async ({ page }, info) => {
    await page.goto('/');
    const order = await page.$$eval('main > section', (els) => els.slice(0, 3).map((e) => e.getAttribute('data-section')));
    expect(order).toEqual(['hero', 'home-contact', 'projects']);

    const section = page.locator('[data-section="home-contact"]');
    await expect(section.getByRole('heading', { level: 2, name: 'Request a business assessment' })).toBeVisible();
    const form = section.getByRole('form', { name: 'Request a business assessment' });
    await expect(form).toBeVisible();
    for (const name of [/Full name/, /Work email/, /Phone number/, /Company name/, /Service of interest/, /Project description/]) {
      await expect(form.getByLabel(name)).toBeVisible();
    }
    await expect(form.getByLabel(/Phone number/)).not.toHaveAttribute('required', '');
    await expect(form.getByLabel(/Company name/)).not.toHaveAttribute('required', '');
    await expect(form.locator('[name="budget"]')).toHaveCount(0);
    await expect(form.getByRole('button', { name: 'Request Business Assessment' })).toBeVisible();
    await expect(form.locator('[data-integration-pending]')).toContainText('Preview form');

    // Centred: the panel's centre matches the viewport's within a few pixels
    await page.locator('#home-contact-form').scrollIntoViewIfNeeded();
    const box = (await page.locator('#home-contact-form').boundingBox())!;
    const vw = page.viewportSize()!.width;
    expect(Math.abs(box.x + box.width / 2 - vw / 2)).toBeLessThan(12);
    if (isDesktop(info.project.name)) expect(box.width).toBeLessThan(vw * 0.7); // a centred column, not full width
  });

  test('validates accessibly and never claims a message was sent', async ({ page }) => {
    await page.goto('/');
    const form = page.locator('[data-section="home-contact"] form');
    await form.getByRole('button', { name: 'Request Business Assessment' }).click();
    await expect(form.getByLabel(/Full name/)).toHaveAttribute('aria-invalid', 'true');
    await expect(form.getByLabel(/Full name/)).toBeFocused();
    await expect(form.locator('[data-form-status]')).toHaveText('Please check the highlighted fields.');

    await form.getByLabel(/Full name/).fill('Test Person');
    await form.getByLabel(/Work email/).fill('test@example.com');
    await form.getByLabel(/Service of interest/).selectOption({ index: 1 });
    await form.getByLabel(/Project description/).fill('A project description that is long enough to pass.');
    await form.getByRole('checkbox').check();
    await form.getByRole('button', { name: 'Request Business Assessment' }).click();
    const status = form.locator('[data-form-status]');
    await expect(status).toContainText('has not been sent');
    await expect(status).not.toContainText(/has been sent/);
    await expect(form.getByLabel(/Full name/)).toHaveValue('Test Person'); // nothing is lost
  });
});

test.describe('marquee pace', () => {
  test('section marquees are slower than before (35 s below 992 px, 105 s from 992 px) and stay linear', async ({ page }, info) => {
    for (const url of ['/', '/about-us']) {
      await page.goto(url);
      const rows = await page.locator('[data-marquee-row]').evaluateAll((els) =>
        els.map((e) => { const s = getComputedStyle(e); return { d: s.animationDuration, t: s.animationTimingFunction, n: s.animationName, i: s.animationIterationCount }; }));
      expect(rows).toHaveLength(2);
      for (const r of rows) {
        expect(r.d).toBe(isDesktop(info.project.name) ? '105s' : '35s');
        expect(r.t).toBe('linear');
        expect(r.i).toBe('infinite');
      }
      expect(rows.map((r) => r.n)).toEqual(['marquee', 'marquee-reverse']);
    }
  });
  test('the style guide demo keeps the shared loop speed', async ({ page }, info) => {
    await page.goto('/_styleguide');
    const d = await page.locator('.animate-marquee').first().evaluate((e) => getComputedStyle(e).animationDuration);
    expect(d).toBe(isDesktop(info.project.name) ? '60s' : '20s');
  });
});

test.describe('reviews carousel', () => {
  for (const url of ['/', '/services', '/projects', '/about-us']) {
    test(`appears on ${url}, labelled as sample data`, async ({ page }) => {
      await page.goto(url);
      const section = page.locator('[data-section="reviews"]');
      await expect(section).toHaveCount(1);
      await expect(section.locator('[data-reviews-sample-notice]')).toContainText('not real or verified');
      const tiles = section.locator('.review-tile');
      expect(await tiles.count()).toBeGreaterThan(3);
      await expect(tiles.first().locator('.review-tile__sample')).toContainText('Sample');
      await expect(tiles.first().getByRole('img', { name: 'Google review (sample)' })).toHaveCount(1);
      await expect(tiles.first().getByRole('img', { name: /Sample rating: 5 out of 5/ })).toHaveCount(1);
    });
  }

  test('does not appear on /contactus', async ({ page }) => {
    await page.goto('/contactus');
    await expect(page.locator('[data-section="reviews"], [data-reviews-carousel]')).toHaveCount(0);
  });

  test('cards per view, arrows, end states and swipe scrolling', async ({ page }, info) => {
    await page.goto('/services');
    const section = page.locator('[data-section="reviews"]');
    await section.scrollIntoViewIfNeeded();
    const viewport = section.locator('[data-reviews-viewport]');
    const prev = section.getByRole('button', { name: 'Previous reviews' });
    const next = section.getByRole('button', { name: 'Next reviews' });

    const perView = await viewport.evaluate((v) => {
      const card = v.querySelector('.review-tile')!.getBoundingClientRect().width;
      return v.clientWidth / card;
    });
    const expected = { desktop: 3, tablet: 2, mobile: 1.12 }[info.project.name as 'desktop' | 'tablet' | 'mobile'];
    expect(perView).toBeGreaterThan(expected - 0.15);
    expect(perView).toBeLessThan(expected + 0.25);

    await expect(prev).toBeDisabled();
    await expect(next).toBeEnabled();
    await next.click();
    await expect.poll(() => viewport.evaluate((v) => v.scrollLeft)).toBeGreaterThan(100);
    await expect(prev).toBeEnabled();
    // Snaps to a card edge
    await expect.poll(() => viewport.evaluate((v) => {
      const first = v.querySelector('.review-tile')!.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(v.querySelector('ul')!).columnGap);
      const step = first + gap;
      const r = v.scrollLeft % step;
      return Math.min(r, step - r);
    })).toBeLessThan(3);
    // To the end: next disables
    for (let i = 0; i < 8 && (await next.isEnabled()); i++) { await next.click(); await page.waitForTimeout(500); }
    await expect(next).toBeDisabled();
    await prev.click();
    await expect(next).toBeEnabled();

    // Native horizontal scrolling (what a swipe or trackpad does) moves the track and updates the arrows
    await viewport.evaluate((v) => v.scrollTo({ left: 0, behavior: 'auto' }));
    await expect(prev).toBeDisabled();
    await viewport.hover();
    await page.mouse.wheel(400, 0);
    await expect.poll(() => viewport.evaluate((v) => v.scrollLeft)).toBeGreaterThan(50);
    await expect(prev).toBeEnabled();
    // Keyboard: the viewport is focusable
    await expect(viewport).toHaveAttribute('tabindex', '0');
  });

  test('Read more expands and collapses long reviews', async ({ page }) => {
    await page.goto('/about-us');
    const section = page.locator('[data-section="reviews"]');
    const more = section.locator('[data-review-more]:not([hidden])').first();
    await expect(more).toBeVisible();
    const text = page.locator(`#${await more.getAttribute('aria-controls')}`);
    const collapsed = (await text.boundingBox())!.height;
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(more).toHaveText('Show less');
    expect((await text.boundingBox())!.height).toBeGreaterThan(collapsed);
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('blog and removed reviews page', () => {
  test('footer Navigation lists Home, Services, Projects, About us, Contact us, Blog; /blog loads', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Footer Navigation' });
    await expect(nav.getByRole('link')).toHaveText(['Home', 'Services', 'Projects', 'About us', 'Contact us', 'Blog']);
    await nav.getByRole('link', { name: 'Blog' }).click();
    await expect(page).toHaveURL(/\/blog$/);
    await expect(page).toHaveTitle(/^Blog \|/);
    await expect(page.locator('h1')).toHaveText('Our blog');
    await expect(page.locator('[data-blog-empty]')).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(0);
    await expect(page.locator('[data-section="reviews"]')).toHaveCount(0);
  });

  test('no page links to /reviews, and the old URL redirects home', async ({ page }) => {
    for (const url of ['/', '/services', '/projects', '/about-us', '/contactus', '/blog']) {
      await page.goto(url);
      await expect(page.locator('a[href^="/reviews"]')).toHaveCount(0);
    }
    await page.goto('/reviews');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('[data-section="hero"]')).toBeVisible();
  });
});

test.describe('layout', () => {
  for (const url of ['/', '/services', '/projects', '/about-us', '/contactus', '/blog']) {
    test(`no horizontal overflow, console errors or serious a11y issues on ${url}; screenshot`, async ({ page }, info) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
      await consent(page);
      await page.goto(url);
      await scrollThrough(page);
      expect(await noOverflow(page)).toBe(true);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(1500);
      // .service-card__n: pre-existing decorative outline numbers (aria-hidden), outside this change
      const axe = await new AxeBuilder({ page }).include('main').exclude('.service-card__n').analyze();
      expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      expect(errors).toEqual([]);
      const name = url === '/' ? 'home' : url.slice(1);
      await page.screenshot({ path: `${OUT}/refine-${name}-${info.project.name}.png`, fullPage: true });
    });
  }
});
