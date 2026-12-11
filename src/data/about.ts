/**
 * About page content (placeholders, decision C). Structure follows page-specifications.md §2;
 * the original's copy, team photo, event note and values are deliberately not reproduced.
 * Everything here is rendered with `data-placeholder` until real content is supplied.
 */
export const aboutHero = {
  titleHighlight: 'About',
  titleRest: 'us',
  intro:
    'About introduction placeholder. Replace this paragraph with the real story of the company: when and why it was founded, what it does and for whom, and who is on the team. ' +
    'Describe the backgrounds and skills the team brings, and how a project is run from the first conversation to launch, including who the client works with day to day. ' +
    'Mention the kind of clients and industries the team usually works with, and the tools or platforms it specialises in. ' +
    'Close with what makes the way the team works different. Keep it to roughly the length of this placeholder so the two columns stay balanced.',
};

export const team = {
  titleStart: 'Meet',
  titleStroke: 'our team',
  /** Handwritten note above the photo [R: shown ≥ 768 px only]. */
  note: 'Team note',
  photo: {
    /** No licensed photo yet: a neutral 3:2 placeholder is rendered instead (asset-replacement-plan §2). */
    src: null as string | null,
    alt: 'Team photo placeholder',
  },
};

export const valuesMarquee = [
  { text: 'Our values', stroke: false },
  { text: 'Our values', stroke: true },
];

export const values = [1, 2, 3].map((n) => ({
  n,
  title: `Value ${n}`,
  text: 'Value description placeholder. Replace with two or three sentences on what this value means for clients and how it shows in the work.',
}));
