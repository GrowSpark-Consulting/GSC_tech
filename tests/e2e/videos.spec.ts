import { test, expect, type Page } from '@playwright/test';

/**
 * Background video loops (docs/video-integration.md). The media files are gitignored, so on a
 * fresh clone they are absent: tests that need them skip, and the "missing media" test always runs.
 */
const VIDEO_RE = /\/media\/video\/.+\.(mp4|webm)(\?|$)/;

async function mediaInstalled(page: Page): Promise<boolean> {
  const res = await page.request.get('/media/video/waves-loop-poster.jpg');
  return res.ok();
}

async function canPlayMp4(page: Page): Promise<boolean> {
  return page.evaluate(() => document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') !== '');
}

function trackVideoRequests(page: Page): string[] {
  const urls: string[] = [];
  page.on('request', (r) => VIDEO_RE.test(r.url()) && urls.push(r.url().split('/').pop()!));
  return urls;
}

const state = (page: Page, sel: string) => page.locator(sel).evaluate((v) => (v as HTMLVideoElement).dataset.state ?? '');

test('markup: four decorative videos, no src/autoplay/poster until JS decides', async ({ page }) => {
  const html = await (await page.request.get('/')).text();
  const tags = html.match(/<video[^>]*>/g) ?? [];
  expect(tags).toHaveLength(4);
  for (const t of tags) {
    expect(t).toContain('aria-hidden="true"');
    expect(t).toContain('muted');
    expect(t).toContain('playsinline');
    expect(t).toContain('preload="none"');
    expect(t).not.toMatch(/\sautoplay|\ssrc=|\sposter=/);
  }
  expect(html).not.toMatch(/<source[^>]*\ssrc=/);
});

test('missing media: layers degrade quietly and the CSS waves light stays', async ({ page }) => {
  await page.route(/\/media\/video\//, (r) => r.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  await page.waitForTimeout(500);
  await expect(page.locator('#bg-waves-fallback')).toBeVisible();
  await expect(page.locator('#bg-waves-fallback')).not.toHaveAttribute('data-covered', '');
});

test.describe('below 768 px', () => {
  test('no video file is requested; only the waves poster shows, section and footer loops are hidden', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'mobile project only');
    const requested: string[] = [];
    page.on('request', (r) => /\/media\/video\//.test(r.url()) && requested.push(r.url().split('/').pop()!));
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    expect(requested.filter((u) => VIDEO_RE.test('/media/video/' + u))).toEqual([]);
    const shown = await page.locator('video[data-bg-video]').evaluateAll((vs) =>
      vs.filter((v) => getComputedStyle(v).display !== 'none').map((v) => v.className));
    expect(shown).toEqual(['bg-video bg-video--waves bg-video--small-poster']);
    if (await mediaInstalled(page)) {
      expect(requested).toEqual(['waves-loop-poster.jpg']);
      await expect(page.locator('.bg-video--waves')).toHaveJSProperty('poster', 'http://localhost:4329/media/video/waves-loop-poster.jpg');
      await expect(page.locator('#bg-waves-fallback')).toBeHidden();
    } else {
      await expect(page.locator('#bg-waves-fallback')).toBeVisible();
    }
  });
});

test.describe('768 px and up', () => {
  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'video is desktop/tablet only');
    test.skip(!(await mediaInstalled(page)), 'local media not installed (gitignored)');
  });

  test('geometry matches the original: waves 100vw×100vh, sections 100vw 16:9, footer 70vw bottom-right', async ({ page }) => {
    await page.goto('/');
    const vw = await page.evaluate(() => document.documentElement.clientWidth);
    const vh = page.viewportSize()!.height;
    const box = (sel: string) => page.locator(sel).evaluate((v) => {
      const r = v.getBoundingClientRect();
      return { w: r.width, h: r.height, right: r.right, op: getComputedStyle(v).opacity, z: getComputedStyle(v).zIndex };
    });
    const waves = await box('.bg-video--waves');
    expect(waves).toMatchObject({ w: vw, h: vh, op: '0.65', z: '-3' });
    const services = await box('[data-section="services"] .bg-video');
    expect(Math.abs(services.w - page.viewportSize()!.width)).toBeLessThan(1);
    expect(Math.abs(services.h - services.w * 9 / 16)).toBeLessThan(1);
    expect(services.op).toBe('0.5');
    expect((await box('[data-section="industries"] .bg-video')).op).toBe('0.25');
    const footer = await box('.bg-video--footer');
    expect(Math.abs(footer.w - page.viewportSize()!.width * 0.7)).toBeLessThan(1);
    expect(footer.op).toBe('0.5');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  });

  test('only the waves loop loads up front; others load near the viewport and pause off screen', async ({ page }) => {
    const requested = trackVideoRequests(page);
    await page.goto('/');
    await expect.poll(() => state(page, '.bg-video--waves')).toMatch(/loading|playing/);
    await expect(page.locator('#bg-waves-fallback')).toHaveAttribute('data-covered', '');
    await page.waitForTimeout(500);
    expect(new Set(requested)).toEqual(new Set(['waves-loop.mp4']));

    await page.locator('[data-section="services"]').scrollIntoViewIfNeeded();
    await expect.poll(() => requested.includes('fish-2.mp4')).toBe(true);
    if (await canPlayMp4(page)) {
      await expect.poll(() => state(page, '[data-section="services"] .bg-video')).toBe('playing');
      const t = await page.locator('[data-section="services"] .bg-video').evaluate((v) => (v as HTMLVideoElement).currentTime);
      expect(t).toBeGreaterThanOrEqual(22); // data-start: opens on footage, not the black fade-in
      await expect.poll(() => state(page, '.bg-video--waves')).toBe('paused');
    }
    expect(requested).not.toContain('jelly-2.mp4');
    expect(requested).not.toContain('bottom.mp4');
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('posters only: no video file is fetched and nothing plays', async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'video is desktop/tablet only');
    test.skip(!(await mediaInstalled(page)), 'local media not installed (gitignored)');
    const requested = trackVideoRequests(page);
    await page.goto('/');
    await expect.poll(() => state(page, '.bg-video--waves')).toBe('poster');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(800);
    expect(requested).toEqual([]);
    const posters = await page.locator('video[data-bg-video]').evaluateAll((vs) => vs.map((v) => (v as HTMLVideoElement).poster !== '' && (v as HTMLVideoElement).paused));
    expect(posters).toEqual([true, true, true, true]);
  });
});

