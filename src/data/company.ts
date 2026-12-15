/**
 * Verified company information: Grow Spark Consulting.
 *
 * SOURCE OF TRUTH: the official website, https://www.growsparkconsulting.com/ (read 2026-12-14).
 * Every record below names the official page it comes from (`SOURCES`). Wording is the official
 * wording where it fits the layout; where it had to be shortened, the meaning is unchanged.
 * Nothing here is invented: no statistics, client names, certifications, partnerships, years of
 * experience or awards. The official homepage counters (which displayed 0) are deliberately not
 * reproduced.
 *
 * Exact official names are kept, including the ™ in "Grow Spark Business Transformation Framework™".
 */

export const SOURCES = {
  home: 'https://www.growsparkconsulting.com/',
  about: 'https://www.growsparkconsulting.com/about/',
  leadership: 'https://www.growsparkconsulting.com/leadership/',
  contact: 'https://www.growsparkconsulting.com/contact/',
  solutions: 'https://www.growsparkconsulting.com/solutions/',
  framework: 'https://www.growsparkconsulting.com/framework/',
  caseStudies: 'https://www.growsparkconsulting.com/case-studies/',
  industries: 'https://www.growsparkconsulting.com/industries/',
} as const;

/** Identity and positioning [home, about]. */
export const company = {
  name: 'Grow Spark Consulting',
  shortName: 'Grow Spark',
  positioning: 'Business Transformation Consulting',
  /** [about: subheading] */
  description: 'A modern AI & digital transformation consultancy, built for founders who move fast.',
  /** [home: hero tagline] */
  headline: 'Building companies that outperform their competition.',
  /** [home: stats block "Core Disciplines"] */
  disciplines: ['Strategy', 'Technology', 'Execution'],
  /** [about: mission paragraph] */
  mission:
    'Our mission is to give founders and leadership teams one accountable partner for the full path from decision to delivery: ' +
    'business strategy, AI and software engineering under a single disciplined framework, so transformation happens instead of stalling in committee.',
  /** [about: intro paragraph] */
  intro:
    'Most transformation advice stops at the strategy deck. Grow Spark stays through implementation, combining strategic clarity ' +
    'with AI, software and systems delivery, so recommendations actually ship.',
  /** [home + about: leadership summary] */
  why:
    'Grow Spark exists because too many good businesses are held back by fragmented advice, disconnected systems and strategy that never gets implemented. ' +
    'We combine strategic clarity with the technology and execution to make transformation real.',
  /** [home: footer tagline] */
  footerTagline: 'Business Transformation Consulting for ambitious founders and leadership teams.',
  source: SOURCES.about,
} as const;

/** Official contact details [contact page and site footer]. */
export const contactInfo = {
  email: { value: 'info@growsparkconsulting.com', href: 'mailto:info@growsparkconsulting.com' },
  phone: { value: '+91 63814 61106', href: 'tel:+916381461106' },
  location: { value: 'Urapakkam, Chennai — 603211, India' },
  /** Profile URLs exactly as the official Contact page and footer link them. */
  socials: {
    linkedin: 'https://www.linkedin.com/company/growsparkconsulting',
    instagram: 'https://www.instagram.com/growsparkconsulting/',
  },
  source: SOURCES.contact,
} as const;

export interface Leader {
  name: string;
  role: string;
  /** "Leads" tags as listed on the official leadership cards. */
  leads: string[];
  /** One-line focus, from the official bio (shortened where noted). */
  summary: string;
  photo: { src: string; alt: string };
}

/**
 * Leadership [leadership, home]. Portraits are the official ones, downloaded from the official site
 * (/pragadeesh.jpg, /susshinder.png, /raja.png) and resized to 720 px WebP in public/media/team/.
 * Bios are limited to what the official site states: no qualifications, experience or awards added.
 */
