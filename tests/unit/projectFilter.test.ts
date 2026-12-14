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

describe('placeholder project data', () => {
  it('has 14 uniquely identified placeholder records', () => {
    expect(projects).toHaveLength(14);
    expect(new Set(projects.map((p) => p.id)).size).toBe(14);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(14);
    expect(projects.every((p) => p.name.startsWith('Placeholder project '))).toBe(true);
  });

  it('uses the reference taxonomy: 4 types, 7 apps, 20 industries', () => {
    expect(PROJECT_TYPES).toHaveLength(4);
    expect(PROJECT_APPS).toHaveLength(7);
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
    expect(countTaxonomy(projects, 'type', PROJECT_TYPES)).toEqual({ Standard: 6, Custom: 5, Logo: 2, Photography: 1 });
    expect(countTaxonomy(projects, 'app', PROJECT_APPS)).toEqual({
      Website: 14, Ecommerce: 4, Blog: 5, Events: 3, Portal: 3, Jobs: 2, Appointments: 2,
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
    expect(r.map((p) => p.name)).toEqual(['Placeholder project Golf', 'Placeholder project Juliett', 'Placeholder project November']);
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
      'Placeholder project Golf', 'Placeholder project November', 'Placeholder project Bravo',
    ]);
    // Alpha: Standard; Website, Ecommerce, Blog; Food & Restaurant (no other food project)
    expect(similarProjects(projects, byName('Alpha')).map((p) => p.name)).toEqual([
      'Placeholder project Kilo', 'Placeholder project Lima', 'Placeholder project Charlie',
    ]);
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
