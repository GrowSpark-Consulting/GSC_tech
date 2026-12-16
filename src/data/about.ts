/**
 * About page content (/about-us).
 * Authoritative content source: docs/growspark tech copy.md ("About us page (/about-us)").
 * Team leadership portraits come from src/data/company.ts.
 */
import { company, leadership, teamMembers } from './company';
import { site } from '../config/site';

export const aboutSeo = {
  title: 'About Grow Spark Tech | Website & App Developers',
  description:
    'We help small and growing businesses get online with simple, affordable websites and apps. Plain words, fixed price, on-time delivery.',
};

export const aboutHero = {
  titleStart: 'About',
  titleHighlight: 'Grow Spark Tech',
  intro:
    'We help small and growing businesses get online and grow, with websites and apps that are simple, affordable and built to bring customers.',
  story: [
    'Grow Spark Tech is the technology team of Grow Spark, a business consulting company based in Chennai, India. While helping business owners grow, we kept seeing the same problem: they had paid for websites and apps that looked fine but brought no customers, used confusing tech words, and had no one to call when something broke.',
    "So we built a team that does it differently. We start with your business goals, explain everything in plain words, give you a fixed price, and stay with you after launch. 150+ projects later, that's still how we work.",
  ],
};

export const numbersStrip = {
  title: 'By the numbers',
  items: [
    '150+ projects delivered',
    'Clients in India and abroad',
    '6 months free support on every project',
  ],
};

export const team = {
  titleStart: 'Meet',
  titleStroke: 'our team',
  intro: company.why,
  leaders: [...leadership, ...teamMembers],
  photo: {
    src: null as string | null,
    alt: 'Team photo placeholder',
  },
};

/** "What we believe" (docs/growspark tech copy.md, About us). */
export const valuesMarquee = [
  { text: 'What we believe', stroke: false },
  { text: 'What we believe', stroke: true },
];

export const values = [
  {
    n: 1,
    title: 'Business first, technology second',
    text: "If it doesn't help you get customers or save time, we won't sell it to you.",
  },
  {
    n: 2,
    title: 'Plain words, always',
    text: "You should understand exactly what you're paying for.",
  },
  {
    n: 3,
    title: 'Promises we keep',
    text: 'Fixed price, fixed delivery date, and support after launch.',
  },
  {
    n: 4,
    title: 'Honest advice',
    text: "Sometimes the right answer is the cheaper option. We'll tell you.",
  },
];

export const aboutClosingCta = {
  title: "Let's talk about your business.",
  text: "WhatsApp us, and you'll speak to a real person, not a bot.",
  buttons: [
    { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' as const },
    { label: 'Get a free quote', href: '/contactus', variant: 'outline' as const },
  ],
};
