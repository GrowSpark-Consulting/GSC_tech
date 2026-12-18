/**
 * Projects listing data: the 12 Grow Spark Consulting projects supplied for the portfolio (2026-12-18;
 * Nenjam Matrimony added third, after Chelliah Website).
 * Display names of the three CRMs were set by the client: Sales & Marketing CRM, HR & People CRM,
 * Project Management CRM (originally Sales n CRM, HR n People, Project Management App).
 * Copy is used exactly as supplied. Nothing else is claimed: no dates, hours, metrics, technologies or
 * testimonials. Live URLs and home-page screenshots (public/media/projects, as supplied by the client)
 * were supplied for BoutiqueWare, Chelliah Website, McCarthy Website and McCarthy Tech (2026-12-18), plus a
 * screenshot (no URL) for Sales & Marketing CRM, HR & People CRM, Project Management CRM, DreamFit,
 * mbiz.online and Spark Agent. Where the brief gave only a minimal description
 * (mbiz.online, Water Vita) the record stays minimal. HR & People CRM is shown as a platform foundation
 * in development ("timeline: In development"), with no claims of finished HR modules.
 * The other projects keep the shared, labelled image placeholder until screenshots are supplied.
 *
 * Taxonomy (the filter's own, separate from src/data/company.ts `industries`):
 * - type ("Type of project") = the project's category, as supplied;
 * - app (shown as "Tags") = the project's tags, as supplied;
 * - industry = only where the description states it (tailoring/boutique → Apparel); otherwise empty.
 * Counts are NEVER copied from anywhere: they are calculated from these records at build time.
 * Deviation: the reference spells "Cars & Vehicules"; the label here is corrected to "Cars & Vehicles".
 */
import type { Project } from './home';
import { site } from '../config/site';

export const PROJECT_TYPES = [
  'Corporate Website',
  'Technology Platform',
  'Business Software',
  'HR & People Platform',
  'Business Management Software',
  'SaaS Website',
  'Business Platform',
  'AI & Automation',
  'Business Website / Platform',
  'Matrimony App / Mobile Application',
] as const;
/** The supplied project tags, in first-use order. Stored under the filter's `app` key, labelled "Tags". */
export const PROJECT_APPS = [
  'Corporate', 'Web Design', 'Responsive', 'Technology', 'Software', 'Web', 'CRM', 'Sales Automation', 'Analytics',
  'HR Tech', 'Platform Architecture', 'Project Management', 'Workflow', 'SaaS', 'CMS', 'SEO', 'Business Management',
  'Tailoring', 'Operations', 'Landing Page', 'Pricing', 'Business Platform', 'AI', 'WhatsApp', 'Automation',
  'Business', 'Digital Solutions', 'Matrimony', 'Flutter', 'Mobile App', 'Membership', 'Razorpay', 'Agent Portal',
] as const;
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
  /** The client's live site ("Visit website" button on the detail page); omitted when none was supplied. */
  websiteUrl?: string;
  /** The project's own case study; until one is supplied the shared placeholder is shown. */
  caseStudy?: CaseStudy;
  /** true only for layout samples; every current record is a real project (false). */
  placeholder: boolean;
  type: ProjectType[];
  app: ProjectApp[];
  industry: ProjectIndustry[];
}

/** Taxonomy keys used by the filter, in the order the filter bar shows them [R]. */
export const TAXONOMIES = [
  { key: 'type', label: 'Type of project', values: PROJECT_TYPES, color: 'lavender' },
  { key: 'app', label: 'Tags', values: PROJECT_APPS, color: 'mint' },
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
  searchPlaceholder: 'e.g. CRM',
  pageSize: 6,
  emptyTitle: 'No project found',
  resetLabel: 'Reset filters',
};

/** `number` drives the /projects/<n> redirects. */
export const projects: ProjectRecord[] = portfolioProjects().map((p, i) => ({ ...p, number: i + 1 }));

/**
 * Project detail page (page-specifications.md §4). The shared placeholder body below is structured like the reference case study:
 * cover image → "Our mission" → four numbered sections, each introduced by an image (the second by a
 * three-image row) → closing image → "Similar projects".
 * THE CASE-STUDY BODY IS ONE SHARED PLACEHOLDER (implementation-plan.md: "project case-study bodies
 * other than the lago structure" ship as a clearly marked placeholder). The reference's copy and
 * screenshots are not reproduced. Images are neutral generated blocks until real ones are supplied.
 */
