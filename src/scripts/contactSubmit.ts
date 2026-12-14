/**
 * Contact form delivery: the only place that talks to a backend. Swap or extend this module to
 * connect another service (an API route, a CRM, email); the form controller only needs the
 * result shape below.
 *
 * Integration status: PENDING. `site.contactForm.endpoint` is empty, so `submitContact` returns
 * `not-configured` without making a request, and the page says plainly that nothing was sent.
 * It never reports success unless the endpoint answered with a 2xx status.
 */
import type { ContactValues } from './contactValidation';

export type SubmitResult =
  | { status: 'sent' }
  | { status: 'not-configured' }
  | { status: 'failed'; reason: string };

export interface SubmitConfig {
  /** e.g. "https://formspree.io/f/xxxxxxx". Empty: no delivery service connected. */
  endpoint: string;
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
    // Formspree-compatible: JSON reply when asked for it, 2xx on success.
    const res = await doFetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, consent: values.consent ? 'yes' : 'no' }),
      signal: controller.signal,
    });
    return res.ok ? { status: 'sent' } : { status: 'failed', reason: `HTTP ${res.status}` };
  } catch (err) {
    return { status: 'failed', reason: err instanceof Error ? err.name : 'unknown' };
  } finally {
    clearTimeout(timer);
  }
}
