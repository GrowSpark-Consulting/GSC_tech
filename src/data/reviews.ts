/**
 * Reviews page content (/reviews).
 *
 * NO GENUINE TESTIMONIALS HAVE BEEN SUPPLIED, and the official website publishes none (it publishes
 * case studies, which are not testimonials). So `testimonials` is EMPTY and the page instead
 * explains how Grow Spark documents its work, using the official case-study format
 * (https://www.growsparkconsulting.com/case-studies/): Problem → Assessment → Strategy →
 * Implementation → Outcome, "The Standard" for publishing, and the two verified engagements.
 *
 * There are no ratings, star scores, review counts, review-platform badges, "verified" claims,
 * customer names or quotations anywhere on the page, and the data model has no field for ratings.
 *
 * To publish a real testimonial, add a record with the customer's approved wording and set
 * `placeholder: false` and `publicationApproved: true` (written consent to publish their name,
 * role, company, quote and any avatar or logo). A unit test refuses non-placeholder records
 * without that approval. The grid renders only when at least one record exists.
 */
import { documentation } from './company';
import { services } from './services';
import { projects } from './projects';

export interface TestimonialImage {
  /** Path under /public, e.g. "/media/reviews/jane.jpg". Use only images the customer supplied or approved. */
  src: string;
  /** Avatar: usually "" (decorative, the name is next to it). Logo: the company name. */
  alt: string;
}

export type TestimonialRelated =
  | { kind: 'service'; id: string } // id from src/data/services.ts, e.g. "web-development"
  | { kind: 'project'; slug: string }; // slug from src/data/projects.ts

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  /** The customer's own words, as approved. No quotation marks: the card adds them. */
  quote: string;
  avatar?: TestimonialImage;
  logo?: TestimonialImage;
  related?: TestimonialRelated;
  /** Shown large above the grid. At most one record should be featured. */
  featured?: boolean;
  /** true for layout-testing records; renders a visible "Sample" label and data-placeholder. */
  placeholder: boolean;
  /** The customer gave written consent to publish this testimonial. Required when placeholder is false. */
  publicationApproved?: boolean;
}

export const reviewsHero = {
  titleStart: 'How we',
  titleHighlight: 'document',
  titleRest: 'our work',
  /** First sentence: official /case-studies/ hero. */
  intro:
    `${documentation.tagline} ` +
    "Client testimonials will appear here only with each client's written approval. Until then, this is how every engagement we publish is documented.",
};

/** The official documentation structure, in the pastel step-card layout. */
export const reviewsMethod = {
  section: 'reviews-method',
  ariaId: 'reviews-method-title',
  titleStart: 'From problem',
  titleStroke: 'to outcome',
  intro: 'Every published engagement follows the same structure: Problem → Assessment → Strategy → Implementation → Outcome.',
  steps: documentation.structure.map((s, i) => ({ n: i + 1, title: s.title, text: s.text })),
};

/** "The Standard": what a case study needs before it is published. */
export const reviewsStandard = {
  section: 'reviews-standard',
  label: 'The standard',
  title: 'Nothing is published without',
  items: documentation.standard,
};

/** The verified engagements (src/data/projects.ts) and the official case-study page. */
export const reviewsCases = {
  title: 'Documented engagements',
  official: { label: 'Official case studies', href: documentation.source },
};

export const reviewsGrid = {
  title: 'Client testimonials',
  sampleLabel: 'Sample',
  /** Read by screen readers instead of the visual label, so the status is never only visual. */
  sampleDescription: 'Sample testimonial for layout testing, not real client feedback.',
};

/** Closing CTA. Worded differently from the footer's "Ready to Transform Your Business?" panel. */
export const reviewsClosing = {
  title: 'Could your business be next?',
  text: 'Tell us about the challenge you are facing and we will talk it through with you.',
  action: { label: 'Discuss your business', href: '/contactus' },
};

/** Approved testimonials only. Empty: none have been supplied (see the header). */
export const testimonials: Testimonial[] = [];

/** Label and link for a testimonial's related work, or undefined if it has none or it no longer exists. */
export function relatedLink(t: Testimonial): { label: string; href: string; kind: string } | undefined {
  if (!t.related) return undefined;
  if (t.related.kind === 'service') {
    const id = t.related.id;
    const s = services.find((x) => x.id === id);
    return s && { kind: 'Service', label: s.title, href: `/services#${s.id}` };
  }
  const slug = t.related.slug;
  const p = projects.find((x) => x.slug === slug);
  return p && { kind: 'Project', label: p.name, href: `/projects/${p.slug}` };
}

export const featuredTestimonial = testimonials.find((t) => t.featured);
export const gridTestimonials = testimonials.filter((t) => t !== featuredTestimonial);
