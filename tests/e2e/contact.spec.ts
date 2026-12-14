import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Contact (/contactus). Delivery is not connected, so a valid submit must say nothing was sent. */
const OUT = 'tests/visual/__out__';
const URL = '/contactus';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const form = (page: Page) => page.locator('form[data-contact-form]');
const status = (page: Page) => page.locator('[data-form-status]');

async function fillValid(page: Page) {
  await page.getByLabel('Full name').fill('Sam Example');
  await page.getByLabel('Work email').fill('sam@example.com');
  await page.getByLabel('Service of interest').selectOption({ label: 'Web Development' });
  await page.getByLabel('Project description').fill('We would like to rebuild our booking website.');
  await page.getByLabel(/I agree that the details/).check();
}

test('sections render in order with the highlighted hero heading', async ({ page }) => {
  await page.goto(URL);
  expect(await page.$$eval('main > section', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'contact-hero', 'contact-form', 'contact-closing',
  ]);
  await expect(page).toHaveTitle(/^Contact us \|/);
  await expect(page.locator('h1')).toHaveText("Let's talk about your next project");
  await expect(page.locator('h1 .highlight')).toHaveText('talk');
  await expect(page.locator('h1 .highlight svg')).toBeVisible();
});

test('every field has a visible label; required and optional are marked', async ({ page }) => {
  await page.goto(URL);
  for (const [label, required] of [
    ['Full name', true], ['Work email', true], ['Phone number', false], ['Company name', false],
    ['Service of interest', true], ['Approximate budget', false], ['Project description', true],
  ] as const) {
    const field = page.getByLabel(label, { exact: false }).first();
    await expect(field).toBeVisible();
    if (required) await expect(field).toHaveAttribute('required', '');
    else await expect(field).not.toHaveAttribute('required');
  }
  await expect(page.getByLabel(/I agree that the details/)).toHaveAttribute('required', '');
  await expect(form(page).locator('.contact-field__opt')).toHaveCount(3);
  await expect(page.getByLabel('Work email')).toHaveAttribute('type', 'email');
  await expect(page.getByLabel('Work email')).toHaveAttribute('autocomplete', 'email');
  await expect(page.getByLabel('Phone number')).toHaveAttribute('type', 'tel');
});

test('service options are the ten official offerings plus "Not sure yet"', async ({ page }) => {
  await page.goto(URL);
  const labels = await page.locator('select[name="service"] option:not([disabled])').allTextContents();
  expect(labels).toEqual([
    'Business Transformation Strategy', 'AI Agents & Automation', 'CRM & ERP Implementation', 'Cloud & Enterprise Systems',
    'Custom Software Development', 'Web Development', 'SaaS Product Development', 'Mobile App Development',
    'Legacy Modernization', 'Marketing Strategy & Customer Acquisition', 'Not sure yet',
  ]);
});

test('empty submit: required errors shown, linked and announced; focus moves to the first', async ({ page }) => {
  await page.goto(URL);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(status(page)).toHaveText('Please check the highlighted fields.');
  await expect(status(page)).toHaveAttribute('data-tone', 'error');
  await expect(page.getByLabel('Full name')).toBeFocused();
  for (const name of ['name', 'email', 'service', 'message', 'consent']) {
    const ctrl = form(page).locator(`[name="${name}"]`);
    await expect(ctrl).toHaveAttribute('aria-invalid', 'true');
    const err = page.locator(`#contact-${name}-error`);
    await expect(err).toBeVisible();
    expect(await ctrl.getAttribute('aria-describedby')).toContain(`contact-${name}-error`);
  }
  for (const name of ['phone', 'company', 'budget']) {
    await expect(form(page).locator(`[name="${name}"]`)).not.toHaveAttribute('aria-invalid');
  }
  await expect(page.getByLabel('Full name')).toHaveAccessibleDescription('Please enter your full name.');
});

test('email format, phone format, message length and consent are validated', async ({ page }) => {
  await page.goto(URL);
  await fillValid(page);
  await page.getByLabel('Work email').fill('sam@example');
  await page.getByLabel('Phone number').fill('call me');
  await page.getByLabel('Project description').fill('Too short');
  await page.getByLabel(/I agree that the details/).uncheck();
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('#contact-email-error')).toHaveText(/valid email address/);
  await expect(page.locator('#contact-phone-error')).toHaveText(/valid phone number/);
  await expect(page.locator('#contact-message-error')).toHaveText(/at least 20 characters/);
  await expect(page.locator('#contact-consent-error')).toHaveText(/confirm/);
  await expect(page.getByLabel('Work email')).toBeFocused();

  // Errors clear live as each field is fixed
  await page.getByLabel('Work email').fill('sam@example.com');
  await expect(page.locator('#contact-email-error')).toBeHidden();
  await page.getByLabel(/I agree that the details/).check();
  await expect(page.locator('#contact-consent-error')).toBeHidden();
});

test('leaving a field after typing validates it; untouched fields stay quiet', async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel('Work email').fill('not-an-email');
  await page.getByLabel('Phone number').focus();
  await expect(page.locator('#contact-email-error')).toBeVisible();
  await expect(page.locator('#contact-name-error')).toBeHidden();
});

