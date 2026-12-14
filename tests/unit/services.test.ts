import { describe, expect, it } from 'vitest';
import { process, services } from '../../src/data/services';

describe('services overview data', () => {
  it('lists the 10 requested categories in order, numbered 01–10', () => {
    expect(services.map((s) => s.title)).toEqual([
      'Website Design',
      'Web Development',
      'CRM Development',
      'ERP Solutions',
      'SaaS Product Development',
      'Mobile App Development',
      'Custom Software Development',
      'AI Integration and Automation',
      'SEO and Search Optimization',
      'Digital Marketing',
    ]);
    expect(services.map((s) => s.id)).toContain('ai-integration-and-automation');
    expect(new Set(services.map((s) => s.id)).size).toBe(10);
    expect(services.map((s) => s.n)).toEqual(['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
  });

  it('gives every service a category, a concise description and 1–3 tags', () => {
    for (const s of services) {
      expect(s.category.length).toBeGreaterThan(0);
      expect(s.description.length).toBeGreaterThan(60);
      expect(s.description.length).toBeLessThanOrEqual(170);
      expect(s.tags.length).toBeGreaterThanOrEqual(1);
      expect(s.tags.length).toBeLessThanOrEqual(3);
    }
  });

  it('makes no unverifiable claims (numbers, percentages, prices, years, certifications)', () => {
    const copy = [
      ...services.flatMap((s) => [s.description, ...s.tags]),
      ...process.steps.map((s) => s.text),
      process.intro,
    ].join(' ');
    expect(copy).not.toMatch(/\d/);
    expect(copy).not.toMatch(/[%$€£]|certified|award|partner|years of|clients? (include|such as)/i);
  });

  it('has the four proposed process steps', () => {
    expect(process.steps.map((s) => s.title)).toEqual(['Understand', 'Plan', 'Build', 'Launch and Improve']);
  });
});