export const leadership: Leader[] = [
  {
    name: 'Pragadeesh',
    role: 'Founder & Growth Strategist',
    leads: ['Strategy', 'Growth', 'Founder Engagements'],
    summary: "Leads Grow Spark's overall growth methodology and founder-facing strategy work.",
    photo: { src: '/media/team/pragadeesh.webp', alt: 'Pragadeesh, Founder of Grow Spark Consulting' },
  },
  {
    name: 'Susshinder S.A.',
    role: 'Co-Founder & Chief Marketing Officer',
    leads: ['Marketing Strategy', 'Brand', 'Customer Acquisition', 'Market Research'],
    // Official bio, shortened: "...helping businesses understand their customers and communicate the real value of what they offer."
    summary: 'Helps businesses understand their customers and communicate the real value of what they offer.',
    photo: { src: '/media/team/susshinder-s-a.webp', alt: 'Susshinder S.A., Co-Founder & Chief Marketing Officer of Grow Spark Consulting' },
  },
  {
    name: 'Raja V.',
    role: 'Co-Founder, Technology & Operations',
    leads: ['Positioning', 'Systems', 'Websites', 'Automation', 'AI Tools', 'Delivery', 'Operations'],
    // Official bio is first person; restated in the third person with the same meaning.
    summary: 'Turns business decisions into something real (a website, an automation, a system, a launch) and makes sure it gets built.',
    photo: { src: '/media/team/raja-v.webp', alt: 'Raja V., Co-Founder of Grow Spark Consulting' },
  },
];

/**
 * Team members shown after the leadership on /about-us [D 2026-12-15]. Portraits for Nithisha and
 * Shaaz from the company repository GrowSpark-Consulting/grow_spark (public/nithisha.jpg, shaaz.jpg);
 * Dhatri's supplied by Grow Spark on 2026-12-15, cropped to the leaders' framing (head ≈ 44 % of the
 * width, ≈ 30 px headroom) with the white backdrop tinted to their #f0efeb. All 720 px WebP in
 * public/media/team/. That repository has no titles or bios for
 * them, so roles and focus tags are as supplied by Grow Spark on 2026-12-15, and each summary only
 * restates the role: no experience, qualifications or achievements are added.
 */
export const teamMembers: Leader[] = [
  {
    name: 'Nithisha Reddy',
    role: 'Full Stack & AI Engineer',
    leads: ['Full Stack', 'AI Engineering', 'AI / ML', 'Automation'],
    summary: 'Builds full-stack products, AI / ML solutions and automation.',
    photo: { src: '/media/team/nithisha-reddy.webp', alt: 'Nithisha Reddy, Full Stack & AI Engineer at Grow Spark Consulting' },
  },
  {
    name: 'Dhatri Patel',
    role: 'Full Stack & Mobile App Developer',
    leads: ['Full Stack', 'Mobile App Development', 'Web Development', 'SEO'],
    summary: 'Builds full-stack web and mobile apps, and looks after SEO.',
    photo: { src: '/media/team/dhatri-patel.webp', alt: 'Dhatri Patel, Full Stack & Mobile App Developer at Grow Spark Consulting' },
  },
  {
    name: 'Shaaz Alfaiz',
    role: 'Full Stack & Backend Developer',
    leads: ['Full Stack', 'Backend Development', 'SaaS Products'],
    summary: 'Builds full-stack and SaaS products, with a focus on backend development.',
    photo: { src: '/media/team/shaaz-alfaiz.webp', alt: 'Shaaz Alfaiz, Full Stack & Backend Developer at Grow Spark Consulting' },
  },
];

/** "What We Believe" [about]. */
export const principles = [
  {
    title: 'Execution Is The Strategy',
    text: "A plan that never ships isn't a strategy. We stay accountable through delivery, not just diagnosis.",
  },
  {
    title: 'Diagnose Before You Prescribe',
    text: "The right answer depends on the real constraint. We won't sell a fix before we understand the problem.",
  },
  {
    title: 'Technology Serves The Business',
    text: 'AI and software should remove friction from a clear strategy, not replace the thinking behind it.',
  },
  {
    title: 'Results Should Be Verifiable',
    text: 'Every engagement is scoped against outcomes you can check against your own numbers.',
  },
];

