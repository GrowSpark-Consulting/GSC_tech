/**
 * Reviews page content (/reviews).
 *
 * NO GENUINE TESTIMONIALS HAVE BEEN SUPPLIED. Every record below is a placeholder for layout
 * testing: `placeholder: true`, rendered with `data-placeholder` and a visible "Sample" label,
 * and worded so it cannot be mistaken for real feedback. There are no ratings, star scores,
 * review counts, review-platform badges, "verified" claims or business results anywhere on the
 * page, and the data model has no field for them on purpose.
 *
 * To publish a real testimonial, replace a record with the customer's approved wording and set
 * `placeholder: false` and `publicationApproved: true` (written consent to publish their name,
 * role, company, quote and any avatar or logo). A unit test refuses non-placeholder records
 * without that approval.
 */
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
  titleStart: 'What our',
  titleHighlight: 'clients',
  titleRest: 'say',
  intro:
    'Feedback from the people we have worked with, in their own words, ' +
    'alongside the project or service each comment relates to.',
};

export const reviewsGrid = {
  title: 'Client testimonials',
  sampleLabel: 'Sample',
  /** Read by screen readers instead of the visual label, so the status is never only visual. */
  sampleDescription: 'Sample testimonial for layout testing, not real client feedback.',
};

/** Closing CTA. Worded differently from the footer's "Ready to start your project?" panel. */
export const reviewsClosing = {
  title: 'Could your project be next?',
  text: 'Tell us what you are planning and we will talk it through with you.',
  action: { label: 'Discuss your project', href: '/contactus' },
};

const sample = (n: number, extra = '') =>
  `Placeholder testimonial ${n}. Replace with the client's own words once they have approved them for publication.${extra}`;
const longer = ' A longer quote wraps onto more lines, so the cards in the grid have different heights.';

export const testimonials: Testimonial[] = [
  {
    id: 'sample-featured',
    name: 'Client name',
    role: 'Role',
    company: 'Company name',
    quote: sample(1, ' The featured testimonial has room for a fuller quote about the project and how the work went.'),
    related: { kind: 'project', slug: projects[0].slug },
    featured: true,
    placeholder: true,
  },
  { id: 'sample-2', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(2), related: { kind: 'service', id: 'website-design' }, placeholder: true },
  { id: 'sample-3', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(3, longer), related: { kind: 'service', id: 'web-development' }, placeholder: true },
  { id: 'sample-4', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(4), related: { kind: 'service', id: 'mobile-app-development' }, placeholder: true },
  { id: 'sample-5', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(5, longer), related: { kind: 'project', slug: projects[1].slug }, placeholder: true },
  { id: 'sample-6', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(6), placeholder: true },
  { id: 'sample-7', name: 'Client name', role: 'Role', company: 'Company name', quote: sample(7), related: { kind: 'service', id: 'seo-and-search-optimization' }, placeholder: true },
];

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
