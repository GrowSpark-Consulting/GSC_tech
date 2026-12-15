import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Phase 2: shared layout shell, tested on the placeholder home page at 1440 / 820 / 390. */
const URL = '/';
const isDesktop = (name: string) => name === 'desktop';
const OUT = 'tests/visual/__out__';

const noOverflow = async (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.describe('header', () => {
  test('desktop nav vs burger by breakpoint', async ({ page }, info) => {
    await page.goto(URL);
    const desktopNav = page.getByRole('navigation', { name: 'Main', exact: true });
    const burger = page.getByRole('button', { name: 'Open navigation' });
    if (isDesktop(info.project.name)) {
      await expect(desktopNav).toBeVisible();
      await expect(burger).toBeHidden();
    } else {
      await expect(desktopNav).toBeHidden();
      await expect(burger).toBeVisible();
      const box = (await burger.boundingBox())!;
      expect(Math.round(box.width)).toBe(46); // 30 px burger + 8 px hit padding each side
    }
  });

  test('header is an overlay ~168 px tall and not sticky', async ({ page }) => {
    await page.goto(URL);
    const header = page.locator('[data-header]');
    const h = (await header.boundingBox())!.height;
    expect(Math.abs(h - 168)).toBeLessThanOrEqual(2);
    expect(await header.evaluate((el) => getComputedStyle(el).position)).toBe('absolute');
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect((await header.boundingBox())!.y).toBeLessThan(0);
  });

  test('active link is marked aria-current', async ({ page }, info) => {
    test.skip(!isDesktop(info.project.name));
    await page.goto(URL);
    await expect(page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'home' })).toHaveAttribute('aria-current', 'page');
  });

  test('navigation order is home, services, projects, about, contact; no reviews, blog, calculator or tools', async ({ page }, info) => {
    await page.goto(URL);
    const expected = ['home', 'services', 'projects', 'about us', 'contact'];
    if (isDesktop(info.project.name)) {
      const nav = page.getByRole('navigation', { name: 'Main', exact: true });
      const labels = await nav.locator('> ul > li > a, > ul > li > button').allInnerTexts();
      expect(labels.map((t) => t.trim().toLowerCase())).toEqual(expected);
      await expect(nav.getByRole('link', { name: /reviews|blog/i })).toHaveCount(0);
      await expect(nav.locator('a[href^="/reviews"], a[href="/blog"]')).toHaveCount(0);
      await expect(nav.getByRole('link', { name: /calculator|tools/i })).toHaveCount(0);
    } else {
      await page.locator('[data-menu-toggle]').click();
      const menu = page.locator('[data-mobile-menu]');
      const labels = await menu.locator('.mobile-menu__list > li > a, .mobile-menu__list > li > button').allInnerTexts();
      expect(labels.map((t) => t.trim().toLowerCase())).toEqual(expected);
      await expect(menu.getByRole('link', { name: /reviews|blog/i })).toHaveCount(0);
      await expect(menu.locator('a[href^="/reviews"], a[href="/blog"]')).toHaveCount(0);
      await expect(menu.getByRole('link', { name: /calculator|tools/i })).toHaveCount(0);
    }
  });

  test('services is a direct link to /services (no dropdown) on desktop and mobile', async ({ page }, info) => {
    await page.goto(URL);
    await expect(page.locator('[data-dropdown], [data-dropdown-toggle], [data-submenu-toggle]')).toHaveCount(0);
    const scope = isDesktop(info.project.name)
      ? page.getByRole('navigation', { name: 'Main', exact: true })
      : page.locator('[data-mobile-menu]');
    if (!isDesktop(info.project.name)) await page.locator('[data-menu-toggle]').click();
    const link = scope.getByRole('link', { name: 'services', exact: true });
    await expect(link).toHaveAttribute('href', '/services');
    await expect(scope.getByRole('button', { name: 'services' })).toHaveCount(0);
    await link.click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page.locator('h1')).toHaveText('Services built around your business');
  });

  test('header and footer destinations resolve (only planned pages may be missing)', async ({ page }, info) => {
    test.skip(!isDesktop(info.project.name), 'same links at every width; checked once');
    /** Linked from the shell but built later, in the agreed page order. */
    const PLANNED: string[] = []; // every page in the navigation is built
    await page.goto(URL);
    const hrefs = await page.locator('header a[href^="/"], footer a[href^="/"]').evaluateAll((els) =>
      els.map((e) => e.getAttribute('href')!),
    );
    expect(hrefs.some((h) => /calculator|tools/.test(h))).toBe(false);
    const missing: string[] = [];
    for (const href of new Set(hrefs)) {
      const [path, hash] = href.split('#');
      const res = await page.request.get(path);
      if (res.status() !== 200) { missing.push(path); continue; }
      if (hash) expect(await res.text(), `${href}: anchor target`).toContain(`id="${hash}"`);
    }
    // A planned page may already exist; anything else that is missing is a broken link
    expect([...new Set(missing)].filter((m) => !PLANNED.includes(m))).toEqual([]);
  });

  test('skip link is the first tab stop and targets main', async ({ page }) => {
    await page.goto(URL);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#wrap')).toBeFocused();
  });
});

