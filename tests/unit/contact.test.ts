import { describe, expect, it, vi } from 'vitest';
import { isValidEmail, isValidPhone, validateContact, validateField, type ContactValues } from '../../src/scripts/contactValidation';
import { submitContact } from '../../src/scripts/contactSubmit';
import { contactClosing, contactDetails, contactForm, contactHero } from '../../src/data/contact';
import { site } from '../../src/config/site';

const valid: ContactValues = {
  name: 'Sam Example',
  phone: '+91 98765 43210',
  email: 'sam@example.com',
  city: '',
  company: '',
};

describe('contact validation', () => {
  it('accepts a complete, valid enquiry (optional fields empty)', () => {
    expect(validateContact(valid)).toEqual({});
  });

  it('requires name, phone number and email (city and business name optional)', () => {
    const errors = validateContact({ name: '  ', phone: '', email: '', city: '', company: '' });
    expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'phone']);
  });

  it.each(['sam@example.com', 'first.last+tag@sub.example.co.uk', "o'neil@example.io", ' sam@example.com '])(
    'accepts email %s',
    (e) => expect(isValidEmail(e)).toBe(true),
  );
  it.each([
    'sam', 'sam@', '@example.com', 'sam@example', 'sam@@example.com', 'sam @example.com', 'sam@example.c0m',
    '.sam@example.com', 'sam.@example.com', 'sa..m@example.com', 'sam@-example.com', 'sam@example..com',
  ])('rejects email %s', (e) => expect(isValidEmail(e)).toBe(false));

  it('phone number is required and must look like a number', () => {
    expect(validateField('phone', valid)).toBeUndefined();
    expect(validateField('phone', { ...valid, phone: '' })).toMatch(/phone number/);
    for (const p of ['+44 20 7946 0000', '(555) 123-4567', '555.123.4567']) expect(isValidPhone(p)).toBe(true);
    for (const p of ['12345', 'call me', '+1 555 CALL NOW', '1234567890123456']) expect(isValidPhone(p)).toBe(false);
    expect(validateField('phone', { ...valid, phone: 'abc' })).toMatch(/valid phone number/);
  });

  it('length limits on the optional text fields', () => {
    expect(validateField('city', { ...valid, city: 'x'.repeat(101) })).toBeDefined();
    expect(validateField('company', { ...valid, company: 'x'.repeat(121) })).toBeDefined();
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
    expect(JSON.parse(init.body)).toMatchObject({ email: 'sam@example.com', name: 'Sam Example' });

    const bad = vi.fn().mockResolvedValue(new Response('{}', { status: 422 }));
    expect(await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: bad })).toEqual({ status: 'failed', reason: 'HTTP 422' });
  });

  it('network errors and timeouts are failures, never success', async () => {
    const boom = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    expect((await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: boom })).status).toBe('failed');
    const hang = vi.fn((_u: string, init: RequestInit) =>
      new Promise<Response>((_, rej) => init.signal!.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')))));
    expect(await submitContact(valid, { endpoint: 'https://forms.example/f/x', fetchImpl: hang as unknown as typeof fetch, timeoutMs: 10 })).toEqual({
      status: 'failed',
      reason: 'AbortError',
    });
  });

  it('the integration is pending: no endpoint is configured in the repository', () => {
    expect(site.contactForm.endpoint).toBe('');
    expect(site.contactForm.enabled).toBe(false);
  });
});

describe('contact content integrity', () => {
  it('exposes exactly the 5 requested form fields', () => {
    expect(Object.keys(contactForm.fields)).toEqual(['name', 'phone', 'email', 'city', 'company']);
  });

  it('lists the Grow Spark Tech contact details from docs/growspark tech copy.md', () => {
    expect(contactDetails.items.map((i) => [i.label, i.value, i.href])).toEqual([
      ['WhatsApp (fastest)', '+91 83040 49275', "https://wa.me/918304049275?text=Hi%20Grow%20Spark%20Tech%2C%20I'd%20like%20a%20quote%20for%20a%20website%2Fapp%20for%20my%20business."],
      ['Call us', '+91 83040 49275', 'tel:+918304049275'],
      ['Email', 'info@growspark.tech', 'mailto:info@growspark.tech'],
      ['Office', 'Urapakkam, Chennai 603211, Tamil Nadu, India', undefined],
      ['Working hours', 'Mon–Sat, 9:30 AM – 7:00 PM IST (international calls scheduled in your time zone)', undefined],
    ]);
    const copy = JSON.stringify({ contactHero, contactDetails, contactClosing, contactForm }, (_k, v) =>
      typeof v === 'number' ? undefined : v);
    expect(copy.match(/[a-z0-9.+-]+@[a-z0-9-]+\.[a-z.]+/gi) ?? []).toEqual(['info@growspark.tech', 'info@growspark.tech']);
    expect(copy).not.toMatch(/[$€£]|certified|award|guarantee/i);
  });

  it('the success message exists only for a confirmed delivery', () => {
    expect(contactForm.messages.sent).toMatch(/received/i);
    expect(contactForm.messages.notConfigured).not.toMatch(/thank you/i);
  });
});