/** The official methodology [home, about, framework, solutions]. Keep the name exactly, with ™. */
export const framework = {
  name: 'Grow Spark Business Transformation Framework™',
  summary: 'A five-phase discipline. Every phase has defined objectives, deliverables, tools and success metrics.',
  phases: [
    { title: 'Discover', text: "Understand the business, the market and the leadership team's ambition." },
    { title: 'Diagnose', text: 'Identify the true constraints holding growth and performance back.' },
    { title: 'Design', text: 'Architect the strategy, systems and operating model to solve them.' },
    { title: 'Deploy', text: 'Implement the transformation with the team, in the business.' },
    { title: 'Drive', text: 'Sustain momentum through managed growth and continuous improvement.' },
  ],
  source: SOURCES.framework,
};

/** "Business Outcomes We Deliver" [home: The Impact]. Categories only; no figures. */
export const outcomes = [
  'Revenue Growth',
  'Operational Excellence',
  'AI Adoption',
  'Premium Brand Positioning',
  'Scalable Systems',
  'Leadership Alignment',
  'Digital Transformation',
  'Customer Experience',
  'Enterprise Value Creation',
];

/** "Three ways we create value" [home]. */
export const valueModes = [
  {
    title: 'Build',
    text: 'Launch and structure new businesses correctly from day one (operating model, first hires, go-to-market) so growth compounds instead of stalling.',
  },
  {
    title: 'Transform',
    text: 'Modernise and restructure established businesses to improve margin, resilience and competitive position.',
  },
  {
    title: 'Scale',
    text: 'Give companies the systems, AI and technology to sustain growth without breaking under it.',
  },
];

/** "Why Grow Spark" [home, about]. */
export const differentiators = [
  { title: 'Business-First Approach', text: 'We start with the business problem, not a service catalogue.' },
  { title: 'Independent Recommendations', text: 'No vendor bias. Our advice serves your outcome, not a platform sale.' },
  { title: 'A Defined Methodology', text: 'Every engagement runs through the same disciplined framework.' },
  { title: 'Long-Term Partnerships', text: 'We stay accountable through implementation, not just strategy.' },
  { title: 'Measurable Outcomes', text: 'Every engagement is scoped against outcomes you can verify.' },
  { title: 'Executive-Level Advisory', text: 'We work directly with founders and leadership teams, not delegates.' },
];

/**
 * The eight industries on the official homepage ("Sector depth, not generic playbooks").
 * This is the company's industry list. The Projects filter keeps its own, separate taxonomy.
 */
export const industries = [
  'Manufacturing',
  'Healthcare',
  'Retail',
  'Education',
  'Professional Services',
  'Technology',
  'Construction',
  'Hospitality',
];

/** "Technology & AI: Built to work inside modern AI and software stacks" [about]. */
export const technology = {
  title: 'Built to work inside modern AI and software stacks',
  items: [
    { title: 'AI Agents & Automation', text: 'Custom agents and workflow automation connected to your real systems, not generic templates.' },
    { title: 'Cloud & Enterprise Systems', text: 'Architecture, migration and CRM/ERP implementation built for reliability at scale.' },
    { title: 'Modern Software Engineering', text: 'Web, SaaS and mobile product development, engineered to be handed over and maintained.' },
    { title: 'Legacy Modernization', text: 'Turning manual, paper-based processes into connected digital workflows.' },
  ],
};

/** How published work is documented [case-studies: "We'd rather show you the method than promise you the outcome."]. */
export const documentation = {
  tagline: "We'd rather show you the method than promise you the outcome.",
  /** The structure every published case study follows. */
  structure: [
    { title: 'Problem', text: 'The real starting point of the business, before any recommendation is made.' },
    { title: 'Assessment', text: 'Research into the business, the market and the economics behind the decision.' },
    { title: 'Strategy', text: 'The specific decisions taken, and the options they were compared against.' },
    { title: 'Implementation', text: 'What was built and changed in the business, and by whom.' },
    { title: 'Outcome', text: 'The result, published with its qualifiers and the context it was measured in.' },
  ],
  /** "The Standard": what a case study needs before it is published. */
  standard: [
    'The real starting-point baseline',
    'The specific decisions taken',
    'The team who executed',
    'A verifiable number, checked against the client’s own source data before it is published',
  ],
  source: SOURCES.caseStudies,
};