export const projectDetail = {
  backLabel: 'Back to all projects',
  labels: { app: 'Tags', industry: 'Industry', type: 'Type of project', hours: 'Hours spent', timeline: 'Timeline' },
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

/** The 12 portfolio projects, in display order (BoutiqueWare, Chelliah, McCarthy Website and the three CRMs lead). Defined as a function so `projects` can list them above. */
function portfolioProjects(): Omit<ProjectRecord, 'number'>[] {
  // Detail body: one labelled image placeholder (the screenshot slot). There is no case-study copy,
  // so none is shown: the hero and tag strip carry the supplied text.
  const screenshotSlot: CaseStudy = { placeholder: true, missionTitle: '', mission: [], blocks: [{ kind: 'image', layout: 'single' }] };
  const shot = (slug: string, name: string, height = 607, focus?: string, width = 1352) => ({
    src: `/media/projects/${slug}.webp`,
    alt: `${name} home page screenshot`,
    width,
    height,
    ...(focus ? { focus } : {}),
  });
  const record = (
    slug: string,
    name: string,
    type: ProjectType,
    app: ProjectApp[],
    description: string,
    extra: Partial<Omit<ProjectRecord, 'number'>> = {},
  ): Omit<ProjectRecord, 'number'> => ({
    id: `project-${slug}`,
    slug,
    name,
    type: [type],
    app,
    industry: [],
    description,
    placeholder: false,
    // With a real screenshot the body is no longer a placeholder
    caseStudy: extra.image ? { ...screenshotSlot, placeholder: false } : screenshotSlot,
    ...extra,
  });
  return [
    record('boutiqueware', 'BoutiqueWare', 'SaaS Website', ['SaaS', 'Landing Page', 'Pricing'],
      'A product landing page for a boutique and tailoring management platform, presenting the product and its subscription pricing options.',
      { industry: ['Apparel'], websiteUrl: 'https://boutiqueware.in', image: shot('boutiqueware', 'BoutiqueWare', 710, undefined, 1263) }),
    record('chelliah-website', 'Chelliah Website', 'Corporate Website', ['Corporate', 'CMS', 'SEO'],
      'A professional corporate website for an industrial services company, featuring service pages, project showcases, CMS-powered content and enquiry functionality.',
      { websiteUrl: 'https://www.chelliahenterprises.in/', image: shot('chelliah-website', 'Chelliah Enterprises', 744, undefined, 1322) }),
    // Scope as verified by the client. Some agent/referral flows were tested with mocks, so the
    // status note says so; no live payments, production deployment, users or results are claimed.
    record('nenjam-matrimony', 'Nenjam Matrimony', 'Matrimony App / Mobile Application',
      ['Matrimony', 'Flutter', 'Mobile App', 'Membership', 'Razorpay', 'Agent Portal'],
      'A matrimony platform designed to help users discover potential life partners, with membership features and an agent referral programme. The project includes a Flutter mobile application and a companion Agent Portal for managing referrals and agent activities.',
      {
        // Two phone screenshots supplied by the client, framed side by side on a 16:9 background
        image: { ...shot('nenjam-matrimony', 'Nenjam Matrimony', 900, undefined, 1600), alt: 'Nenjam Matrimony app: Discover and Matches screens' },
        caseStudy: {
          placeholder: false,
          missionTitle: 'Project scope',
          mission: [
            'A Flutter-based matrimony mobile application with membership plans and a subscription purchase flow. Payments are integrated with Razorpay through razorpay_flutter for Android and iOS; the web platform displays membership pricing, and native payment checkout is not available on web.',
            'An agent programme with referral codes and referral tracking, managed through a separate Agent Portal built with React, TypeScript and Vite. The portal covers OTP login, agent application and status, a dashboard, referral balance, joined members, earnings, payouts and help.',
            'Status: some agent and referral flows have been tested with mock data.',
          ],
          blocks: [{ kind: 'image', layout: 'single' }, { kind: 'mission' }],
        },
      }),
    record('mccarthy-website', 'McCarthy Website', 'Corporate Website', ['Corporate', 'Web Design', 'Responsive'],
      'A modern corporate website focused on brand presentation, responsive layouts, accessible navigation and engaging digital experiences.',
      { websiteUrl: 'https://mccarthy-ai.vercel.app/', image: shot('mccarthy-website', 'McCarthy', 711, undefined, 1264) }),
    record('sales-marketing-crm', 'Sales & Marketing CRM', 'Business Software', ['CRM', 'Sales Automation', 'Analytics'],
      'An end-to-end sales management platform for handling leads, contacts, companies, deals, activities, quotations and sales reporting.',
      { image: shot('sales-marketing-crm', 'Sales & Marketing CRM', 720, undefined, 1280) }),
    record('hr-people-crm', 'HR & People CRM', 'HR & People Platform', ['HR Tech', 'Platform Architecture'],
      'A modular HR platform foundation designed to support people operations through a structured web application, API and database architecture.',
      { timeline: 'In development', image: shot('hr-people-crm', 'HR & People CRM', 768, undefined, 1366) }),
    record('project-management-crm', 'Project Management CRM', 'Business Software', ['Project Management', 'Workflow', 'SaaS'],
      'A multi-portal project management platform connecting managers, employees and clients through projects, tasks, workflows, timesheets and approvals.',
      { image: shot('project-management-crm', 'Project Management CRM', 900, undefined, 1600) }),
    record('mccarthy-tech', 'McCarthy Tech', 'Technology Platform', ['Technology', 'Software', 'Web'],
      'A technology-focused digital project developed to support business requirements through modern software architecture and user-focused experiences.',
      { websiteUrl: 'https://mccarthytech.vercel.app/', image: shot('mccarthy-tech', 'McCarthy Digital', 362, 'center top', 643) }),
    record('dreamfit', 'DreamFit', 'Business Management Software', ['Business Management', 'Tailoring', 'Operations'],
      'A tailoring and boutique management application supporting customer orders, measurements, production workflows, staff coordination and payment tracking.',
      { industry: ['Apparel'], image: shot('dreamfit', 'DreamFit', 890, undefined, 1582) }),
    record('mbiz-online', 'mbiz.online', 'Business Platform', ['Business Platform'], 'A business-focused digital project.',
      { image: shot('mbiz-online', 'mbiz.online', 663, undefined, 1178) }),
    record('spark-agent', 'Spark Agent', 'AI & Automation', ['AI', 'WhatsApp', 'Automation'],
      'An AI-powered WhatsApp business assistant for customer enquiries, lead qualification, appointment bookings, reminders and human handoff.',
      { image: shot('spark-agent', 'Spark Agent', 944, undefined, 1678) }),
    record('water-vita', 'Water Vita', 'Business Website / Platform', ['Business', 'Digital Solutions'], 'A digital project for Water Vita.'),
  ];
}
