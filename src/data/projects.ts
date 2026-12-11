/**
 * Projects listing data: ALL 14 RECORDS ARE PLACEHOLDERS (decision 2026-12-11).
 * Names, hours and descriptions are neutral stand-ins; replace them with real, approved projects.
 * Every card built from these records is rendered with `data-placeholder`.
 *
 * Taxonomy labels follow the reference filter (research: interactions.md §5.3; the 20 industry
 * labels were read from the reference /projects page because the research capture was truncated).
 * Counts are NEVER copied from the reference: they are calculated from these records at build time
 * (see `countTaxonomy` in src/scripts/projectFilter.ts).
 * Deviation: the reference spells "Cars & Vehicules"; the label here is corrected to "Cars & Vehicles".
 */
import type { Project } from './home';

export const PLACEHOLDER = true;

export const PROJECT_TYPES = ['Standard', 'Custom', 'Logo', 'Photography'] as const;
export const PROJECT_APPS = ['Website', 'Ecommerce', 'Blog', 'Events', 'Portal', 'Jobs', 'Appointments'] as const;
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
  title: 'Dive into our',
  titleHighlight: 'projects',
  intro:
    'Projects introduction placeholder. Replace with one or two sentences that introduce the portfolio and the kind of work it shows.',
  allLabel: 'All projects',
  searchLabel: 'Search a project',
  searchPlaceholder: 'e.g. alpha',
  pageSize: 6,
  emptyTitle: 'No project found',
  resetLabel: 'Reset filters',
  /** Detail pages are a separate task: until they exist, cards carry no link (no broken URLs). */
  cardCta: 'Case study coming soon',
};

const NAMES = [
  'Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf',
  'Hotel', 'India', 'Juliett', 'Kilo', 'Lima', 'Mike', 'November',
];

/** [type, apps, industries] per placeholder, chosen so every taxonomy value has at least one project. */
const TAGS: [ProjectType, ProjectApp[], ProjectIndustry[]][] = [
  ['Standard', ['Website', 'Ecommerce', 'Blog'], ['Food & Restaurant']],
  ['Custom', ['Website', 'Ecommerce'], ['Apparel', 'Jewel Design']],
  ['Standard', ['Website', 'Appointments'], ['Health & Medical']],
  ['Custom', ['Website', 'Blog', 'Events'], ['Art', 'Leisure & Events']],
  ['Standard', ['Website', 'Jobs'], ['Construction', 'Real Estate']],
  ['Logo', ['Website'], ['Business']],
  ['Custom', ['Website', 'Ecommerce', 'Portal'], ['Manufacturing', 'Furniture Design']],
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

export const projects: ProjectRecord[] = NAMES.map((n, i) => {
  const [type, app, industry] = TAGS[i];
  const num = String(i + 1).padStart(2, '0');
  return {
    id: `placeholder-${num}`,
    slug: `placeholder-project-${n.toLowerCase()}`,
    name: `Placeholder project ${n}`,
    hours: '00',
    type: [type],
    app,
    industry,
    description: desc,
  };
});
