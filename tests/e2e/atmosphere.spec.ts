import { test, expect } from '@playwright/test';

/** Top-of-page atmosphere (waves layer). LABEL=before|after names the review screenshots. */
const LABEL = process.env.LABEL ?? 'after';

test('screenshot: top viewport', async ({ page, context }, info) => {
  await context.addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
  await page.goto('/');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `tests/visual/__out__/atmosphere-${info.project.name}-${LABEL}.png` });
});

test('waves layer: decorative, behind content, drifting layers present', async ({ page }) => {
  await page.goto('/');
  const waves = page.locator('.bg-waves');
  await expect(waves).toHaveAttribute('aria-hidden', 'true');
  expect(Number(await waves.evaluate((e) => getComputedStyle(e).zIndex))).toBeLessThan(0);
  const anims = await page.locator('.bg-waves__drift').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
  expect(anims).toEqual(['waves-drift', 'waves-drift-reverse']);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('drift is paused', async ({ page }) => {
    await page.goto('/');
    const states = await page.locator('.bg-waves__drift').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationPlayState));
    expect(states).toEqual(['paused', 'paused']);
  });
});
