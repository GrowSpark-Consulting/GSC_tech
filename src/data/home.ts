/**
 * Home page content: ALL PLACEHOLDER (content decision C, 2026-12-11).
 * Structure, counts and approximate text lengths follow page-specifications.md §1 so the layout
 * matches the reference; the wording is neutral and must be replaced with real, approved content.
 * No real client names, testimonials, results or company claims.
 */

export const PLACEHOLDER = true;

export interface Project {
  slug: string;
  name: string;
  hours: string;
  industry: string[];
  type: string[];
  app: string[];
  description: string;
  /** External projects open the client site in a new tab [R: link_only]. */
  externalUrl?: string;
}

const desc =
  'Project description placeholder. Replace this text with a short summary of the project, the goals it set out to reach and the work that was delivered for it.';

export const hero = {
  titleStart: 'Hero heading',
  titleHighlight: 'placeholder',
  lead: 'Hero description placeholder. Replace with one or two sentences that introduce what the company does.',
  cta: { label: 'Ask for a quote', href: '/contactus' },
};

export const projects: Project[] = Array.from({ length: 6 }, (_, i) => ({
  slug: `project-${i + 1}`,
  name: `Project title ${i + 1}`,
  hours: '00',
  industry: ['Industry'],
  type: ['Type'],
  app: ['App', 'App'],
  description: desc,
}));

export const latestProjects = { title: 'Latest projects', allLabel: 'See all projects', allHref: '/projects' };

/** Marquee words [R structure: solid word + stroke word]. */
export const marquee = [
  { text: 'Our services', stroke: false },
  { text: 'What we do', stroke: true },
];

/** Services list rows [R: 5 rows; these are the site's service pages from the navigation]. */
export const services = [
  { n: '01', title: 'Web design', href: '/services/web-design' },
  { n: '02', title: 'Logo design', href: '/services/logo-design' },
  { n: '03', title: 'Photography', href: '/services/web-design#photography' },
  { n: '04', title: 'SEO', href: '/services/web-design#seo' },
  { n: '05', title: 'Marketing', href: '/services/web-design#marketing' },
];

export const testimonials = {
  title: 'Client testimonials',
  items: Array.from({ length: 9 }, (_, i) => ({
    quote: `Testimonial placeholder ${i + 1}. Replace with a real quote, published only with the client's written consent.${
      i % 3 === 0 ? ' Longer quotes wrap onto more lines and the card grows to fit them.' : ''
    }`,
    name: `Client name ${i + 1}`,
    role: 'Role | Company',
  })),
};

/** Client logos [R: 6]. Rendered as neutral text marks until approved logos exist. */
export const logos = Array.from({ length: 6 }, (_, i) => `Client logo ${i + 1}`);

export const featureCards = {
  titleStart: 'Feature section',
  titleHighlight: 'heading',
  note: 'Handwritten note',
  cards: [1, 2, 3].map((n) => ({
    n,
    title: `Feature title ${n}`,
    text: 'Feature description placeholder. Replace with one or two short sentences.',
  })),
};

export const estimate = {
  titleStart: 'Get an instant',
  titleStroke: 'estimate',
  button: { label: 'Get my estimate', href: '/calculator' },
  duration: '1 minute',
  text: 'Estimate description placeholder. Explain in two or three sentences what the calculator does and how long it takes.',
};

export const faq = {
  title: 'FAQ',
  intro: 'FAQ introduction placeholder. Replace with one or two sentences that invite questions.',
  items: Array.from({ length: 6 }, (_, i) => ({
    q: `Question placeholder ${i + 1}?`,
    a: `Answer placeholder ${i + 1}. Replace with the real answer to this question.`,
  })),
};
