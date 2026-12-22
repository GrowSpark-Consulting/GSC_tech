import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONTACT_TO, handleContact } from '../../src/server/contactHandler';
import { contactEndpoint } from '../../src/lib/contactEndpoint';

const valid = { name: 'Sam Example', phone: '+91 98765 43210', email: 'sam@example.com', city: '', company: '' };
const URL_ = 'https://site.example/api/contact';
/** A plain object: happy-dom's Request drops forbidden headers such as Origin. */
const request = (body: unknown, headers: Record<string, string> = {}) =>
  ({
    url: URL_,
    headers: new Map(Object.entries({ 'content-type': 'application/json', host: 'site.example', ...headers })),
    text: async () => (typeof body === 'string' ? body : JSON.stringify(body)),
  }) as unknown as Request;
const accepted = () => vi.fn().mockResolvedValue(new Response('{"id":"1"}', { status: 200 }));
const config = (fetchImpl: ReturnType<typeof vi.fn>) => ({
  apiKey: 'test-key',
  from: 'Site <site@example.com>',
  fetchImpl: fetchImpl as unknown as typeof fetch,
});

let log: ReturnType<typeof vi.spyOn>;
beforeEach(() => { log = vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => log.mockRestore());

describe('POST /api/contact', () => {
  it('sends to info@growspark.tech with the visitor as reply-to', async () => {
    const send = accepted();
    const res = await handleContact(request({ ...valid, city: 'Chennai' }, { origin: 'https://site.example' }), config(send));
    expect(res.status).toBe(200);
    const [url, init] = send.mock.calls[0];
    expect(url).toBe('https://api.resend.com/emails');
    const mail = JSON.parse(init.body);
    expect(CONTACT_TO).toBe('info@growspark.tech');
    expect(mail).toMatchObject({ to: [CONTACT_TO], reply_to: 'sam@example.com', subject: 'Website enquiry from Sam Example' });
    expect(mail.text).toContain('Phone: +91 98765 43210');
    expect(mail.text).toContain('City: Chennai');
  });

  it('the visitor cannot choose the recipient or inject lines', async () => {
    const send = accepted();
    await handleContact(request({ ...valid, name: 'Sam\r\nBcc: x@example.com', to: 'x@example.com' }), config(send));
    const mail = JSON.parse(send.mock.calls[0][1].body);
    expect(mail.to).toEqual([CONTACT_TO]);
    expect(mail.subject).not.toMatch(/[\r\n]/);
  });

  it.each([
    ['missing and invalid fields', { ...valid, name: ' ', email: 'nope' }, {}, 422],
    ['non-string fields', { ...valid, phone: 12345678 }, {}, 400],
    ['broken JSON', '{', {}, 400],
    ['a JSON array', [], {}, 400],
    ['a filled spam trap', { ...valid, website: 'http://spam.example' }, {}, 400],
    ['an oversized body', { ...valid, company: 'x'.repeat(11_000) }, {}, 413],
    ['another content type', valid, { 'content-type': 'text/plain' }, 415],
    ['another origin', valid, { origin: 'https://evil.example' }, 403],
  ])('rejects %s without sending', async (_name, body, headers, status) => {
    const send = accepted();
    const res = await handleContact(request(body, headers as Record<string, string>), config(send));
    expect(res.status).toBe(status);
    expect(send).not.toHaveBeenCalled();
  });

  it('names the invalid fields', async () => {
    const res = await handleContact(request({ ...valid, name: '', email: 'nope' }), config(accepted()));
    expect(Object.keys((await res.json()).fields).sort()).toEqual(['email', 'name']);
  });

  it('without configuration answers 503 and sends nothing', async () => {
    const send = accepted();
    expect((await handleContact(request(valid), { ...config(send), apiKey: '' })).status).toBe(503);
    expect((await handleContact(request(valid), { ...config(send), from: undefined })).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it.each([401, 403, 422, 429, 500])('provider HTTP %i is a failure, never success', async (status) => {
    const res = await handleContact(request(valid), config(vi.fn().mockResolvedValue(new Response('{}', { status }))));
    expect(res.status).toBe(502);
  });

  it('provider timeout and network errors are failures; logs hold no personal data or key', async () => {
    const hang = vi.fn((_u: string, init: RequestInit) =>
      new Promise((_, rej) => init.signal!.addEventListener('abort', () => rej(init.signal!.reason))));
    expect((await handleContact(request(valid), { ...config(hang), timeoutMs: 10 })).status).toBe(502);
    const down = vi.fn().mockRejectedValue(new TypeError('failed for sam@example.com'));
    expect((await handleContact(request(valid), config(down))).status).toBe(502);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/sam@example|Sam Example|98765|test-key/);
  });
});

describe('contactEndpoint', () => {
  it('uses /api/contact only when both settings are present', () => {
    expect(contactEndpoint({ apiKey: 'k', from: 'a@b.co' })).toBe('/api/contact');
    expect(contactEndpoint({ apiKey: 'k' })).toBe('');
    expect(contactEndpoint({ from: 'a@b.co' })).toBe('');
  });
});
