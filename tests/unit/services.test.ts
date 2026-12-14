import { describe, expect, it } from 'vitest';
import { process, services } from '../../src/data/services';

describe('services overview data', () => {
  it('lists the 10 official offerings in order, numbered 01–10', () => {
    expect(services.map((s) => s.title)).toEqual([
      'Business Transformation Strategy',
      'AI Agents & Automation',
      'CRM & ERP Implementation',
      'Cloud & Enterprise Systems',
      'Custom Software Development',
      'Web Development',
      'SaaS Product Development',
      'Mobile App Development',
      'Legacy Modernization',
      'Marketing Strategy & Customer Acquisition',
    ]);
    expect(services.map((s) => s.id)).toContain('ai-agents-and-automation');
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
    expect(copy).not.toMatch(/[%$€£]|certified|certification|award|partner|years of|guarantee|clients? (include|such as)/i);
  });

  it('"How we work" is the official five-phase framework, with its exact name', () => {
    expect(process.steps.map((s) => s.title)).toEqual(['Discover', 'Diagnose', 'Design', 'Deploy', 'Drive']);
    expect(process.intro).toContain('Grow Spark Business Transformation Framework™');
    expect(process.id).toBe('framework');
  });
});
