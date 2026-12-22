import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { handleContact } from '../../src/server/contactHandler';

/** Contact (/contactus): 5-field quote form (name, phone, email required; city, business name optional). */
const OUT = 'tests/visual/__out__';
const URL = '/contactus';
const consent = (page: Page) =>
  page.context().addCookies([{ name: 'site_consent', value: `essential.1.${Date.now()}`, url: 'http://localhost:4329' }]);
const form = (page: Page) => page.locator('form[data-contact-form]');
const status = (page: Page) => page.locator('[data-form-status]');

async function fillValid(page: Page) {
  await page.getByLabel('Your name').fill('Sam Example');
  await page.getByLabel('Phone number').fill('+91 98765 43210');
  await page.getByLabel('Email').fill('sam@example.com');
}

test('sections render in order with the highlighted hero heading', async ({ page }) => {
  await page.goto(URL);
  expect(await page.$$eval('main > section', (els) => els.map((e) => e.getAttribute('data-section')))).toEqual([
    'contact-hero', 'contact-form', 'contact-closing',
  ]);
  await expect(page).toHaveTitle(/Contact Grow Spark Tech/);
  await expect(page.locator('h1')).toHaveText('Contact Grow Spark Tech');
  await expect(page.locator('h1 .highlight')).toHaveText('Grow Spark Tech');
  await expect(page.locator('h1 .highlight svg')).toBeVisible();
});

test('only the 5 requested fields exist; required and optional are marked', async ({ page }) => {
  await page.goto(URL);
  await expect(form(page).locator('[data-field]')).toHaveCount(5);
  for (const [label, required] of [
    ['Your name', true],
    ['Phone number', true],
    ['Email', true],
    ['City', false],
    ['Business name', false],
  ] as const) {
    const field = page.getByLabel(label, { exact: false }).first();
    await expect(field).toBeVisible();
    if (required) await expect(field).toHaveAttribute('required', '');
    else await expect(field).not.toHaveAttribute('required');
  }
  await expect(form(page).locator('.contact-field__opt')).toHaveCount(2);
  await expect(page.getByLabel('Email')).toHaveAttribute('type', 'email');
  await expect(page.getByLabel('Phone number')).toHaveAttribute('type', 'tel');
});

test('empty submit: required errors shown, linked and announced; focus moves to the first', async ({ page }) => {
  await page.goto(URL);
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(status(page)).toHaveText('Please check the highlighted fields.');
  await expect(status(page)).toHaveAttribute('data-tone', 'error');
  await expect(page.getByLabel('Your name')).toBeFocused();
  for (const name of ['name', 'phone', 'email']) {
    const ctrl = form(page).locator(`[name="${name}"]`);
    await expect(ctrl).toHaveAttribute('aria-invalid', 'true');
    const err = page.locator(`#contact-${name}-error`);
    await expect(err).toBeVisible();
    expect(await ctrl.getAttribute('aria-describedby')).toContain(`contact-${name}-error`);
  }
  for (const name of ['city', 'company']) {
    await expect(form(page).locator(`[name="${name}"]`)).not.toHaveAttribute('aria-invalid');
  }
  await expect(page.getByLabel('Your name')).toHaveAccessibleDescription('Please enter your name.');
});

test('email format and phone format are validated', async ({ page }) => {
  await page.goto(URL);
  await fillValid(page);
  await page.getByLabel('Email').fill('sam@example');
  await page.getByLabel('Phone number').fill('call me');
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(page.locator('#contact-phone-error')).toHaveText(/valid phone number/);
  await expect(page.locator('#contact-email-error')).toHaveText(/valid email address/);
  await expect(page.getByLabel('Phone number')).toBeFocused();

  await page.getByLabel('Email').fill('sam@example.com');
  await expect(page.locator('#contact-email-error')).toBeHidden();
});

test('leaving a field after typing validates it; untouched fields stay quiet', async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByLabel('City').focus();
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
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(status(page)).toHaveAttribute('data-tone', 'notice');
  await expect(status(page)).toContainText('has not been sent');
  await expect(status(page)).not.toContainText(/thank you|has been sent\b/i);
  await expect(status(page)).toBeFocused();
  await expect(page.getByLabel('Your name')).toHaveValue('Sam Example');
  await expect(form(page).locator('[aria-invalid="true"]')).toHaveCount(0);
  expect(posts).toEqual([]);
  expect(page.url()).toMatch(/\/contactus$/);
});

