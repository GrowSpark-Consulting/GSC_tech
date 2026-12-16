import { describe, expect, it } from 'vitest';
import { includedWithEveryProject, serviceDetails, services, servicesFaq } from '../../src/data/services';

describe('services hub and detail data', () => {
  it('lists the 4 core services in order, numbered 01–04', () => {
    expect(services.map((s) => s.title)).toEqual([
      'Website Development',
      'Ecommerce Development',
      'Mobile App Development',
      'Web Application Development',
    ]);
    expect(services.map((s) => s.id)).toEqual([
      'website-development',
      'ecommerce-development',
      'mobile-app-development',
      'web-app-development',
    ]);
    expect(services.map((s) => s.n)).toEqual(['01', '02', '03', '04']);
    expect(services.map((s) => s.href)).toEqual([
      '/services/website-development',
      '/services/ecommerce-development',
      '/services/mobile-app-development',
      '/services/web-app-development',
    ]);
  });

  it('gives every service a starting price, description, tags and CTA', () => {
    for (const s of services) {
      expect(s.category).toMatch(/^From ₹/);
      expect(s.description.length).toBeGreaterThan(30);
      expect(s.tags.length).toBeGreaterThanOrEqual(4);
      expect(s.ctaLabel.length).toBeGreaterThan(0);
    }
  });

  it('includes the 6 project guarantees and 4 hub FAQs', () => {
    expect(includedWithEveryProject.items).toHaveLength(6);
    expect(servicesFaq.items).toHaveLength(4);
  });

  it('provides a complete detail page record for every service slug', () => {
    expect(serviceDetails.map((d) => d.slug).sort()).toEqual(services.map((s) => s.id).sort());
    for (const d of serviceDetails) {
      expect(d.seo.title.length).toBeLessThanOrEqual(60);
      expect(d.seo.description.length).toBeLessThanOrEqual(160);
      expect(d.whatYouGet.items.length).toBeGreaterThanOrEqual(6);
      expect(d.pricingAndTimeline).toHaveLength(2);
      expect(d.faq.items.length).toBeGreaterThanOrEqual(4);
    }
  });
});
