import { describe, expect, it } from 'vitest';
import { footerNav, isActive, isGroupActive, mainNav, isGroup, normalizePath, type NavGroup } from '../../src/data/navigation';
import { services } from '../../src/data/services';

describe('navigation', () => {
  it('normalises paths', () => {
    expect(normalizePath('/about-us/')).toBe('/about-us');
    expect(normalizePath('/about-us.html')).toBe('/about-us');
    expect(normalizePath('/index.html')).toBe('/');
    expect(normalizePath('')).toBe('/');
  });
  it('matches the home link only on the home page', () => {
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/', '/projects')).toBe(false);
  });
  it('matches sub-paths but not prefixes of other words', () => {
    expect(isActive('/projects', '/projects/lago-32')).toBe(true);
    expect(isActive('/projects', '/projects-old')).toBe(false);
  });
  it('marks services active on the overview and below it', () => {
    expect(isActive('/services', '/services')).toBe(true);
    expect(isActive('/services', '/services/web-design')).toBe(true);
    expect(isActive('/services', '/reviews')).toBe(false);
  });
  it('dormant group support still works (no group is in use)', () => {
    const group: NavGroup = { label: 'g', children: [{ label: 'a', href: '/a' }] };
    expect(isGroupActive(group, '/a/b')).toBe(true);
    expect(isGroupActive(group, '/b')).toBe(false);
  });
  it('has the 5 header items in order: home, services, projects, about, contact (no reviews, no blog)', () => {
    expect(mainNav.map((i) => i.label)).toEqual(['home', 'services', 'projects', 'about us', 'contact']);
    expect(mainNav.map((i) => ('href' in i ? i.href : ''))).toEqual(['/', '/services', '/projects', '/about-us', '/contactus']);
    const hrefs = [...mainNav, ...footerNav.navigation].map((l) => ('href' in l ? l.href : ''));
    expect(hrefs.filter((h) => h.startsWith('/reviews'))).toEqual([]);
  });
  it('every header item is a direct link; services goes to /services', () => {
    expect(mainNav.some(isGroup)).toBe(false);
    expect(mainNav.find((i) => i.label === 'services')).toEqual({ label: 'services', href: '/services' });
  });
  it('has no calculator or tools link anywhere in the shell', () => {
    const all = [...mainNav, ...footerNav.navigation, ...footerNav.services].map((l) => ('href' in l ? l.href : ''));
    expect(all.filter((h) => /calculator|tools/.test(h))).toEqual([]);
  });
  it('footer navigation mirrors the header order, then adds Blog (footer only)', () => {
    expect(footerNav.navigation.map((l) => l.href)).toEqual([...mainNav.map((l) => ('href' in l ? l.href : '')), '/blog']);
    expect(footerNav.navigation.map((l) => l.label)).toEqual(['Home', 'Services', 'Projects', 'About us', 'Contact us', 'Blog']);
    expect(mainNav.some((l) => 'href' in l && l.href === '/blog')).toBe(false);
  });
  it('footer services point at existing cards on /services', () => {
    expect(footerNav.services.map((l) => l.label)).toEqual([
      'Business Transformation Strategy', 'AI Agents & Automation', 'CRM & ERP Implementation',
      'Custom Software Development', 'Marketing Strategy & Customer Acquisition',
    ]);
    const ids = new Set(services.map((s) => s.id));
    expect(footerNav.services).toHaveLength(5);
    for (const l of footerNav.services) {
      const [path, hash] = l.href.split('#');
      expect(path).toBe('/services');
      expect(ids.has(hash)).toBe(true);
    }
  });
});
