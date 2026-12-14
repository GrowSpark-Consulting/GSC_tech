import { describe, expect, it } from 'vitest';
import { isActive, isCurrent, isGroupActive, mainNav, isGroup, normalizePath } from '../../src/data/navigation';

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
  it('marks services active on a service page', () => {
    const services = mainNav.find(isGroup)!;
    expect(isGroupActive(services, '/services/logo-design')).toBe(true);
    expect(isGroupActive(services, '/reviews')).toBe(false);
  });
  it('has the 6 header items in the updated IA order', () => {
    expect(mainNav.map((i) => i.label)).toEqual(['home', 'about us', 'projects', 'services', 'reviews', 'contact']);
    const reviews = mainNav.find((i) => i.label === 'reviews')!;
    expect(isGroup(reviews)).toBe(false);
    expect('href' in reviews && reviews.href).toBe('/reviews');
  });
  it('services keeps its dropdown and reaches the /services overview first', () => {
    const services = mainNav.find(isGroup)!;
    expect(services.children[0]).toMatchObject({ label: 'All services', href: '/services' });
    expect(isGroupActive(services, '/services')).toBe(true);
  });
  it('marks the overview current only on /services itself; anchors never', () => {
    const [overview, webDesign, , photography] = mainNav.find(isGroup)!.children;
    expect(isCurrent(overview, '/services')).toBe(true);
    expect(isCurrent(overview, '/services/')).toBe(true);
    expect(isCurrent(overview, '/services/web-design')).toBe(false);
    expect(isCurrent(webDesign, '/services/web-design')).toBe(true);
    expect(isCurrent(photography, '/services/web-design')).toBe(false);
  });
});
