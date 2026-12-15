import { describe, expect, it } from 'vitest';
import { hasSampleReviews, initials, needsReadMore, reviews, reviewsCarousel } from '../../src/data/reviews';
import { edges, stepSize } from '../../src/scripts/reviewsCarousel';

describe('reviews carousel data', () => {
  it('has enough records to scroll on desktop (3 per view)', () => {
    expect(reviews.length).toBeGreaterThan(3);
    expect(new Set(reviews.map((r) => r.id)).size).toBe(reviews.length);
  });

  it('every record is a clearly labelled placeholder until real reviews are supplied', () => {
    for (const r of reviews) {
      expect(r.placeholder, r.id).toBe(true);
      expect(r.name).toMatch(/^Reviewer name \d+$/);
      expect(r.text).toMatch(/^Sample review text\./);
      expect(r.avatar, `${r.id}: no photographs for placeholders`).toBeUndefined();
      expect(r.source.url, `${r.id}: no link to a review that does not exist`).toBeUndefined();
    }
    expect(hasSampleReviews).toBe(true);
    expect(reviewsCarousel.sampleNotice).toMatch(/placeholder/i);
    expect(reviewsCarousel.sampleNotice).toMatch(/not real or verified/i);
  });

  it('never presents a placeholder as a verified Google review', () => {
    expect(reviewsCarousel.sourceLabel('google', true)).toBe('Google review (sample)');
    expect(JSON.stringify(reviews)).not.toMatch(/verified/i);
  });

  it('a real (non-placeholder) review must have written approval to publish', () => {
    for (const r of reviews) {
      if (!r.placeholder) expect(r.publicationApproved, `${r.id} needs publicationApproved`).toBe(true);
    }
  });

  it('ratings are whole stars from 1 to 5', () => {
    for (const r of reviews) expect([1, 2, 3, 4, 5]).toContain(r.rating);
  });

  it('builds avatar initials and decides when text needs "Read more"', () => {
    expect(initials('Reviewer name 1')).toBe('RN');
    expect(initials('  ada  ')).toBe('A');
    expect(initials('123')).toBe('?');
    expect(needsReadMore('short', 10)).toBe(false);
    expect(needsReadMore('x'.repeat(11), 10)).toBe(true);
    expect(reviews.some((r) => needsReadMore(r.text))).toBe(true);
  });
});

describe('reviews carousel controller helpers', () => {
  it('steps by one card plus the gap, never by zero', () => {
    expect(stepSize(320.4, 24)).toBe(344);
    expect(stepSize(0, 0)).toBe(1);
  });
  it('detects the start and end of the scroller with sub-pixel tolerance', () => {
    expect(edges(0, 1000, 400)).toEqual({ atStart: true, atEnd: false });
    expect(edges(1.5, 1000, 400)).toEqual({ atStart: true, atEnd: false });
    expect(edges(599, 1000, 400)).toEqual({ atStart: false, atEnd: true });
    expect(edges(300, 1000, 400)).toEqual({ atStart: false, atEnd: false });
    expect(edges(0, 400, 400)).toEqual({ atStart: true, atEnd: true });
  });
});
