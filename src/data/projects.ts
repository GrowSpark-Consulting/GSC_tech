/**
 * Projects listing data.
 *
 * VERIFIED RECORDS (2): the two engagements published as case studies on the official website,
 * https://www.growsparkconsulting.com/case-studies/ (read 2026-12-14):
 * - Cloud Kitchen (Food & Beverage): /case-studies/cloud-kitchen/
 * - Water Manufacturer (Manufacturing & Distribution): /case-studies/water-manufacturer/
 * Their copy is a faithful summary of the official pages, with every qualifier kept ("reported",
 * "approximate", "under the assumptions tested"). No client names, logos or screenshots exist, so
 * none are shown; their images stay neutral placeholders.
 *
 * NOT PUBLISHED: the official "Founder Dependency" case study is labelled "Illustrative case study ...
 * not a claim about an actual client", so it is not presented as an engagement here. The brief's
 * "E-commerce & D2C" (women's fashion) case does not exist on the official site: the only related
 * material is the white paper "Revenue Without Profit" (/rnd/revenue-without-profit/), which has no
 * client engagement, so no project record was created for it.
 *
 * PLACEHOLDER RECORDS (12): neutral stand-ins named "Placeholder project <name>", flagged
 * `placeholder: true` and rendered with `data-placeholder`. They are layout samples, not client work.
 *
 * Taxonomy: this is the Projects filter's own taxonomy, kept separate from the company's official
 * industry list (src/data/company.ts `industries`). It started from the reference filter (4 types,
 * 7 apps, 20 industries) and gained one type and one app for the verified records.
 * Counts are NEVER copied from anywhere: they are calculated from these records at build time.
 * Deviation: the reference spells "Cars & Vehicules"; the label here is corrected to "Cars & Vehicles".
 */
import type { Project } from './home';
import { site } from '../config/site';

