/**
 * Reviews carousel content: the single source for <ReviewsCarousel /> (Home, Services, Projects,
 * About; not Contact). The standalone /reviews page was removed on 2026-12-15 and now redirects to /.
 *
 * ALL RECORDS BELOW ARE SAMPLE PLACEHOLDERS for layout only. No genuine reviews have been supplied.
 * - Names are visibly generic ("Reviewer name 1"), avatars are initials, not photographs.
 * - Each card shows a "Sample" label, and the section states that the reviews are placeholders.
 * - The source line reads "Google review (sample)": nothing claims a verified Google review.
 * - Ratings are placeholder values, rendered as stars plus "Sample rating" text for screen readers.
 *
 * To publish real reviews: replace the records with the reviewer's own wording, set
 * `placeholder: false` and `publicationApproved: true` (written consent to publish name, date,
 * rating and text), and set `source.url` to the public review. A unit test refuses
 * non-placeholder records without that approval. Once every record is real, the section's sample
 * notice disappears on its own (`hasSampleReviews`).
 */

export interface ReviewImage {
  /** Path under /public. Use only images the reviewer supplied or approved. */
  src: string;
  alt: string;
}

export interface Review {
  id: string;
  name: string;
  /** Display date, e.g. "March 2026". Placeholders use a visible "Date" label. */
  date: string;
  /** Machine-readable date for <time datetime>, ISO 8601. Omit for placeholders. */
  datetime?: string;
  /** 1–5, whole stars. */
  rating: 1 | 2 | 3 | 4 | 5;
  /** The reviewer's own words. No quotation marks: the card is the quote. */
  text: string;
  avatar?: ReviewImage;
  source: {
    platform: 'google';
    /** Link to the public review. Only set for genuine, approved reviews. */
    url?: string;
  };
  /** true for layout-testing records: renders a visible "Sample" label and data-placeholder. */
  placeholder: boolean;
  /** The reviewer gave written consent to publish. Required when placeholder is false. */
  publicationApproved?: boolean;
}

export const reviewsCarousel = {
  eyebrow: 'Client reviews',
  title: 'What clients',
  titleStroke: 'say',
  /** Shown while any placeholder record remains. */
  sampleNotice: 'Sample reviews for layout preview only. These are placeholders, not real or verified client reviews.',
  sampleLabel: 'Sample',
  sampleDescription: 'Sample review for layout preview, not real client feedback.',
  sourceLabel: (platform: Review['source']['platform'], placeholder: boolean) =>
    `${platform === 'google' ? 'Google review' : 'Review'}${placeholder ? ' (sample)' : ''}`,
  readMore: 'Read more',
  readLess: 'Show less',
  prevLabel: 'Previous reviews',
  nextLabel: 'Next reviews',
  /** Characters shown before "Read more" appears (the card also clamps visually to 5 lines). */
  previewChars: 180,
};

const sampleText = [
  'Sample review text. This placeholder shows how a short client review sits inside the card, so spacing and line length can be checked before genuine reviews are added.',
  'Sample review text. A longer placeholder to preview the "Read more" behaviour. Real client feedback will replace this paragraph once a reviewer has approved publishing their words. Until then this text exists only to test the layout, the line clamp and the expanded state of the card on every screen size.',
  'Sample review text. Placeholder content describing an engagement in general terms, used only to preview the card design.',
  'Sample review text. Another longer placeholder for testing. It runs past the preview length on purpose, so the card shows a "Read more" control that expands the full text in place and collapses it again, without moving the other cards in the carousel.',
  'Sample review text. Placeholder used to check how cards of different lengths line up side by side.',
  'Sample review text. This placeholder will be replaced with an approved review. It is here so the carousel has enough cards to scroll on large screens.',
];

/** Sample placeholders only (see the header). */
export const reviews: Review[] = sampleText.map((text, i) => ({
  id: `sample-${i + 1}`,
  name: `Reviewer name ${i + 1}`,
  date: 'Review date',
  rating: 5,
  text,
  source: { platform: 'google' },
  placeholder: true,
}));

export const hasSampleReviews = reviews.some((r) => r.placeholder);

/** Two-letter initials for the avatar placeholder. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter((w) => /^[A-Za-z]/.test(w));
  return words.map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '?';
}

/** True when the text is long enough to need a "Read more" control. */
export function needsReadMore(text: string, limit = reviewsCarousel.previewChars): boolean {
  return text.trim().length > limit;
}
