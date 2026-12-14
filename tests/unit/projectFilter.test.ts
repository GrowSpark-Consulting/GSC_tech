import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EMPTY_FILTERS,
  countTaxonomy,
  debounce,
  filterProjects,
  isFiltered,
  keepLast,
  normalize,
  paginate,
  similarProjects,
  suggest,
} from '../../src/scripts/projectFilter';
import { PROJECT_APPS, PROJECT_INDUSTRIES, PROJECT_TYPES, caseStudyPlaceholder, projects } from '../../src/data/projects';

describe('project data', () => {
  it('has 14 uniquely identified records', () => {
    expect(projects).toHaveLength(14);
    expect(new Set(projects.map((p) => p.id)).size).toBe(14);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(14);
  });

  it('lists the two official case studies first; every other record is a labelled placeholder', () => {
    const verified = projects.filter((p) => !p.placeholder);
    expect(verified.map((p) => p.slug)).toEqual(['cloud-kitchen', 'water-manufacturer']);
    expect(projects.slice(0, 2)).toEqual(verified);
    for (const p of verified) {
      expect(p.caseStudy?.source?.href).toBe(`https://www.growsparkconsulting.com/case-studies/${p.slug}/`);
      expect(p.caseStudy?.placeholder).toBeUndefined();
      expect(p.hours).toBeUndefined(); // the official case studies publish no hours
    }
    for (const p of projects.filter((x) => x.placeholder)) expect(p.name).toMatch(/^Placeholder project /);
    // The illustrative "Founder Dependency" case is not presented as a client engagement
    expect(projects.some((p) => /founder/i.test(p.slug + p.name))).toBe(false);
  });

  it('keeps the qualifiers of the official results', () => {
    const [kitchen, water] = projects;
    const text = (p: typeof kitchen) => JSON.stringify(p.caseStudy) + p.description + (p.timeline ?? '');
    expect(text(kitchen)).toMatch(/assumptions tested/);
    expect(text(kitchen)).toMatch(/reported/);
    expect(text(kitchen)).toMatch(/not published/);
    expect(text(water)).toMatch(/approximate/i);
    expect(text(water)).not.toMatch(/guarantee/i);
  });

  it('uses its own filter taxonomy: 5 types, 8 apps, 20 industries', () => {
    expect(PROJECT_TYPES).toHaveLength(5);
    expect(PROJECT_APPS).toHaveLength(8);
    expect(PROJECT_INDUSTRIES).toHaveLength(20);
    expect(new Set(PROJECT_INDUSTRIES).size).toBe(20);
  });

  it('only uses known taxonomy values and gives every value at least one project', () => {
    for (const [key, values] of [['type', PROJECT_TYPES], ['app', PROJECT_APPS], ['industry', PROJECT_INDUSTRIES]] as const) {
      const used = new Set(projects.flatMap((p) => p[key] as readonly string[]));
      for (const v of used) expect(values).toContain(v);
      const counts = countTaxonomy(projects, key, values);
      expect(Object.values(counts).every((n) => n >= 1)).toBe(true);
    }
  });

  it('calculates counts from the records (not the reference)', () => {
    expect(countTaxonomy(projects, 'type', PROJECT_TYPES)).toEqual({
      'Strategy & Transformation': 2, Standard: 5, Custom: 4, Logo: 2, Photography: 1,
    });
    expect(countTaxonomy(projects, 'app', PROJECT_APPS)).toEqual({
      Website: 12, Ecommerce: 2, Blog: 4, Events: 3, Portal: 3, Jobs: 2, Appointments: 2, 'Ordering Platform': 1,
    });
    const industry = countTaxonomy(projects, 'industry', PROJECT_INDUSTRIES);
    expect(Object.values(industry).reduce((a, b) => a + b, 0)).toBe(20);
  });
});

describe('filterProjects', () => {
  it('returns everything with no filters, in data order', () => {
    expect(filterProjects(projects, EMPTY_FILTERS).map((p) => p.id)).toEqual(projects.map((p) => p.id));
  });

  it('combines taxonomies with AND', () => {
    const r = filterProjects(projects, { ...EMPTY_FILTERS, type: 'Custom', app: 'Portal' });
    expect(r.map((p) => p.name)).toEqual(['Placeholder project Bravo', 'Placeholder project Juliett', 'Placeholder project November']);
    const r2 = filterProjects(projects, { ...EMPTY_FILTERS, type: 'Custom', app: 'Portal', industry: 'Science' });
    expect(r2.map((p) => p.name)).toEqual(['Placeholder project November']);
  });

  it('applies the search term together with the filters', () => {
    expect(filterProjects(projects, { ...EMPTY_FILTERS, search: 'li' }).map((p) => p.name)).toEqual([
      'Placeholder project Charlie', 'Placeholder project Juliett', 'Placeholder project Lima',
    ]);
    expect(filterProjects(projects, { ...EMPTY_FILTERS, type: 'Standard', search: 'li' }).map((p) => p.name)).toEqual([
      'Placeholder project Charlie', 'Placeholder project Lima',
    ]);
  });

  it('returns nothing for impossible combinations', () => {
    expect(filterProjects(projects, { ...EMPTY_FILTERS, type: 'Logo', app: 'Ecommerce' })).toEqual([]);
    expect(filterProjects(projects, { ...EMPTY_FILTERS, search: 'zzz' })).toEqual([]);
  });
});

