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
  /** Still frame shown before playback, under reduced motion, and while paused. */
  poster: string;
  /**
   * Second at which playback starts the first time (the poster is that exact frame, so the
   * hand-over is invisible). Lets loops that fade in from black open on visible footage.
   */
  startAt?: number;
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
      mp4: '/media/video/waves-loop.mp4',
      poster: '/media/video/waves-loop-poster.jpg',
    } as VideoSource | null,
    services: {
      mp4: '/media/video/fish-2.mp4',
      poster: '/media/video/fish-2-poster.jpg',
      startAt: 22,
    } as VideoSource | null,
    clients: {
      mp4: '/media/video/jelly-2.mp4',
      poster: '/media/video/jelly-2-poster.jpg',
      startAt: 10,
    } as VideoSource | null,
    /** About team photo [R: the original's fish-1 loop]. Not supplied, so no video for now. */
    team: null as VideoSource | null,
    footer: {
      mp4: '/media/video/bottom.mp4',
      poster: '/media/video/bottom-poster.jpg',
      startAt: 8,
    } as VideoSource | null,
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
