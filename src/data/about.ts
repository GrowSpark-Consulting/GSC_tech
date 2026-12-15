/**
 * About page content (/about-us). Structure follows page-specifications.md §2; every statement comes
 * from the official website via src/data/company.ts (sources named there: /about/, /leadership/).
 *
 * Team: the three leaders and their official portraits. No group team photo has been supplied, so
 * the former 3:2 group-photo placeholder is no longer rendered; `team.photo` is kept for when one is.
 */
import { company, framework, leadership, principles, teamMembers, technology as companyTechnology } from './company';

export const aboutHero = {
  titleHighlight: 'About',
  titleRest: 'us',
  /** Official About subheading, intro and mission, in that order. */
  intro: `${company.name}: ${company.description.charAt(0).toLowerCase()}${company.description.slice(1)} ${company.intro} ${company.mission}`,
};

export const team = {
  titleStart: 'Meet',
  titleStroke: 'our team',
  /** Official leadership summary [home + about]. */
  intro: company.why,
  /** The three leaders first, then the team members [D 2026-12-15]. */
  leaders: [...leadership, ...teamMembers],
  /** Group team photo: none supplied (asset-replacement-plan §2). Not rendered while null. */
  photo: {
    src: null as string | null,
    alt: 'Team photo placeholder',
  },
};

/** "What We Believe" [about]. */
export const valuesMarquee = [
  { text: 'What we believe', stroke: false },
  { text: 'What we believe', stroke: true },
];

export const values = principles.map((p, i) => ({ n: i + 1, title: p.title, text: p.text }));

/** "Technology & AI" [about], in the pastel step-card layout. */
export const technology = {
  section: 'technology',
  ariaId: 'technology-title',
  titleStart: 'Technology',
  titleStroke: '&\u00A0AI', // non-breaking: "& AI" wraps as one unit
  intro: `${companyTechnology.title}.`,
  steps: companyTechnology.items.map((t, i) => ({ n: i + 1, title: t.title, text: t.text })),
};

/** Methodology panel, linking to the framework on /services. */
export const methodology = {
  titleStart: 'Our',
  titleStroke: 'methodology',
  button: { label: 'Explore the framework', href: '/services#framework' },
  icon: 'layers' as const,
  duration: 'Five phases',
  text: `The ${framework.name}: ${framework.phases.map((p) => p.title).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Every phase has defined objectives, deliverables, tools and success metrics.`,
};
