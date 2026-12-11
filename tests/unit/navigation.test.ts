import { describe, expect, it } from 'vitest';
import { isActive, isGroupActive, mainNav, isGroup, normalizePath } from '../../src/data/navigation';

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
    expect(isGroupActive(services, '/tools')).toBe(false);
  });
  it('has the 7 header items of the original, in order [R]', () => {
    expect(mainNav.map((i) => i.label)).toEqual(['home', 'about us', 'projects', 'services', 'calculator', 'tools', 'contact']);
  });
});
