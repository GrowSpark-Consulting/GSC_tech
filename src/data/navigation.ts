/**
 * Single source for the header, mobile menu and footer, so all three stay in sync
 * (implementation-plan §3.2). Structure and labels from routes.md §1 [R].
 */

export interface NavLink {
  label: string;
  href: string;
  external?: boolean;
  /** Current only on this exact path, not on sub-paths (an overview listed beside its own children). */
  exact?: boolean;
}
export interface NavGroup {
  label: string;
  children: NavLink[];
}
export type NavItem = NavLink | NavGroup;

export const isGroup = (item: NavItem): item is NavGroup => 'children' in item;

/** Header + mobile menu: lowercase labels as on the original [R]. */
export const mainNav: NavItem[] = [
  { label: 'home', href: '/' },
  { label: 'about us', href: '/about-us' },
  { label: 'projects', href: '/projects' },
  {
    label: 'services',
    children: [
      // Overview page [D: the original has no overview; this entry lets the Services item reach /services]
      { label: 'All services', href: '/services', exact: true },
      { label: 'Web design', href: '/services/web-design' },
      { label: 'Logo design', href: '/services/logo-design' },
      { label: 'Photography', href: '/services/web-design#photography' },
    ],
  },
  { label: 'reviews', href: '/reviews' },
  { label: 'contact', href: '/contactus' },
];

/** Footer columns [R]. SEO and Marketing linked out to the original owner's services; here they
 * point to the matching sections of the web-design page [D: anchor ids are ours]. */
export const footerNav = {
  navigation: [
    { label: 'Home', href: '/' },
    { label: 'About us', href: '/about-us' },
    { label: 'Projects', href: '/projects' },
    { label: 'Reviews', href: '/reviews' },
    { label: 'Contact us', href: '/contactus' },
  ] satisfies NavLink[],
  services: [
    { label: 'Web design', href: '/services/web-design' },
    { label: 'Logo design', href: '/services/logo-design' },
    { label: 'Photography', href: '/services/web-design#photography' },
    { label: 'SEO', href: '/services/web-design#seo' },
    { label: 'Marketing', href: '/services/web-design#marketing' },
  ] satisfies NavLink[],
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

/** `aria-current` test for a link, honouring `exact`. */
export function isCurrent(link: NavLink, currentPath: string): boolean {
  if (link.href.includes('#')) return false; // in-page anchors never mark the page
  return link.exact ? normalizePath(link.href) === normalizePath(currentPath) : isActive(link.href, currentPath);
}

export function isGroupActive(group: NavGroup, currentPath: string): boolean {
  return group.children.some((c) => isActive(c.href, currentPath));
}
