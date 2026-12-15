/**
 * Home page content.
 *
 * Every statement comes from the official website (src/data/company.ts, which names each source
 * page). No statistics: the official homepage counters (which displayed 0) are not reproduced.
 * The former placeholder testimonials and client logos were removed: no approved testimonials or
 * client logos exist. Projects come from src/data/projects.ts (verified case studies first).
 */
import { company, differentiators, framework, industries as companyIndustries, outcomes as companyOutcomes, valueModes } from './company';
import { projects as allProjects } from './projects';
import { services as allServices } from './services';

export interface Project {
  slug: string;
  name: string;
  /** Placeholder records only ("00"). Verified case studies publish no hours. */
  hours?: string;
  /** Short, qualified timeline from the official case study, shown instead of hours. */
  timeline?: string;
  /** Layout sample, not client work: rendered with data-placeholder. */
  placeholder?: boolean;
  industry: string[];
  type: string[];
  app: string[];
  description: string;
  /** External projects open the client site in a new tab [R: link_only]. */
  externalUrl?: string;
}

export const hero = {
  /** Official homepage tagline; the squiggle sits under the last word. */
  titleStart: 'Building companies that outperform their',
  titleHighlight: 'competition.',
  lead: 'Business strategy, AI, software and execution for founders and leadership teams.',
  cta: { label: 'Request Business Assessment', href: '/contactus' },
};

/** Verified case studies first, then labelled placeholders (src/data/projects.ts). */
export const projects = allProjects;

export const latestProjects = { title: 'Latest projects', allLabel: 'See all projects', allHref: '/projects' };

/** Marquee words [R structure: solid word + stroke word]. "What We Do" is the official heading. */
export const marquee = [
  { text: 'Our services', stroke: false },
  { text: 'What we do', stroke: true },
];

/** Official "What We Do" line, shown above the services rows. */
export const servicesIntro = 'AI automation, custom software, and full-stack digital delivery.';

/** Five services rows, each linking to its card on /services. */
const homeServiceIds = [
  'business-transformation-strategy',
  'ai-agents-and-automation',
  'crm-and-erp-implementation',
  'custom-software-development',
  'marketing-strategy-and-customer-acquisition',
];
export const services = homeServiceIds.map((id, i) => {
  const s = allServices.find((x) => x.id === id);
  if (!s) throw new Error(`home: unknown service id "${id}"`);
  return { n: String(i + 1).padStart(2, '0'), title: s.title, href: `/services#${s.id}` };
});

/** "The Impact: Business Outcomes We Deliver" (official categories, no figures). */
export const outcomes = {
  label: 'The impact',
  title: 'Business outcomes we deliver',
  items: companyOutcomes,
};

/** "Sector depth, not generic playbooks": the eight official industries. */
export const industries = {
  title: 'Sector depth, not generic playbooks',
  items: companyIndustries,
};

/** "Three ways we create value": Build / Transform / Scale. */
export const featureCards = {
  titleStart: 'Three ways we',
  titleHighlight: 'create value',
  /** The three core disciplines [home]. */
  note: company.disciplines.join(' · '),
  cards: valueModes.map((v, i) => ({ n: i + 1, title: v.title, text: v.text })),
};

/** Methodology panel (in the former "instant estimate" slot, whose /calculator target never existed). */
export const methodology = {
  titleStart: 'Our',
  titleStroke: 'methodology',
  button: { label: 'Explore the framework', href: '/services#framework' },
  icon: 'layers' as const,
  duration: 'Five phases',
  text: `The ${framework.name}: ${framework.phases.map((p) => p.title).join(', ').replace(/, ([^,]*)$/, ' and $1')}. ${framework.summary.replace(/^A five-phase discipline\. /, '')}`,
};

/** "Why Grow Spark", in the accordion slot the placeholder FAQ used. */
export const why = {
  title: 'Why Grow Spark',
  intro: 'Why leadership teams choose to work with us.',
  items: differentiators.map((d) => ({ q: d.title, a: d.text })),
};

/**
 * Home contact section, between the hero and Latest projects [D 2026-12-15]. Reuses the /contactus
 * form (compact variant). Delivery is not connected yet (site.contactForm.enabled), so the notices
 * say plainly that nothing is sent and point to the contact page and the footer's email and phone.
 */
export const homeContact = {
  id: 'home-contact-title',
  title: 'Request a business assessment',
  /** Adapted from the official Contact subheading (src/data/contact.ts contactHero.intro). */
  intro:
    'Tell us about your business, the challenge you are trying to solve and where you are today, and we will use it to prepare for our first conversation.',
  submitLabel: 'Request Business Assessment',
  pendingNotice:
    'Preview form: online sending is not connected yet, so this form cannot deliver messages. You can check your details here; to reach us now, use the email or phone number in the footer, or the contact page.',
  notConfigured:
    'Your request has not been sent. Online sending is not connected yet. Please use the email or phone number in the footer, or the contact page.',
  failed: 'Your request could not be sent. Please try again, or use the email or phone number in the footer.',
};