export const PROJECT_TYPES = ['Strategy & Transformation', 'Standard', 'Custom', 'Logo', 'Photography'] as const;
export const PROJECT_APPS = ['Website', 'Ecommerce', 'Blog', 'Events', 'Portal', 'Jobs', 'Appointments', 'Ordering Platform'] as const;
export const PROJECT_INDUSTRIES = [
  'Art',
  'Food & Restaurant',
  'Education',
  'Business',
  'Health & Medical',
  'Sport & Fitness',
  'Construction',
  'Manufacturing',
  'Energy',
  'Apparel',
  'Travel & Tourism',
  'Jewel Design',
  'Furniture Design',
  'Technology & Gaming',
  'Cars & Vehicles',
  'Real Estate',
  'Non-Profit',
  'Science',
  'Software',
  'Leisure & Events',
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type ProjectApp = (typeof PROJECT_APPS)[number];
export type ProjectIndustry = (typeof PROJECT_INDUSTRIES)[number];

/** A listing record. Structurally compatible with the home `Project`, so ProjectCard renders both. */
export interface ProjectRecord extends Project {
  id: string;
  /** Short numeric id: `/projects/<number>` redirects to `/projects/<slug>` [R: `/projects/32` → `/projects/lago-32`]. */
  number: number;
  /** The client's live site ("Visit website" button). Placeholders have none, so the button isn't rendered. */
  websiteUrl?: string;
  /** The project's own case study; until one is supplied the shared placeholder is shown. */
  caseStudy?: CaseStudy;
  /** false only for records backed by an official case study (see the header). */
  placeholder: boolean;
  type: ProjectType[];
  app: ProjectApp[];
  industry: ProjectIndustry[];
}

/** Taxonomy keys used by the filter, in the order the filter bar shows them [R]. */
export const TAXONOMIES = [
  { key: 'type', label: 'Type of project', values: PROJECT_TYPES, color: 'lavender' },
  { key: 'app', label: 'App used', values: PROJECT_APPS, color: 'mint' },
  { key: 'industry', label: 'Industries', values: PROJECT_INDUSTRIES, color: 'lime' },
] as const;

export type TaxonomyKey = (typeof TAXONOMIES)[number]['key'];

export const projectsPage = {
  seo: {
    title: 'Our Work: Websites, Apps & Online Stores',
    description:
      "See websites, mobile apps and online stores we've built for 150+ businesses in India and around the world.",
  },
  title: 'Our Work: Websites, Apps and Online Stores',
  titleHighlight: "We've Built",
  intro: '150+ projects for businesses in India and around the world. Here are a few.',
  closingCta: {
    title: 'Your business could be our next success story.',
    text: 'Tell us what you need on WhatsApp.',
    buttons: [
      { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' as const },
      { label: 'Get a free quote', href: '/contactus', variant: 'outline' as const },
    ],
  },
  allLabel: 'All projects',
  searchLabel: 'Search a project',
  searchPlaceholder: 'e.g. kitchen',
  pageSize: 6,
  emptyTitle: 'No project found',
  resetLabel: 'Reset filters',
};

/** Placeholder names. "Alpha" and "Golf" were retired when the verified records took their places. */
const NAMES = [
  'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot',
  'Hotel', 'India', 'Juliett', 'Kilo', 'Lima', 'Mike', 'November',
];

/** [type, apps, industries] per placeholder, chosen so every taxonomy value has at least one project. */
const TAGS: [ProjectType, ProjectApp[], ProjectIndustry[]][] = [
  ['Custom', ['Website', 'Ecommerce', 'Portal'], ['Apparel', 'Jewel Design', 'Furniture Design']],
  ['Standard', ['Website', 'Appointments'], ['Health & Medical']],
  ['Custom', ['Website', 'Blog', 'Events'], ['Art', 'Leisure & Events']],
  ['Standard', ['Website', 'Jobs'], ['Construction', 'Real Estate']],
  ['Logo', ['Website'], ['Business']],
  ['Standard', ['Website', 'Events', 'Appointments'], ['Travel & Tourism']],
  ['Photography', ['Website', 'Blog'], ['Sport & Fitness']],
  ['Custom', ['Website', 'Portal', 'Jobs'], ['Technology & Gaming', 'Software']],
  ['Standard', ['Website', 'Ecommerce'], ['Cars & Vehicles']],
  ['Standard', ['Website', 'Blog', 'Events'], ['Education', 'Non-Profit']],
  ['Logo', ['Website'], ['Energy']],
  ['Custom', ['Website', 'Portal', 'Blog'], ['Science']],
];

const desc =
  'Project description placeholder. Replace this text with a short summary of the project, the goals it set out to reach and the work that was delivered for it.';

const placeholders: Omit<ProjectRecord, 'number'>[] = NAMES.map((n, i) => {
  const [type, app, industry] = TAGS[i];
  return {
    id: `placeholder-${n.toLowerCase()}`,
    slug: `placeholder-project-${n.toLowerCase()}`,
    name: `Placeholder project ${n}`,
    hours: '00',
    type: [type],
    app,
    industry,
    description: desc,
    placeholder: true,
  };
});

/** Verified records first, then the placeholders; `number` drives the /projects/<n> redirects. */
export const projects: ProjectRecord[] = [...verifiedProjects(), ...placeholders].map((p, i) => ({ ...p, number: i + 1 }));

/**
 * Project detail page (page-specifications.md §4), structured like the reference case study:
 * cover image → "Our mission" → four numbered sections, each introduced by an image (the second by a
 * three-image row) → closing image → "Similar projects".
 * THE CASE-STUDY BODY IS ONE SHARED PLACEHOLDER (implementation-plan.md: "project case-study bodies
 * other than the lago structure" ship as a clearly marked placeholder). The reference's copy and
 * screenshots are not reproduced. Images are neutral generated blocks until real ones are supplied.
 */
export const projectDetail = {
  backLabel: 'Back to all projects',
  labels: { app: 'Apps', industry: 'Industry', type: 'Type of project', hours: 'Hours spent', timeline: 'Timeline' },
  hoursUnit: 'hours',
  visitLabel: 'Visit website',
  similarTitle: 'Similar projects',
  similarCount: 3,
  imageAlt: 'Project image placeholder',
  sourceLabel: 'Source',
};

export type CaseBlock =
  | { kind: 'image'; layout: 'single' | 'triple' }
  | { kind: 'mission' }
  | { kind: 'text'; n: string; title: string; text: string };

export interface CaseStudy {
  missionTitle: string;
  mission: string[];
  blocks: CaseBlock[];
  /** true for the shared placeholder body (rendered with data-placeholder). */
  placeholder?: boolean;
  /** The official page this case study summarises. */
  source?: { label: string; href: string };
}

const sectionText =
  'Case study section placeholder. Replace with two or three sentences on one decision in this project: the problem it addressed and the result for the client.';

export const caseStudyPlaceholder: CaseStudy = {
  placeholder: true,
  missionTitle: 'Our mission',
  mission: [
    'Mission placeholder. Replace with a paragraph on what the client needed from the website: who it is for, what visitors should be able to do, and what the project set out to change.',
    'Second mission paragraph placeholder. Replace with why the chosen platform and approach fit the client, and how the team can manage and grow the site after launch.',
  ],
  blocks: [
    { kind: 'image', layout: 'single' }, // cover
    { kind: 'mission' },
    { kind: 'image', layout: 'single' },
    { kind: 'text', n: '01', title: 'Section title placeholder', text: sectionText },
    { kind: 'image', layout: 'triple' },
    { kind: 'text', n: '02', title: 'Section title placeholder', text: sectionText },
    { kind: 'image', layout: 'single' },
    { kind: 'text', n: '03', title: 'Section title placeholder', text: sectionText },
    { kind: 'image', layout: 'single' },
    { kind: 'text', n: '04', title: 'Section title placeholder', text: sectionText },
    { kind: 'image', layout: 'single' },
  ],
};

/** Per-project body: the project's own case study, or the shared placeholder. */
export function caseStudyFor(project: ProjectRecord): CaseStudy {
  return project.caseStudy ?? caseStudyPlaceholder;
}

/**
 * The two verified engagements, summarised from the official case studies (sources in each record).
 * The structure follows the official documentation format: Problem → Assessment → Strategy →
 * Implementation → Outcome. Images remain neutral placeholders: no screenshots or logos exist.
 * Defined as a function so `projects` above can list them first while this block sits at the end.
 */
function verifiedProjects(): Omit<ProjectRecord, 'number'>[] {
  return [
    {
      id: 'case-cloud-kitchen',
      slug: 'cloud-kitchen',
      name: 'Building a Scalable Cloud-Kitchen Business',
      timeline: '3 locations in 8 months (reported)',
      type: ['Strategy & Transformation'],
      app: [],
      industry: ['Food & Restaurant'],
      description:
        'A founder about to build a restaurant. Under the assumptions tested the projected payback exceeded six years, so the analysis supported a cloud-kitchen model instead.',
      placeholder: false,
      caseStudy: {
        missionTitle: 'The problem',
        mission: [
          'A founder was preparing to open a traditional, physical restaurant. Before the capital was committed, the plan went through a pre-investment review.',
          'Under the original model and the assumptions tested, the analysis projected a payback period of more than six years. The risk sat in the business model and the concentration of capital, not in the restaurant idea itself. (The figure comes from the financial model used in that analysis; it is not a general restaurant payback period.)',
        ],
        blocks: [
          { kind: 'mission' },
          {
            kind: 'text',
            n: '01',
            title: 'Assessment',
            text: 'A pre-investment audit of the target area, the competition, the investment and operating structure, and the modelled economics: capital committed, fixed costs, the revenue needed and the payback period.',
          },
          {
            kind: 'text',
            n: '02',
            title: 'Strategy',
            text: 'A cloud-kitchen model was proposed and compared side by side with the traditional restaurant. The founder chose the cloud kitchen.',
          },
          {
            kind: 'text',
            n: '03',
            title: 'Implementation',
            text: 'Grow Spark helped establish the first cloud-kitchen operation and the foundation for expansion, following a launch, validate, optimise, measure, replicate and expand sequence.',
          },
          {
            kind: 'text',
            n: '04',
            title: 'Outcome',
            text: 'Eight months after the strategy shift, the business reported a footprint of three cloud-kitchen locations. Revenue, profit and capital figures are not published: the official case study says they will be, once verified and approved by the client.',
          },
        ],
        source: { label: 'Official case study: Cloud Kitchen', href: 'https://www.growsparkconsulting.com/case-studies/cloud-kitchen/' },
      },
    },
    {
      id: 'case-water-manufacturer',
      slug: 'water-manufacturer',
      name: "Rebuilding a Water Manufacturer's Route to Market",
      timeline: '4-month implementation',
      type: ['Strategy & Transformation'],
      app: ['Ordering Platform'],
      industry: ['Manufacturing'],
      description:
        'A packaged drinking water manufacturer whose problem was not production but the route to market. Distribution was redesigned around direct ordering and delivery.',
      placeholder: false,
      caseStudy: {
        missionTitle: 'The problem',
        mission: [
          "A district-wide packaged drinking water manufacturer had a working factory, machinery, staff and distribution. The problem wasn't production. It was the route to market.",
          'Its products were sold at low prices and resold by others at much higher ones, which left the business with an approximate operating margin of 3–5% and little control over its own customers.',
        ],
        blocks: [
          { kind: 'mission' },
          {
            kind: 'text',
            n: '01',
            title: 'Assessment',
            text: "A business, market and competition audit, backed by field research rather than desk research alone. The diagnosis: the business didn't have a production problem; it had a distribution and value-capture problem.",
          },
          {
            kind: 'text',
            n: '02',
            title: 'Strategy',
            text: 'Give the business greater control over the customer relationship and the last mile, instead of depending on resellers.',
          },
          {
            kind: 'text',
            n: '03',
            title: 'Implementation',
            text: 'Over four months: a customer ordering platform, a delivery agent application with OTP-authenticated delivery, an order-to-confirmation distribution system, dashboards for orders, demand and delivery, and locality-based customer acquisition.',
          },
          {
            kind: 'text',
            n: '04',
            title: 'Outcome',
            text: 'About six months after implementation, the official case study reports an approximate margin of 20%, against approximately 3–5% before. The factory was not made more efficient and the product did not change.',
          },
        ],
        source: { label: 'Official case study: Water Manufacturer', href: 'https://www.growsparkconsulting.com/case-studies/water-manufacturer/' },
      },
    },
  ];
}