describe('search helpers', () => {
  it('normalizes case, accents and whitespace', () => {
    expect(normalize('  CAFÉ   Crème ')).toBe('cafe creme');
  });

  it('suggests up to 5 matches within the active filters, none for an empty term', () => {
    expect(suggest(projects, EMPTY_FILTERS, '   ')).toEqual([]);
    expect(suggest(projects, EMPTY_FILTERS, 'placeholder')).toHaveLength(5);
    expect(suggest(projects, { ...EMPTY_FILTERS, type: 'Logo' }, 'placeholder').map((p) => p.name)).toEqual([
      'Placeholder project Foxtrot', 'Placeholder project Mike',
    ]);
  });

  it('isFiltered ignores a whitespace-only search', () => {
    expect(isFiltered(EMPTY_FILTERS)).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTERS, search: '  ' })).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTERS, app: 'Blog' })).toBe(true);
  });
});

describe('paginate', () => {
  it('pages 14 results as 6 → 12 → 14', () => {
    expect(paginate(14, 1, 6)).toEqual({ shown: 6, remaining: 8 });
    expect(paginate(14, 2, 6)).toEqual({ shown: 12, remaining: 2 });
    expect(paginate(14, 3, 6)).toEqual({ shown: 14, remaining: 0 });
    expect(paginate(0, 1, 6)).toEqual({ shown: 0, remaining: 0 });
  });
});

describe('keepLast', () => {
  it('drops a result that resolves after a newer call', async () => {
    const applied: string[] = [];
    const run = keepLast(
      (term: string, ms: number) => new Promise<string>((r) => setTimeout(() => r(term), ms)),
      (v) => applied.push(v),
    );
    const slow = run('old', 30);
    const fast = run('new', 5);
    expect(await Promise.all([slow, fast])).toEqual([false, true]);
    expect(applied).toEqual(['new']);
  });
});

describe('debounce', () => {
  afterEach(() => vi.useRealTimers());
  it('runs once with the last arguments after the wait; cancel drops it', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = debounce(fn, 400);
    d('a'); d('ab'); d('abc');
    vi.advanceTimersByTime(399);
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('abc');
    d('x'); d.cancel();
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe('similarProjects', () => {
  const byName = (n: string) => projects.find((p) => p.name === `Placeholder project ${n}`)!;

  it('returns 3 other projects for every project, never itself', () => {
    for (const p of projects) {
      const r = similarProjects(projects, p);
      expect(r).toHaveLength(3);
      expect(r.map((x) => x.id)).not.toContain(p.id);
      expect(new Set(r.map((x) => x.id)).size).toBe(3);
    }
  });

  it('ranks shared industry, then same type, then shared apps; ties keep data order', () => {
    // Juliett: Custom; Website, Portal, Jobs; Technology & Gaming, Software
    expect(similarProjects(projects, byName('Juliett')).map((p) => p.name)).toEqual([
      'Placeholder project Bravo', 'Placeholder project November', 'Placeholder project Delta',
    ]);
    // The two case studies share their type, so each is the other's first similar project
    const bySlug = (s: string) => projects.find((p) => p.slug === s)!;
    expect(similarProjects(projects, bySlug('cloud-kitchen'))[0].slug).toBe('water-manufacturer');
    expect(similarProjects(projects, bySlug('water-manufacturer'))[0].slug).toBe('cloud-kitchen');
  });
});

describe('detail data', () => {
  it('numbers projects 1–14 for the /projects/<n> redirects and has no live-site URLs yet', () => {
    expect(projects.map((p) => p.number)).toEqual(Array.from({ length: 14 }, (_, i) => i + 1));
    expect(projects.every((p) => p.websiteUrl === undefined)).toBe(true);
  });

  it('case-study placeholder follows the reference structure', () => {
    const kinds = caseStudyPlaceholder.blocks.map((b) => (b.kind === 'image' ? `image:${b.layout}` : b.kind));
    expect(kinds).toEqual([
      'image:single', 'mission', 'image:single', 'text', 'image:triple', 'text',
      'image:single', 'text', 'image:single', 'text', 'image:single',
    ]);
    expect(caseStudyPlaceholder.blocks.flatMap((b) => (b.kind === 'text' ? [b.n] : []))).toEqual(['01', '02', '03', '04']);
  });
});
