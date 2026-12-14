/**
 * Services overview page content (/services).
 *
 * The reference site has no services overview page (page-specifications.md lists only the
 * web-design and logo-design detail pages), so this page's layout is our own proposal [D].
 *
 * The ten categories are the requested service structure, not verified company capabilities.
 * Every description, tag and process step below is placeholder copy and is rendered with
 * `data-placeholder` until the real content is supplied. No clients, results, statistics,
 * certifications, pricing or partnerships are stated or implied.
 */

export interface Service {
  /** Two-digit display number, "01"–"10". */
  n: string;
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
  intro:
    'From the first website to the systems that run day-to-day operations, we design, build and improve digital products for growing businesses. ' +
    'Explore the services below to see where we can help.',
};

export const servicesOverview = {
  titleStart: 'What we',
  titleStroke: 'do',
};

const list: Omit<Service, 'n'>[] = [
  {
    title: 'Website Design',
    category: 'Design',
    description:
      'Structure, page layouts and a visual identity that carries across every screen, prepared in detail so development can start without guesswork.',
    tags: ['UX & UI', 'Responsive layouts', 'Design systems'],
  },
  {
    title: 'Web Development',
    category: 'Build',
    description:
      'Front-end and back-end development that turns approved designs into fast, accessible websites and web applications your team can update.',
    tags: ['Front end', 'Back end', 'Content management'],
  },
  {
    title: 'CRM Development',
    category: 'Business systems',
    description:
      'Customer relationship tools shaped around how your team sells and supports: contacts, pipelines, follow-ups and reporting in one place.',
    tags: ['Pipelines', 'Integrations', 'Reporting'],
  },
  {
    title: 'ERP Solutions',
    category: 'Business systems',
    description:
      'Setup and extension of business systems that connect sales, inventory, purchasing and accounting, so operational data has a single source.',
    tags: ['Implementation', 'Custom modules', 'Data migration'],
  },
  {
    title: 'SaaS Product Development',
    category: 'Product',
    description:
      'Web products taken from a first version to a growing platform, with user accounts, subscriptions and an architecture planned for change.',
    tags: ['MVP', 'Multi-tenant', 'Subscriptions'],
  },
  {
    title: 'Mobile App Development',
    category: 'Product',
    description:
      'Apps for iOS and Android that feel consistent with your web presence, from the first prototype through to store release and updates.',
    tags: ['iOS', 'Android', 'Cross-platform'],
  },
  {
    title: 'Custom Software Development',
    category: 'Build',
    description:
      'Software for the processes that off-the-shelf tools do not cover: internal tools, customer portals, integrations and automated paperwork.',
    tags: ['Internal tools', 'APIs', 'Integrations'],
  },
  {
    title: 'AI Integration and Automation',
    category: 'Intelligence',
    description:
      'Practical use of AI inside existing workflows: assistants, document processing and automations that remove repetitive steps, with people kept in control.',
    tags: ['AI assistants', 'Workflow automation', 'Document processing'],
  },
  {
    title: 'SEO and Search Optimization',
    category: 'Growth',
    description:
      'Technical and on-page improvements that help search engines understand your site: structure, performance, metadata and content guidance.',
    tags: ['Technical SEO', 'On-page', 'Content'],
  },
  {
    title: 'Digital Marketing',
    category: 'Growth',
    description:
      'Campaign planning and delivery across search, social and email, with measurement set up so decisions follow what the data shows.',
    tags: ['Campaigns', 'Social media', 'Analytics'],
  },
];

export const services: Service[] = list.map((s, i) => ({ n: String(i + 1).padStart(2, '0'), ...s }));

/** "How we work": proposed website copy, not a formally established company process. */
export const process = {
  titleStart: 'How we',
  titleStroke: 'work',
  intro:
    'A straightforward way of working, from the first conversation to launch and the improvements that follow.',
  steps: [
    {
      n: 1,
      title: 'Understand',
      text: 'We learn about your business, your users and the problem to solve, and agree on what a good outcome looks like.',
    },
    {
      n: 2,
      title: 'Plan',
      text: 'Scope, priorities, timeline and technical approach are set out in a plan you can review before anything is built.',
    },
    {
      n: 3,
      title: 'Build',
      text: 'Design and development happen in short iterations, with regular check-ins so you can see progress and give feedback.',
    },
    {
      n: 4,
      title: 'Launch and Improve',
      text: 'After launch we monitor, fix and refine, then plan the next improvements based on how the product is used.',
    },
  ],
};

/**
 * Closing CTA. The contact page (/contactus) is not built yet, so the page links to it only when
 * that route exists (see src/pages/services.astro) and otherwise falls back to /projects.
 */
export const servicesCta = {
  titleStart: 'Have a project',
  titleStroke: 'in mind?',
  text: 'Tell us what you are working on and where you need help. We will get back to you to talk through the options and the next steps.',
  contact: { label: 'Discuss your project', href: '/contactus' },
  fallback: { label: 'See our projects', href: '/projects' },
  fallbackNote: 'Contact page coming soon',
};
