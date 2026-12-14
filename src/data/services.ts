/**
 * Services overview page content (/services).
 *
 * The reference site has no services overview page, so this page's layout is our own proposal [D].
 *
 * CONTENT: the ten categories and their descriptions follow the official website
 * (https://www.growsparkconsulting.com/about/ "Technology & AI", /solutions/, /leadership/ and the
 * leadership "Leads" tags). Descriptions explain the business problem each service addresses.
 * No clients, results, statistics, certifications, pricing, vendor or technology partnerships
 * are stated or implied. "How we work" is the official Grow Spark Business Transformation Framework™.
 */
import { framework, SOURCES } from './company';

export interface Service {
  /** Two-digit display number, "01"–"10". */
  n: string;
  /** Anchor id of the card on /services, derived from the title (e.g. "website-design"). */
  id: string;
  title: string;
  /** Short grouping label shown above the title. */
  category: string;
  description: string;
  /** Focus areas (generic capabilities, no vendor or technology partnerships). */
  tags: string[];
}

export const servicesHero = {
  titleHighlight: 'Services',
  titleRest: 'built around your business',
  /** First sentence: official /solutions/ subheading. */
  intro:
    'The right solution starts with your situation, not our service list. ' +
    'We diagnose the business constraint first, then connect strategy with the technology and implementation to solve it.',
  source: SOURCES.solutions,
};

export const servicesOverview = {
  titleStart: 'What we',
  titleStroke: 'do',
};

const list: Omit<Service, 'n' | 'id'>[] = [
  {
    title: 'Business Transformation Strategy',
    category: 'Strategy',
    description:
      'For businesses where growth has stalled or profit lags revenue: we find the real constraint first, then design the strategy and operating model to fix it.',
    tags: ['Diagnosis', 'Growth strategy', 'Operating model'],
  },
  {
    title: 'AI Agents & Automation',
    category: 'AI & automation',
    description:
      'Custom agents and workflow automation connected to your real systems, not generic templates, to take repetitive work out of daily operations.',
    tags: ['AI agents', 'Workflow automation', 'AI strategy'],
  },
  {
    title: 'CRM & ERP Implementation',
    category: 'Enterprise systems',
    description:
      'For teams whose customer, sales and operational data sits in disconnected tools: CRM and ERP set up so the business runs from one system.',
    tags: ['CRM', 'ERP', 'Implementation'],
  },
  {
    title: 'Cloud & Enterprise Systems',
    category: 'Enterprise systems',
    description:
      'Cloud architecture and migration for systems that need to stay reliable as the business grows, planned around how operations actually work.',
    tags: ['Cloud architecture', 'Migration', 'Reliability'],
  },
  {
    title: 'Custom Software Development',
    category: 'Product engineering',
    description:
      'Software for the processes that off-the-shelf tools do not cover, engineered to be handed over to your team and maintained.',
    tags: ['Internal tools', 'Integrations', 'Handover'],
  },
  {
    title: 'Web Development',
    category: 'Product engineering',
    description:
      'Websites and web applications that carry your positioning and connect to the systems behind them, built to be maintained after launch.',
    tags: ['Websites', 'Web applications', 'Positioning'],
  },
  {
    title: 'SaaS Product Development',
    category: 'Product engineering',
    description:
      'SaaS products taken from a first version to a platform that can grow, engineered to be handed over and maintained.',
    tags: ['First version', 'Product architecture'],
  },
  {
    title: 'Mobile App Development',
    category: 'Product engineering',
    description:
      'Mobile apps for customers, field teams and delivery staff, connected to the same systems as the rest of the business.',
    tags: ['Customer apps', 'Field and delivery apps'],
  },
  {
    title: 'Legacy Modernization',
    category: 'Modernisation',
    description:
      'Turning manual, paper-based processes into connected digital workflows, so information is no longer re-entered, chased or lost between teams.',
    tags: ['Process digitisation', 'Workflow design'],
  },
  {
    title: 'Marketing Strategy & Customer Acquisition',
    category: 'Growth',
    description:
      'Marketing strategy, brand and customer acquisition grounded in market research, so the business reaches the customers it is built for.',
    tags: ['Marketing strategy', 'Brand', 'Customer acquisition'],
  },
];

const slugify = (t: string) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const services: Service[] = list.map((s, i) => ({ n: String(i + 1).padStart(2, '0'), id: slugify(s.title), ...s }));

/**
 * "How we work": the official Grow Spark Business Transformation Framework™ (five phases).
 * The section carries the anchor `#framework`, which the Home methodology panel links to.
 */
export const process = {
  id: 'framework',
  titleStart: 'How we',
  titleStroke: 'work',
  intro: `The ${framework.name}. ${framework.summary}`,
  steps: framework.phases.map((p, i) => ({ n: i + 1, title: p.title, text: p.text })),
  source: framework.source,
};
