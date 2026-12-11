/**
 * Central, editable site configuration.
 *
 * Brand name, copy, logo and contact details are NOT known yet (implementation-roadmap.md §6, decision 6).
 * Everything marked `placeholder: true` must be replaced before launch.
 */
export const site = {
  brand: {
    name: 'Brand Name',
    placeholder: true,
  },

  /** Feature flags. Decisions recorded 2026-12-11. */
  features: {
    /**
     * Lenis smooth scrolling. DISABLED to preserve the original's native scrolling
     * (interactions.md §1: the original uses no smooth scroll). Flip to `true` to enable;
     * it is still skipped under `prefers-reduced-motion`.
     */
    lenis: false,
    /** Canvas star field (component-inventory.md §5, particles.ts). */
    particles: true,
    /** Fixed film-grain overlay. */
    grain: true,
  },

  /**
   * Contact form backend (used from Phase 8). Formspree integration stays disabled
   * until an endpoint such as `https://formspree.io/f/xxxxxxx` is supplied.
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
