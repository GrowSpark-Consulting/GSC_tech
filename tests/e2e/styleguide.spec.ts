import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const URL = '/_styleguide';

/** Targets measured on the original at 390 / 820 / 1440 px (components.md §5). Tolerance ±2 px (Gate 1). */
const TYPE_TARGETS: Record<string, Record<string, number>> = {
  'type-display': { mobile: 59.25, tablet: 91.5, desktop: 120 },
  'type-h1': { mobile: 45.12, tablet: 65.76, desktop: 84 },
  'type-h2': { mobile: 31.78, tablet: 41.45, desktop: 50 },
  'type-h3': { mobile: 28, tablet: 28, desktop: 28 },
  'type-body': { mobile: 18, tablet: 18, desktop: 18 },
};

const scrollThrough = async (page: Page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(2500); // longest reveal is 1.5 s + stagger
};

test.describe('style guide', () => {
  test('loads, is noindex and has no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const res = await page.goto(URL);
    expect(res?.status()).toBe(200);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });

  test('type calibration within ±2 px', async ({ page }, info) => {
    await page.goto(URL);
    for (const [id, targets] of Object.entries(TYPE_TARGETS)) {
      const size = await page.getByTestId(id).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(Math.abs(size - targets[info.project.name]), `${id}: ${size}px`).toBeLessThanOrEqual(2);
    }
  });

  test('fonts load: Syne, Inter, Caveat', async ({ page }) => {
    await page.goto(URL);
    await page.evaluate(() => document.fonts.ready);
    const ok = await page.evaluate(() => [
      document.fonts.check('600 50px Syne'),
      document.fonts.check('300 18px Inter'),
      document.fonts.check('400 24px Caveat'),
    ]);
    expect(ok).toEqual([true, true, true]);
    const family = await page.getByTestId('type-h2').evaluate((el) => getComputedStyle(el).fontFamily);
    expect(family).toMatch(/^"?Syne/);
  });

  test('no horizontal overflow', async ({ page }) => {
    await page.goto(URL);
    await scrollThrough(page);
    const { sw, iw } = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    expect(sw).toBeLessThanOrEqual(iw);
  });

  test('container widths follow the breakpoint table', async ({ page }, info) => {
    await page.goto(URL);
    const { width, viewport } = await page.locator('.container-site').first().evaluate((el) => ({
      width: el.getBoundingClientRect().width,
      viewport: document.documentElement.clientWidth,
    }));
    // max 1320 at ≥1400; at 820 the md max (850) exceeds the viewport, so it fills it, as on the original.
    const max = { desktop: 1320, tablet: 850, mobile: Infinity }[info.project.name]!;
    expect(Math.round(width)).toBe(Math.round(Math.min(max, viewport)));
  });

  test('arrow circles: 50 px at ≥576, 30 px below', async ({ page }, info) => {
    await page.goto(URL);
    const size = await page.locator('.btn--primary .btn__circle').first().evaluate((el) => el.getBoundingClientRect().width);
    expect(size).toBe(info.project.name === 'mobile' ? 30 : 50);
  });

  test('every revealed element ends fully visible after scrolling', async ({ page }) => {
    await page.goto(URL);
    await scrollThrough(page);
    const hidden = await page.$$eval('[data-reveal], .split-char, .split-unit', (els) =>
      els.filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length,
    );
    expect(hidden).toBe(0);
  });

  test('title reveal keeps the accessible name', async ({ page }) => {
    await page.goto(URL);
    const title = page.getByTestId('reveal-title');
    await expect(title).toHaveAttribute('aria-label', 'Letter reveal demo');
    await expect(page.getByRole('heading', { name: 'Letter reveal demo' })).toBeVisible();
  });

  test('divider width comes from the --divider-width token', async ({ page }) => {
    await page.goto(URL);
    const row = page.getByTestId('dividers').locator('li').first();
    expect(await row.evaluate((el) => getComputedStyle(el).borderBottomWidth)).toBe('2px');
    await page.evaluate(() => document.documentElement.style.setProperty('--divider-width', '0px'));
    expect(await row.evaluate((el) => getComputedStyle(el).borderBottomWidth)).toBe('0px');
  });

  test('Lenis is off (flag false)', async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });

  test('no serious or critical accessibility violations', async ({ page, context }) => {
    // Record a consent choice so the fixed cookie bar doesn't overlap content during the scan.
    await context.addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
    await page.goto(URL);
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    const results = await new AxeBuilder({ page }).analyze();
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });

  test('screenshot for human review', async ({ page }, info) => {
    await page.goto(URL);
    await scrollThrough(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `tests/visual/__out__/styleguide-${info.project.name}.png`, fullPage: true });
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('content is visible immediately, titles are not split', async ({ page }) => {
    await page.goto(URL);
    await page.waitForLoadState('load');
    const hidden = await page.$$eval('[data-reveal]', (els) =>
      els.filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length,
    );
    expect(hidden).toBe(0);
    expect(await page.locator('.split-char').count()).toBe(0);
    await expect(page.locator('main canvas[data-particles-canvas]')).toHaveAttribute('data-particles', 'ready');
  });
});

test.describe('JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('content is visible without JS (no opacity-0 trap)', async ({ page }) => {
    await page.goto(URL);
    const hidden = await page.$$eval('[data-reveal]', (els) =>
      els.filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.99).length,
    );
    expect(hidden).toBe(0);
  });
});
