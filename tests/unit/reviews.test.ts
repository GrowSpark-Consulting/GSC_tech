import { describe, expect, it } from 'vitest';
import {
  featuredTestimonial, gridTestimonials, relatedLink, reviewsCases, reviewsClosing, reviewsHero, reviewsMethod, reviewsStandard,
  testimonials, type Testimonial,
} from '../../src/data/reviews';

const sample: Testimonial = {
  id: 'probe', name: 'Client name', role: 'Role', company: 'Company name', quote: 'Placeholder', placeholder: true,
};

describe('reviews data', () => {
  it('publishes no testimonials: none have been supplied or approved', () => {
    expect(testimonials).toEqual([]);
    expect(featuredTestimonial).toBeUndefined();
    expect(gridTestimonials).toEqual([]);
  });

  it('documents work with the official structure: Problem → Assessment → Strategy → Implementation → Outcome', () => {
    expect(reviewsMethod.steps.map((s) => s.title)).toEqual(['Problem', 'Assessment', 'Strategy', 'Implementation', 'Outcome']);
    expect(reviewsStandard.items).toHaveLength(4);
    expect(reviewsCases.official.href).toBe('https://www.growsparkconsulting.com/case-studies/');
  });

  it('related links resolve to existing services and projects, and drop missing ones', () => {
    expect(relatedLink({ ...sample, related: { kind: 'service', id: 'web-development' } })?.href).toBe('/services#web-development');
    expect(relatedLink({ ...sample, related: { kind: 'project', slug: 'cloud-kitchen' } })?.href).toBe('/projects/cloud-kitchen');
    expect(relatedLink({ ...sample, related: { kind: 'service', id: 'calculator' } })).toBeUndefined();
  });

  it('a real (non-placeholder) testimonial must have written approval to publish', () => {
    for (const t of testimonials) {
      if (!t.placeholder) expect(t.publicationApproved, `${t.id} needs publicationApproved`).toBe(true);
    }
  });

  it('no ratings, review counts, platform badges, verified claims, quotes or results', () => {
    const copy = JSON.stringify({ reviewsHero, reviewsClosing, reviewsMethod, reviewsStandard, testimonials });
    expect(copy).not.toMatch(/★|☆|\bstars?\b|rating|rated|\/\s*5\b|out of 5|reviews? count|trustpilot|google|clutch|award|certified/i);
    expect(copy).not.toMatch(/\d+\s*%|[$€£]|increase|roi\b|growth of/i);
  });
});
