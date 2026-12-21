export const reviewSchema = {
  name: 'review',
  title: 'Client Reviews',
  type: 'document',
  fields: [
    { name: 'name', title: 'Client Name', type: 'string', validation: (Rule: { required: () => unknown }) => Rule.required() },
    { name: 'date', title: 'Display Date (e.g. March 2026)', type: 'string' },
    { name: 'publishedAt', title: 'Published Date', type: 'date' },
    {
      name: 'rating',
      title: 'Star Rating (1–5)',
      type: 'number',
      initialValue: 5,
      validation: (Rule: { min: (n: number) => { max: (m: number) => unknown } }) => Rule.min(1).max(5),
    },
    { name: 'text', title: 'Review Text', type: 'text', rows: 4, validation: (Rule: { required: () => unknown }) => Rule.required() },
    {
      name: 'avatar',
      title: 'Client Avatar',
      type: 'image',
      options: { hotspot: true },
      fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }],
    },
    { name: 'sourceUrl', title: 'Google Review URL', type: 'url' },
    {
      name: 'publicationApproved',
      title: 'Client Approved for Publication',
      type: 'boolean',
      initialValue: false,
    },
  ],
};