test.describe('external HTTPS media URLs (mocked host)', () => {
  const REMOTE = 'https://media.example.test';
  const PNG_1X1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  );

  test('attaches remote HTTPS URLs on desktop, skips video fetch on mobile, and falls back on 404', async ({ page }, info) => {
    const requested: string[] = [];
    await page.route(`${REMOTE}/**`, (route) => {
      const url = route.request().url();
      requested.push(url);
      if (url.endsWith('.jpg')) {
        return route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1X1 });
      }
      return route.fulfill({ status: 404, body: '' });
    });

    // Rewrite the HTML attributes before script execution to simulate PUBLIC_MEDIA_BASE_URL=https://media.example.test
    await page.route('/', async (route) => {
      const res = await route.fetch();
      const html = (await res.text())
        .replaceAll('data-poster="/media/video/', `data-poster="${REMOTE}/media/video/`)
        .replaceAll('data-src="/media/video/', `data-src="${REMOTE}/media/video/`);
      await route.fulfill({ response: res, body: html });
    });

    await page.goto('/');
    await page.waitForTimeout(500);

    if (info.project.name === 'mobile') {
      // Mobile fetches only the waves poster, never any .mp4
      expect(requested.some((u) => u.endsWith('.mp4'))).toBe(false);
      expect(requested).toContain(`${REMOTE}/media/video/waves-loop-poster.jpg`);
      await expect(page.locator('.bg-video--waves')).toHaveJSProperty('poster', `${REMOTE}/media/video/waves-loop-poster.jpg`);
    } else {
      // Desktop/tablet fetches poster and attempts remote .mp4, then sets failed state on 404
      expect(requested).toContain(`${REMOTE}/media/video/waves-loop-poster.jpg`);
      await expect.poll(() => requested.includes(`${REMOTE}/media/video/waves-loop.mp4`)).toBe(true);
      await expect.poll(() => state(page, '.bg-video--waves')).toBe('failed');
    }
  });
});
