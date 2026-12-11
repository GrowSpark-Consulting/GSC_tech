/**
 * Central, editable site configuration.
 *
 * Brand, copy, offices, social profiles and media are NOT known yet (implementation-roadmap.md §6,
 * decision 6). Everything marked `placeholder: true` must be replaced before launch.
 * The original's own copy, office list and media are deliberately not reproduced.
 */

export interface VideoSource {
  webm?: string;
  mp4?: string;
  poster: string;
}

export const site = {
  brand: {
    name: 'Brand Name',
    /** Second line of the text logo (the original pairs the name with a handwritten line). */
    tagline: 'tagline',
    placeholder: true,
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

  /** Closing call to action shown in every footer [R structure; copy is placeholder]. */
  footerCta: {
    title: 'Ready to start your project?',
    button: { label: 'Ask for a quote', href: '/contactus' },
    placeholder: true,
  },

  /** Footer "Offices" column [R structure]. `href: null` renders plain text. */
  offices: {
    placeholder: true,
    items: [
      { name: 'Office 1', href: null },
      { name: 'Office 2', href: null },
      { name: 'Office 3', href: null },
    ] as { name: string; href: string | null }[],
  },

  /** Social profiles: footer "Follow us" and the home social rail [R: these four networks]. */
  socials: {
    placeholder: true, // profile URLs unknown; platform home pages for now
    items: [
      { name: 'Behance', icon: 'behance', href: 'https://www.behance.net/' },
      { name: 'Dribbble', icon: 'dribbble', href: 'https://dribbble.com/' },
      { name: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/' },
      { name: 'Youtube', icon: 'youtube', href: 'https://www.youtube.com/' },
    ] as const,
  },

  /** Cookie consent. Duration of the original isn't known [A], so 180 days is a default. */
  cookies: {
    cookieName: 'site_consent',
    /** Bump to ask everyone again after the policy changes. */
    version: 1,
    durationDays: 180,
    policyHref: '/cookie-policy',
  },

  /**
   * Background video loops [R: waves on every page, a footer loop]. No licensed replacement media
   * exists yet, so these are null and a CSS fallback is shown (asset-replacement-plan §2.2).
   */
  media: {
    waves: null as VideoSource | null,
    footer: null as VideoSource | null,
  },

  /**
   * Contact form backend (Phase 8). Formspree stays disabled until an endpoint such as
   * `https://formspree.io/f/xxxxxxx` is supplied.
   */
  contactForm: {
    provider: 'formspree' as const,
    endpoint: '',
    get enabled(): boolean {
      return this.endpoint.trim().length > 0;
    },
  },
} as const;

export type SiteConfig = typeof site;
