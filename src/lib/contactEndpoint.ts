import { site } from '../config/site';

/**
 * Where the contact form posts, decided at build time (server-side only: it reads secrets' presence).
 * `/api/contact` when email delivery is configured, else Formspree if set, else '' (not connected).
 */
export function contactEndpoint(
  env: { apiKey?: string; from?: string } = {
    apiKey: import.meta.env.RESEND_API_KEY ?? process.env.RESEND_API_KEY,
    from: import.meta.env.CONTACT_FROM_EMAIL ?? process.env.CONTACT_FROM_EMAIL,
  },
): string {
  return env.apiKey?.trim() && env.from?.trim() ? '/api/contact' : site.contactForm.endpoint;
}
