/**
 * Contact form delivery: the only place that talks to a backend. Swap or extend this module to
 * connect another service (an API route, a CRM, email); the form controller only needs the
 * result shape below.
 *
 * The endpoint is chosen at build time (src/lib/contactEndpoint.ts): `/api/contact` when email
 * delivery is configured. With no endpoint `submitContact` returns `not-configured` without making
 * a request, and the page says plainly that nothing was sent. It never reports success unless the endpoint answered with a 2xx status.
 */
import type { ContactValues } from './contactValidation';

export type SubmitResult =
  | { status: 'sent' }
  | { status: 'not-configured' }
  | { status: 'failed'; reason: string };

export interface SubmitConfig {
  /** e.g. "/api/contact". Empty: no delivery service connected. */
  endpoint: string;
  /** Value of the hidden spam-trap field; people leave it empty. */
  website?: string;
  /** Injected in tests. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function submitContact(values: ContactValues, config: SubmitConfig): Promise<SubmitResult> {
  const endpoint = config.endpoint.trim();
  if (!endpoint) return { status: 'not-configured' };

  const doFetch = config.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs ?? 15_000);
  try {
    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(config.website ? { ...values, website: config.website } : values),
      signal: controller.signal,
    });
    return res.ok ? { status: 'sent' } : { status: 'failed', reason: `HTTP ${res.status}` };
  } catch (err) {
    return { status: 'failed', reason: err instanceof Error ? err.name : 'unknown' };
  } finally {
    clearTimeout(timer);
  }
}