/** Runs the real /api/contact handler behind the page; only the email provider is simulated. */
async function connect(page: Page, provider: () => Promise<Response>) {
  const mails: { to: string[]; reply_to: string }[] = [];
  await page.route('**/api/contact', async (route) => {
    const r = route.request();
    const res = await handleContact(
      new Request(r.url(), { method: 'POST', headers: await r.allHeaders().then((h) => ({ 'content-type': h['content-type'] })), body: r.postData() }),
      {
        apiKey: 'test-key',
        from: 'site@example.com',
        fetchImpl: async (_url, init) => {
          mails.push(JSON.parse(String(init!.body)));
          return provider();
        },
      },
    );
    await route.fulfill({ status: res.status, contentType: 'application/json', body: await res.text() });
  });
  await page.goto(URL);
  await form(page).evaluate((f) => (f.dataset.endpoint = '/api/contact'));
  return mails;
}

test('connected: a delivered message shows success and clears the form', async ({ page }) => {
  const mails = await connect(page, async () => new Response('{}', { status: 200 }));
  await fillValid(page);
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(status(page)).toHaveAttribute('data-tone', 'success');
  await expect(page.getByLabel('Your name')).toHaveValue('');
  expect(mails).toHaveLength(1);
  expect(mails[0]).toMatchObject({ to: ['info@growspark.tech'], reply_to: 'sam@example.com' });
});

test('connected: a provider failure says it was not sent and keeps the input', async ({ page }) => {
  await connect(page, async () => new Response('{}', { status: 500 }));
  await fillValid(page);
  await page.getByRole('button', { name: 'Send my request' }).click();
  await expect(status(page)).toHaveAttribute('data-tone', 'error');
  await expect(status(page)).toContainText('could not be sent');
  await expect(page.getByLabel('Your name')).toHaveValue('Sam Example');
});

test('the form is fully keyboard operable', async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel('Your name').focus();
  await page.keyboard.type('Sam Example');
  await page.keyboard.press('Tab');
  await page.keyboard.type('+91 98765 43210');
  await page.keyboard.press('Tab');
  await page.keyboard.type('sam@example.com');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('City')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Business name')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Send my request' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status(page)).toContainText('has not been sent');
});

test('contact details: Grow Spark Tech values and links from the copy doc', async ({ page }) => {
  await page.goto(URL);
  const items = page.locator('[data-contact-detail]');
  await expect(items).toHaveCount(5);
  await expect(items.locator('dt')).toHaveText(['WhatsApp (fastest)', 'Call us', 'Email', 'Office', 'Working hours']);
  await expect(page.locator('[data-contact-detail][data-placeholder]')).toHaveCount(0);
  await expect(page.locator('main a[href="mailto:info@growspark.tech"]')).toHaveCount(1);
  await expect(page.locator('main a[href="tel:+918304049275"]')).toHaveCount(1);
});

test('layout: details beside the form from 992 px, below it on tablet and mobile', async ({ page }, info) => {
  await page.goto(URL);
  await expect(page.locator('.contact-layout__form')).toHaveCSS('transform', /none|matrix\(1, 0, 0, 1, 0, 0\)/, { timeout: 15_000 });
  const f = (await page.locator('.contact-layout__form').boundingBox())!;
  const d = (await page.locator('[data-section="contact-details"]').boundingBox())!;
  if (info.project.name === 'desktop') expect(d.x).toBeGreaterThan(f.x + f.width);
  else expect(d.y).toBeGreaterThan(f.y + f.height);
  const n = (await page.getByLabel('Your name').boundingBox())!;
  const e = (await page.getByLabel('Phone number').boundingBox())!;
  if (info.project.name === 'mobile') expect(e.y).toBeGreaterThan(n.y);
  else expect(e.x).toBeGreaterThan(n.x);
});

test('closing prompt points elsewhere; navigation marks contact as current', async ({ page }) => {
  await page.goto(URL);
  const hrefs = await page.locator('[data-section="contact-closing"] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  expect(hrefs).toEqual(['/projects', '/services']);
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
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect
    .poll(() => page.locator('[data-reveal]').evaluateAll((els) => els.filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.99).length), {
      timeout: 45_000,
    })
    .toBe(0);
  const serious = async () =>
    (await new AxeBuilder({ page }).analyze()).violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id}: ${v.nodes.length}`);
  expect(await serious()).toEqual([]);
  await page.screenshot({ path: `${OUT}/contact-${info.project.name}.png`, fullPage: true });

  await page.getByRole('button', { name: 'Send my request' }).click();
  expect(await serious()).toEqual([]);
  await page.locator('#contact-form').screenshot({ path: `${OUT}/contact-errors-${info.project.name}.png` });
  await fillValid(page);
  await page.getByRole('button', { name: 'Send my request' }).click();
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