test.describe('mobile menu', () => {
  test('opens, traps focus, sits above everything, closes with Esc', async ({ page }, info) => {
    test.skip(isDesktop(info.project.name));
    await page.goto(URL);
    const toggle = page.locator('[data-menu-toggle]');
    const menu = page.locator('[data-mobile-menu]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAttribute('aria-label', 'Close navigation');
    await expect(menu).toBeVisible();
    await page.waitForTimeout(250);
    expect(await menu.evaluate((el) => getComputedStyle(el).opacity)).toBe('1');

    // First link focused; scroll locked; page content inert
    await expect(menu.getByRole('link', { name: 'home' })).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
    expect(await page.locator('main').evaluate((el) => (el as HTMLElement).inert)).toBe(true);

    // Nothing paints above the open menu (fixes the original overlap defect)
    const vp = page.viewportSize()!;
    const outside = await page.evaluate(({ w, h }) => {
      const menuEl = document.querySelector('[data-mobile-menu]')!;
      const toggleEl = document.querySelector('[data-menu-toggle]')!;
      const bad: string[] = [];
      for (let x = 10; x < w; x += w / 6) {
        for (let y = 10; y < h; y += h / 10) {
          const el = document.elementFromPoint(x, y);
          if (el && !menuEl.contains(el) && !toggleEl.contains(el)) bad.push(`${Math.round(x)},${Math.round(y)} ${el.tagName}.${el.className}`);
        }
      }
      return bad;
    }, { w: vp.width, h: vp.height });
    expect(outside).toEqual([]);

    await page.screenshot({ path: `${OUT}/shell-menu-open-${info.project.name}.png` });

    // Focus trap: shift+tab from the first link goes to the toggle, then wraps to the last item
    await page.keyboard.press('Shift+Tab');
    await expect(toggle).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(menu.getByRole('link', { name: 'contact' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(toggle).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await expect(menu).toBeHidden();
    expect(await page.locator('main').evaluate((el) => (el as HTMLElement).inert)).toBe(false);
  });

  test('closes when resized to desktop', async ({ page }, info) => {
    test.skip(isDesktop(info.project.name));
    await page.goto(URL);
    await page.locator('[data-menu-toggle]').click();
    await page.setViewportSize({ width: 1200, height: 900 });
    await expect(page.locator('[data-mobile-menu]')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.classList.contains('menu-open'))).toBe(false);
  });
});

test.describe('social rail', () => {
  test('visible only at ≥ 992 px with the 2 official profiles', async ({ page }, info) => {
    await page.goto(URL);
    const rail = page.getByRole('complementary', { name: 'Social media' });
    if (isDesktop(info.project.name)) {
      await expect(rail).toBeVisible();
      await expect(rail.getByRole('link')).toHaveCount(2);
      expect(await rail.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual([
        'https://www.linkedin.com/company/growsparkconsulting', 'https://www.instagram.com/growsparkconsulting/',
      ]);
    } else {
      await expect(rail).toBeHidden();
    }
  });
});

test.describe('footer', () => {
  test('CTA, four columns and links', async ({ page }, info) => {
    await page.goto(URL);
    const footer = page.locator('footer#bottom');
    for (const t of ['Navigation', 'Services', 'Contact', 'Follow us']) {
      await expect(footer.getByRole('heading', { name: t, level: 3 })).toBeVisible();
    }
    await expect(footer.getByRole('heading', { name: 'Ready to Transform Your Business?' })).toBeVisible();
    await expect(footer.getByRole('link', { name: /Request Business Assessment/ })).toHaveAttribute('href', '/contactus');
    await expect(footer.getByRole('link', { name: 'Business Transformation Strategy' })).toHaveAttribute('href', '/services#business-transformation-strategy');
    await expect(footer.getByRole('link', { name: 'info@growsparkconsulting.com' })).toHaveAttribute('href', 'mailto:info@growsparkconsulting.com');
    await expect(footer.getByRole('link', { name: '+91 63814 61106' })).toHaveAttribute('href', 'tel:+916381461106');
    await expect(footer).toContainText('Urapakkam, Chennai — 603211, India');
    await expect(footer.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute('href', 'https://www.linkedin.com/company/growsparkconsulting');
    await expect(footer.getByRole('navigation', { name: 'Footer Navigation' }).getByRole('link', { name: 'Services' })).toHaveAttribute('href', '/services');

    // 4 columns side by side at ≥ 992, stacked below
    const tops = await footer.locator('h3').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    const distinct = new Set(tops).size;
    expect(distinct).toBe(isDesktop(info.project.name) ? 1 : 4);

    const radius = await footer.locator('.footer-panel').evaluate((el) => getComputedStyle(el).borderTopLeftRadius);
    expect(radius).toBe('80px');
  });
});

test.describe('cookie bar', () => {
  test('shows, stores "Only essentials", stays hidden after reload', async ({ page, context }) => {
    await page.goto(URL);
    const bar = page.getByRole('region', { name: 'Cookie consent' });
    await expect(bar).toBeVisible();
    await bar.getByRole('button', { name: 'Only essentials' }).click();
    await expect(bar).toBeHidden();
    const cookie = (await context.cookies()).find((c) => c.name === 'site_consent');
    expect(cookie?.value).toMatch(/^essential\.1\.\d+$/);
    expect(cookie?.sameSite).toBe('Lax');
    expect(cookie!.expires - Date.now() / 1000).toBeGreaterThan(179 * 86400);
    await page.reload();
    await expect(bar).toBeHidden();
    await expect(page.locator('html')).toHaveAttribute('data-consent', 'essential');
  });

  test('"I agree" stores full consent and fires consent:change', async ({ page, context }) => {
    await page.goto(URL);
    await page.evaluate(() => {
      window.addEventListener('consent:change', (e) => ((window as unknown as { __c: unknown }).__c = (e as CustomEvent).detail));
    });
    await page.getByRole('button', { name: 'I agree' }).click();
    const detail = await page.evaluate(() => (window as unknown as { __c: { choice: string } }).__c);
    expect(detail.choice).toBe('all');
    expect((await context.cookies()).find((c) => c.name === 'site_consent')?.value).toMatch(/^all\./);
  });

  test('keyboard reachable', async ({ page }) => {
    await page.goto(URL);
    const btn = page.getByRole('button', { name: 'I agree' });
    for (let i = 0; i < 150 && !(await btn.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
    await expect(btn).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: 'Cookie consent' })).toBeHidden();
  });
});

test.describe('background layers', () => {
  test('grain, particles and waves are present, fixed/absolute and behind content', async ({ page }) => {
    await page.goto(URL);
    const info = await page.evaluate(() =>
      ['.fx-grain', '.bg-particles', '.bg-waves'].map((s) => {
        const el = document.querySelector(s)!;
        const cs = getComputedStyle(el);
        return { s, pos: cs.position, z: Number(cs.zIndex), events: cs.pointerEvents, hidden: el.getAttribute('aria-hidden') };
      }),
    );
    for (const l of info) {
      expect(l.z, l.s).toBeLessThan(0);
      expect(l.events, l.s).toBe('none');
      expect(l.hidden, l.s).toBe('true');
    }
    await expect(page.locator('.bg-particles')).toHaveAttribute('data-particles', 'ready');
  });
});

test.describe('page-level checks', () => {
  test('no overflow, no console errors, no serious a11y violations; screenshots', async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.goto(URL);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2500); // let the hero title's letter reveal finish before checking contrast
    expect(await noOverflow(page)).toBe(true);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    expect(errors).toEqual([]);
    await page.screenshot({ path: `${OUT}/shell-${info.project.name}.png`, fullPage: true });
  });

  test('mobile menu has no serious a11y violations when open', async ({ page }, info) => {
    test.skip(isDesktop(info.project.name));
    await page.goto(URL);
    await page.locator('[data-menu-toggle]').click();
    await page.waitForTimeout(250);
    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('menu appears without animation and loops are paused', async ({ page }, info) => {
    await page.goto(URL);
    if (!isDesktop(info.project.name)) {
      await page.locator('[data-menu-toggle]').click();
      await page.waitForTimeout(50);
      expect(Number(await page.locator('[data-mobile-menu]').evaluate((el) => getComputedStyle(el).opacity))).toBeGreaterThan(0.99);
    } else {
      const state = await page.locator('.nav-link[aria-current="page"]').evaluate((el) => getComputedStyle(el, '::before').animationPlayState);
      expect(state).toBe('paused');
    }
  });
});
