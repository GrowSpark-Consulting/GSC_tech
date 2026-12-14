import { describe, expect, it } from 'vitest';
import {
  featuredTestimonial, gridTestimonials, relatedLink, reviewsClosing, reviewsHero, testimonials, type Testimonial,
} from '../../src/data/reviews';

describe('reviews data', () => {
  it('has unique ids, at most one featured record, and splits featured from the grid', () => {
    expect(new Set(testimonials.map((t) => t.id)).size).toBe(testimonials.length);
    expect(testimonials.filter((t) => t.featured).length).toBeLessThanOrEqual(1);
    expect(gridTestimonials).not.toContain(featuredTestimonial);
    expect(gridTestimonials.length + (featuredTestimonial ? 1 : 0)).toBe(testimonials.length);
  });

  it('every related project or service exists and links to it', () => {
    for (const t of testimonials.filter((x) => x.related)) {
      const link = relatedLink(t);
      expect(link, t.id).toBeDefined();
      expect(link!.href).toMatch(/^\/(services#[a-z-]+|projects\/[a-z0-9-]+)$/);
    }
    const broken: Testimonial = { ...testimonials[0], related: { kind: 'service', id: 'calculator' } };
    expect(relatedLink(broken)).toBeUndefined();
  });

  it('a real (non-placeholder) testimonial must have written approval to publish', () => {
    for (const t of testimonials) {
      if (!t.placeholder) expect(t.publicationApproved, `${t.id} needs publicationApproved`).toBe(true);
    }
  });

  it('no genuine testimonials are supplied yet: every record is an obvious placeholder', () => {
    for (const t of testimonials) {
      expect(t.placeholder).toBe(true);
      expect(t.quote).toMatch(/^Placeholder testimonial/);
      expect([t.name, t.role, t.company]).toEqual(['Client name', 'Role', 'Company name']);
      expect(t.avatar).toBeUndefined();
      expect(t.logo).toBeUndefined();
    }
  });

  it('no ratings, review counts, platform badges, verified claims or results', () => {
    const copy = JSON.stringify({ reviewsHero, reviewsClosing, testimonials });
    expect(copy).not.toMatch(/★|☆|\bstars?\b|rating|rated|\/\s*5\b|out of 5|reviews? count|trustpilot|google|clutch|verified|award|certified/i);
    expect(copy).not.toMatch(/\d+\s*%|[$€£]|increase|revenue|roi\b|growth of/i);
    for (const t of testimonials) expect(Object.keys(t)).not.toEqual(expect.arrayContaining(['rating']));
  });
});
