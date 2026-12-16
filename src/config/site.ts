/**
 * Central, editable site configuration.
 *
 * Company identity, the footer CTA, the contact column and the social profiles are the verified
 * official ones (src/data/company.ts, source: https://www.growsparkconsulting.com/). Brand assets
 * (logo files) are not used yet: the logo and wordmark are still generated from `brand.name`.
 */
import { company, contactInfo } from '../data/company';

export interface VideoSource {
  webm?: string;
  mp4?: string;
  /** Still frame shown before playback, under reduced motion, and while paused. */
  poster: string;
  /**
   * Second at which playback starts the first time (the poster is that exact frame, so the
   * hand-over is invisible). Lets loops that fade in from black open on visible footage.
   */
  startAt?: number;
}

/**
 * Resolves a media path against an optional external base URL (`PUBLIC_MEDIA_BASE_URL`).
 * - When `baseUrl` is unset (local dev), returns the relative `/media/video/<file>` path.
 * - When `baseUrl` is an HTTP(S) origin (e.g. `https://fentcmxozwwggszp.public.blob.vercel-storage.com`
 *   or `https://media.example.com/media/video`), joins `cleanBase` with the filename.
 * - Already-absolute `https://` / `http://` paths are returned unchanged.
 */
export function resolveMediaUrl(
  path: string,
  baseUrl: string | undefined = import.meta.env.PUBLIC_MEDIA_BASE_URL,
): string {
  if (/^https?:\/\//i.test(path)) return path;
  const cleanBase = (baseUrl ?? '').trim().replace(/\/+$/, '');
  if (!cleanBase || !/^https?:\/\//i.test(cleanBase)) return path;
  const fileName = path.replace(/^\/?media\/video\//, '').replace(/^\/+/, '');
  return `${cleanBase}/${fileName}`;
}

export const site = {
  brand: {
    /** Text logo and wordmark. Official name: "Grow Spark Consulting" (company.name). */
    name: company.shortName,
    /** Second line of the text logo (the original pairs the name with a handwritten line). */
    tagline: 'consulting',
    placeholder: false,
  },

  /** Feature flags. Decisions recorded 2026-12-11. */
  features: {
    /**
     * Lenis smooth scrolling. DISABLED to preserve the original's native scrolling
     * (interactions.md §1). Flip to `true` to enable; still skipped under reduced motion.
     */
    lenis: false,
    particles: true,
    grain: true,
  },

  /**
   * WhatsApp and phone for Grow Spark Tech (docs/growspark tech copy.md, "Global elements").
   * `href` opens WhatsApp with the pre-filled message from the copy doc.
   */
  whatsapp: {
    display: '+91 83040 49275',
    tel: 'tel:+918304049275',
    href:
      'https://wa.me/918304049275?text=' +
      encodeURIComponent("Hi Grow Spark Tech, I'd like a quote for a website/app for my business."),
  },

  /** Closing call to action shown in every footer. Wording from the official site's closing CTA. */
  footerCta: {
    title: 'Ready to Transform Your Business?',
    button: { label: 'Request Business Assessment', href: '/contactus' },
    placeholder: false,
  },

  /**
   * Footer "Contact" column (replaces the original's "Offices" column): the official email, phone
   * and location. `href: null` renders plain text; mailto:/tel: links open in place.
   */
  contact: {
    title: 'Contact',
    placeholder: false,
    items: [
      { name: contactInfo.email.value, href: contactInfo.email.href },
      { name: contactInfo.phone.value, href: contactInfo.phone.href },
      { name: contactInfo.location.value, href: null },
    ] as { name: string; href: string | null }[],
  },

  /**
   * Social profiles: footer "Follow us" and the home social rail. Only the two profiles the
   * official site links to (Contact page and footer); no other network is claimed.
   */
  socials: {
    placeholder: false,
    items: [
      { name: 'LinkedIn', icon: 'linkedin', href: contactInfo.socials.linkedin },
      { name: 'Instagram', icon: 'instagram', href: contactInfo.socials.instagram },
    ] as const,
  },

  /**
   * Cookie consent. Duration of the original isn't known [A], so 180 days is a default.
   * `policyHref` is null until a cookie policy page exists on this site: the bar then shows no
   * policy link rather than a broken one. (The official site's own /privacy/ returns 404, and its
   * cookie policy describes that site, not this one, so neither is linked.)
   */
  cookies: {
    cookieName: 'site_consent',
    /** Bump to ask everyone again after the policy changes. */
    version: 1,
    durationDays: 180,
    policyHref: null as string | null,
  },

  /**
   * Background video loops, placed as in the original (docs/video-integration.md):
   * - `waves`: top of every page (100vw × 100vh, opacity .65, masked to the top).
   * - `services`: centred behind the home services list (100vw wide, opacity .5).
   * - `clients`: centred behind the home client-logo strip (100vw wide, opacity .25).
   * - `footer`: bottom-right of every footer (70vw wide, opacity .5).
   * Like the original, no video loads below 768 px; there the waves layer shows only its poster
   * still (approved deviation). Set an entry to null to remove that video (waves: CSS light instead).
   * The files live in public/media/video/, which is gitignored until their licence and repository
   * policy are confirmed: on a fresh clone they 404 and every layer degrades quietly.
   */
  media: {
    waves: {
      mp4: resolveMediaUrl('/media/video/waves-loop.mp4'),
      poster: resolveMediaUrl('/media/video/waves-loop-poster.jpg'),
    } as VideoSource | null,
    services: {
      mp4: resolveMediaUrl('/media/video/fish-2.mp4'),
      poster: resolveMediaUrl('/media/video/fish-2-poster.jpg'),
      startAt: 22,
    } as VideoSource | null,
    clients: {
      mp4: resolveMediaUrl('/media/video/jelly-2.mp4'),
      poster: resolveMediaUrl('/media/video/jelly-2-poster.jpg'),
      startAt: 10,
    } as VideoSource | null,
    /** About team photo [R: the original's fish-1 loop]. Not supplied, so no video for now. */
    team: null as VideoSource | null,
    footer: {
      mp4: resolveMediaUrl('/media/video/bottom.mp4'),
      poster: resolveMediaUrl('/media/video/bottom-poster.jpg'),
      startAt: 8,
    } as VideoSource | null,
  },

  /**
   * Contact form backend (Phase 8). Formspree stays disabled until an endpoint such as
   * `https://formspree.io/f/xxxxxxx` is supplied via `PUBLIC_FORMSPREE_ENDPOINT`.
   */
  contactForm: {
    provider: 'formspree' as const,
    endpoint: (import.meta.env.PUBLIC_FORMSPREE_ENDPOINT ?? '').trim(),
    get enabled(): boolean {
      return this.endpoint.length > 0;
    },
  },

  seo: {
    defaultDescription: `${company.name} — ${company.positioning}.`,
  },
} as const;

export type SiteConfig = typeof site;