test('valid submit with no backend: says plainly it was NOT sent, keeps the input, no success', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', (r) => r.method() === 'POST' && posts.push(r.url()));
  await page.goto(URL);
  await expect(form(page)).toHaveAttribute('data-integration', 'pending');
  await expect(page.locator('[data-integration-pending]')).toContainText('not connected');
  await fillValid(page);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(status(page)).toHaveAttribute('data-tone', 'notice');
  await expect(status(page)).toContainText('has not been sent');
  await expect(status(page)).not.toContainText(/thank you|has been sent\b/i);
  await expect(status(page)).toBeFocused();
  await expect(page.getByLabel('Full name')).toHaveValue('Sam Example');
  await expect(form(page).locator('[aria-invalid="true"]')).toHaveCount(0);
  expect(posts).toEqual([]);
  expect(page.url()).toMatch(/\/contactus$/);
});

test('the form is fully keyboard operable', async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel('Full name').focus();
  await page.keyboard.type('Sam Example');
  await page.keyboard.press('Tab');
  await page.keyboard.type('sam@example.com');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Phone number')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Company name')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Service of interest')).toBeFocused();
  await page.getByLabel('Service of interest').selectOption('not-sure'); // native select: keyboard-operable by the OS
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Approximate budget')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.type('We would like to rebuild our booking website.');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel(/I agree that the details/)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.getByLabel(/I agree that the details/)).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Send message' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status(page)).toContainText('has not been sent');
});

test('contact details: the verified official values and links, no placeholders left', async ({ page }) => {
  await page.goto(URL);
  const items = page.locator('[data-contact-detail]');
  await expect(items).toHaveCount(5);
  await expect(items.locator('dt')).toHaveText(['Email', 'Phone', 'Location', 'LinkedIn', 'Instagram']);
  await expect(items.locator('dd')).toHaveText([
    'info@growsparkconsulting.com', '+91 63814 61106', 'Urapakkam, Chennai — 603211, India',
    /Connect with Grow Spark/, /@growsparkconsulting/,
  ]);
  await expect(page.locator('[data-contact-detail][data-placeholder]')).toHaveCount(0);
  await expect(page.locator('main a[href="mailto:info@growsparkconsulting.com"]')).toHaveCount(1);
  await expect(page.locator('main a[href="tel:+916381461106"]')).toHaveCount(1);
  for (const href of ['https://www.linkedin.com/company/growsparkconsulting', 'https://www.instagram.com/growsparkconsulting/']) {
    await expect(page.locator(`main a[href="${href}"]`)).toHaveAttribute('target', '_blank');
  }
  expect(await page.locator('main').innerText()).not.toMatch(/To be confirmed|opening hours|\b(mon|tues|wednes|thurs|fri)day\b/i);
});

test('layout: details beside the form from 992 px, below it on tablet and mobile', async ({ page }, info) => {
  await page.goto(URL);
  // The reveal starts the panel rotated by 1°; measure once it has settled
  await expect(page.locator('.contact-layout__form')).toHaveCSS('transform', /none|matrix\(1, 0, 0, 1, 0, 0\)/, { timeout: 15_000 });
  const f = (await page.locator('.contact-layout__form').boundingBox())!;
  const d = (await page.locator('[data-section="contact-details"]').boundingBox())!;
  if (info.project.name === 'desktop') expect(d.x).toBeGreaterThan(f.x + f.width);
  else expect(d.y).toBeGreaterThan(f.y + f.height);
  // Name and email share a row from 576 px
  const n = (await page.getByLabel('Full name').boundingBox())!;
  const e = (await page.getByLabel('Work email').boundingBox())!;
  if (info.project.name === 'mobile') expect(e.y).toBeGreaterThan(n.y);
  else expect(Math.round(e.y)).toBe(Math.round(n.y));
});

test('closing prompt points elsewhere; navigation marks contact as current', async ({ page }) => {
  await page.goto(URL);
  const closing = page.locator('[data-section="contact-closing"]');
  expect(await closing.locator('a').evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual(['/projects', '/services']);
  for (const sel of ['.nav-link', '.mobile-menu__link']) {
    const link = page.locator(sel, { hasText: /^contact$/ });
    await expect(link).toHaveAttribute('href', '/contactus');
    await expect(link).toHaveAttribute('aria-current', 'page');
  }
  await expect(page.locator('header [aria-current="page"]')).toHaveCount(2);
});

test('no content is left flagged as placeholder', async ({ page }) => {
  await page.goto(URL);
  await expect(page.locator('main [data-placeholder]')).toHaveCount(0);
});

test('no overflow, console errors or serious a11y issues (also with errors shown); screenshots', async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await consent(page);
  await page.goto(URL);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => page.locator('[data-reveal]').evaluateAll((els) =>
      els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), { timeout: 45_000 })
    .toBe(0);
  const serious = async () => (await new AxeBuilder({ page }).analyze()).violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.length}`);
  expect(await serious()).toEqual([]);
  await page.screenshot({ path: `${OUT}/contact-${info.project.name}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Send message' }).click();
  expect(await serious()).toEqual([]);
  await page.locator('#contact-form').screenshot({ path: `${OUT}/contact-errors-${info.project.name}.png` });
  await fillValid(page);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(status(page)).toContainText('has not been sent');
  await page.locator('#contact-form').screenshot({ path: `${OUT}/contact-not-sent-${info.project.name}.png` });
  expect(errors).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('everything is visible immediately', async ({ page }) => {
    await page.goto(URL);
    const hidden = await page.locator('[data-reveal]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length);
    expect(hidden).toBe(0);
  });
});
