import { describe, expect, it, vi } from 'vitest';
import { isValidEmail, isValidPhone, validateContact, validateField, type ContactValues } from '../../src/scripts/contactValidation';
import { submitContact } from '../../src/scripts/contactSubmit';
import { contactClosing, contactDetails, contactForm, contactHero, serviceOptions } from '../../src/data/contact';
import { services } from '../../src/data/services';
import { site } from '../../src/config/site';

const opts = { services: serviceOptions.map((o) => o.value), messageMinLength: 20, messageMaxLength: 5000 };
const valid: ContactValues = {
  name: 'Sam Example',
  email: 'sam@example.com',
  phone: '',
  company: '',
  service: 'web-development',
  budget: '',
  message: 'We would like to rebuild our booking website.',
  consent: true,
};

describe('contact validation', () => {
  it('accepts a complete, valid enquiry (optional fields empty)', () => {
    expect(validateContact(valid, opts)).toEqual({});
  });

  it('requires name, email, service, message and consent', () => {
    const errors = validateContact({ ...valid, name: '  ', email: '', service: '', message: '', consent: false }, opts);
    expect(Object.keys(errors).sort()).toEqual(['consent', 'email', 'message', 'name', 'service']);
  });

  it.each(['sam@example.com', 'first.last+tag@sub.example.co.uk', "o'neil@example.io", ' sam@example.com '])(
    'accepts email %s',
    (e) => expect(isValidEmail(e)).toBe(true),
  );
  it.each(['sam', 'sam@', '@example.com', 'sam@example', 'sam@@example.com', 'sam @example.com', 'sam@example.c0m',
    '.sam@example.com', 'sam.@example.com', 'sa..m@example.com', 'sam@-example.com', 'sam@example..com'])(
    'rejects email %s',
    (e) => expect(isValidEmail(e)).toBe(false),
  );

  it('phone is optional but must look like a number when given', () => {
    expect(validateField('phone', valid, opts)).toBeUndefined();
    for (const p of ['+44 20 7946 0000', '(555) 123-4567', '555.123.4567']) expect(isValidPhone(p)).toBe(true);
    for (const p of ['12345', 'call me', '+1 555 CALL NOW', '1234567890123456']) expect(isValidPhone(p)).toBe(false);
    expect(validateField('phone', { ...valid, phone: 'abc' }, opts)).toMatch(/valid phone/);
  });

  it('service must be one of the listed options', () => {
    expect(validateField('service', { ...valid, service: 'calculator' }, opts)).toMatch(/from the list/);
    expect(validateField('service', { ...valid, service: 'not-sure' }, opts)).toBeUndefined();
  });

  it('message has a minimum and maximum length (trimmed)', () => {
    expect(validateField('message', { ...valid, message: '   too short          ' }, opts)).toMatch(/at least 20/);
    expect(validateField('message', { ...valid, message: 'x'.repeat(5001) }, opts)).toMatch(/5000/);
  });

  it('length limits on the optional text fields', () => {
    expect(validateField('company', { ...valid, company: 'x'.repeat(121) }, opts)).toBeDefined();
    expect(validateField('budget', { ...valid, budget: 'x'.repeat(101) }, opts)).toBeDefined();
  });
});

describe('contact submission', () => {
  it('with no endpoint, reports not-configured and makes no request', async () => {
    const fetchImpl = vi.fn();
    expect(await submitContact(valid, { endpoint: '  ', fetchImpl })).toEqual({ status: 'not-configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('reports sent only on a 2xx reply', async () => {
    const ok = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    expect(await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: ok })).toEqual({ status: 'sent' });
    const [url, init] = ok.mock.calls[0];
    expect(url).toBe('https://forms.example/f/x');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({ email: 'sam@example.com', consent: 'yes' });

    const bad = vi.fn().mockResolvedValue(new Response('{}', { status: 422 }));
    expect(await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: bad })).toEqual({ status: 'failed', reason: 'HTTP 422' });
  });

  it('network errors and timeouts are failures, never success', async () => {
    const boom = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    expect((await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: boom })).status).toBe('failed');
    const hang = vi.fn((_u: string, init: RequestInit) => new Promise<Response>((_, rej) =>
      init.signal!.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))));
    expect(await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: hang as unknown as typeof fetch, timeoutMs: 10 }))
      .toEqual({ status: 'failed', reason: 'AbortError' });
  });

  it('the integration is pending: no endpoint is configured in the repository', () => {
    expect(site.contactForm.endpoint).toBe('');
    expect(site.contactForm.enabled).toBe(false);
  });
});

describe('contact content integrity', () => {
  it('offers the ten service categories plus "Not sure yet"', () => {
    expect(serviceOptions.map((o) => o.label)).toEqual([...services.map((s) => s.title), 'Not sure yet']);
  });

  it('lists exactly the official contact details (growsparkconsulting.com/contact/)', () => {
    expect(contactDetails.items.map((i) => [i.label, i.value, i.href])).toEqual([
      ['Email', 'info@growsparkconsulting.com', 'mailto:info@growsparkconsulting.com'],
      ['Phone', '+91 63814 61106', 'tel:+916381461106'],
      ['Location', 'Urapakkam, Chennai — 603211, India', undefined],
      ['LinkedIn', 'Connect with Grow Spark', 'https://www.linkedin.com/company/growsparkconsulting'],
      ['Instagram', '@growsparkconsulting', 'https://www.instagram.com/growsparkconsulting/'],
    ]);
    // No other email address or phone number appears in the visible copy
    const copy = JSON.stringify({ contactHero, contactDetails, contactClosing, contactForm }, (_k, v) =>
      typeof v === 'number' ? undefined : v);
    expect(copy.match(/[a-z0-9.+-]+@[a-z0-9-]+\.[a-z.]+/gi) ?? []).toEqual(['info@growsparkconsulting.com', 'info@growsparkconsulting.com']);
    expect(copy).not.toMatch(/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\b|\b\d{1,2}(am|pm)\b|opening hours/i);
    expect(copy).not.toMatch(/[$€£]|certified|award|guarantee|within \w+ hours/i);
  });

  it('the success message exists only for a confirmed delivery', () => {
    expect(contactForm.messages.notConfigured).toMatch(/has not been sent/);
    expect(contactForm.pendingNotice).toMatch(/not connected/);
  });
});
