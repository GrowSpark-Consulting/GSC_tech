/**
 * Single source for the header, mobile menu and footer, so all three stay in sync
 * (implementation-plan §3.2). Structure and labels from routes.md §1 [R].
 */
import { services } from './services';

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
}
export interface NavGroup {
  label: string;
  children: NavLink[];
}
/** Groups render as a click-to-open dropdown (Phase 2). No group is in use since 2026-12-14; the support is kept. */
export type NavItem = NavLink | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => 'children' in item;

/** Header + mobile menu: lowercase labels as on the original [R]. Every item is a direct link [D 2026-12-14]. */
export const mainNav: NavItem[] = [
  { label: 'home', href: '/' },
  { label: 'about us', href: '/about-us' },
  { label: 'projects', href: '/projects' },
  { label: 'services', href: '/services' },
  { label: 'reviews', href: '/reviews' },
  { label: 'contact', href: '/contactus' },
];

/** Services shown in the footer column: anchors to their cards on the /services overview. */
const footerServiceIds = [
  'business-transformation-strategy',
  'ai-agents-and-automation',
  'crm-and-erp-implementation',
  'custom-software-development',
  'marketing-strategy-and-customer-acquisition',
];

/** Footer columns [R structure]. */
export const footerNav = {
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About us', href: '/about-us' },
    { label: 'Projects', href: '/projects' },
    { label: 'Services', href: '/services' },
    { label: 'Reviews', href: '/reviews' },
    { label: 'Contact us', href: '/contactus' },
  ] satisfies NavLink[],
  services: footerServiceIds.map((id) => {
    const s = services.find((x) => x.id === id);
    if (!s) throw new Error(`footerNav: unknown service id "${id}"`);
    return { label: s.title, href: `/services#${s.id}` };
  }) satisfies NavLink[],
};

/** Normalise "/about-us/" and "/about-us.html" to "/about-us". */
export function normalizePath(path: string): string {
  const p = path.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/** Active when the path equals the link, or is below it (never for "/" except itself). */
export function isActive(href: string, currentPath: string): boolean {
  const target = normalizePath(href.split('#')[0]);
  const current = normalizePath(currentPath);
  if (target === '/') return current === '/';
  return current === target || current.startsWith(`${target}/`);
}

export function isGroupActive(group: NavGroup, currentPath: string): boolean {
  return group.children.some((c) => isActive(c.href, currentPath));
}
