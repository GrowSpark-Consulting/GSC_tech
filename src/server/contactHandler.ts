/**
 * Contact form email delivery (POST /api/contact), through the Resend HTTP API.
 * Validates again on the server with the browser's rules, sends only to CONTACT_TO, and answers 200
 * only after the provider accepted the message. Logs never contain visitor details or the API key.
 */
import { CONTACT_FIELDS, validateContact, type ContactValues } from '../scripts/contactValidation.js';

export const CONTACT_TO = 'info@growspark.tech';
const RESEND_URL = 'https://api.resend.com/emails';
const MAX_BODY_CHARS = 10_000;

export interface ContactConfig {
  apiKey?: string;
  /** Sender on a domain verified in Resend, e.g. "Grow Spark Website <website@growspark.tech>". */
  from?: string;
  /** Injected in tests. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Browsers always send Origin on a cross-site POST: refuse forms hosted elsewhere. */
function isCrossSite(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return false;
  const host =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? new URL(request.url).host;
  return !URL.canParse(origin) || new URL(origin).host !== host;
}

const singleLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export async function handleContact(request: Request, config: ContactConfig): Promise<Response> {
  if (isCrossSite(request)) return reply(403, { error: 'forbidden' });
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return reply(415, { error: 'unsupported_media_type' });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return reply(413, { error: 'too_large' });
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { error: 'invalid_json' });
  }

  // Spam trap. Not reported as sent, in case browser autofill ever fills it for a real person.
  if (body.website) return reply(400, { error: 'rejected' });

  if (CONTACT_FIELDS.some((f) => body[f] !== undefined && typeof body[f] !== 'string')) {
    return reply(400, { error: 'invalid_fields' });
  }
  const values = Object.fromEntries(
    CONTACT_FIELDS.map((f) => [f, singleLine((body[f] as string | undefined) ?? '')]),
  ) as unknown as ContactValues;
  const fields = validateContact(values);
  if (Object.keys(fields).length) return reply(422, { error: 'validation', fields });

  const apiKey = config.apiKey?.trim();
  const from = config.from?.trim();
  if (!apiKey || !from) {
    console.error('[contact] RESEND_API_KEY or CONTACT_FROM_EMAIL is not set: nothing was sent.');
    return reply(503, { error: 'not_configured' });
  }

  try {
    const res = await (config.fetchImpl ?? fetch)(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [CONTACT_TO],
        reply_to: values.email,
        subject: `Website enquiry from ${values.name}`,
        text: [
          `Name: ${values.name}`,
          `Phone: ${values.phone}`,
          `Email: ${values.email}`,
          `City: ${values.city || '-'}`,
          `Business name: ${values.company || '-'}`,
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(config.timeoutMs ?? 10_000),
    });
    if (!res.ok) {
      console.error(`[contact] Email provider answered HTTP ${res.status}: nothing was sent.`);
      return reply(502, { error: 'delivery_failed' });
    }
  } catch (err) {
    console.error('[contact] Email provider unreachable:', err instanceof Error ? err.name : 'unknown');
    return reply(502, { error: 'delivery_failed' });
  }
  return reply(200, { ok: true });
}
