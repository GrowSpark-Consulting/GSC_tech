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

const NAMES = [
  'BoutiqueWare', 'Chelliah Website', 'Nenjam Matrimony', 'McCarthy Website', 'Sales & Marketing CRM', 'HR & People CRM', 'Project Management CRM',
  'McCarthy Tech', 'DreamFit', 'mbiz.online', 'Spark Agent', 'Water Vita',
];
const names = (list: { name: string }[]) => list.map((p) => p.name);

describe('project data', () => {
  it('has exactly the 12 supplied projects, in display order, uniquely identified', () => {
    expect(names(projects)).toEqual(NAMES);
    expect(new Set(projects.map((p) => p.id)).size).toBe(12);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(12);
  });

  it('has no placeholders, removed case studies, hours or invented case-study copy', () => {
    for (const p of projects) {
      expect(p.placeholder).toBe(false);
      expect(p.externalUrl).toBeUndefined(); // cards always open the detail page
      expect(p.hours).toBeUndefined();
      expect(p.caseStudy?.source).toBeUndefined();
      if (p.slug === 'nenjam-matrimony') continue; // has a verified scope section (tested below)
      // Detail body: only the screenshot slot
      expect(p.caseStudy?.blocks).toEqual([{ kind: 'image', layout: 'single' }]);
      expect(p.caseStudy?.mission).toEqual([]);
    }
    expect(projects.some((p) => /cloud-kitchen|water-manufacturer|placeholder/.test(p.slug))).toBe(false);
  });

  it('Nenjam Matrimony: supplied copy, screenshot, verified scope and an honest status; no URL or results', () => {
    const p = projects.find((x) => x.slug === 'nenjam-matrimony')!;
    expect(projects.indexOf(p)).toBe(2);
    expect(p.type).toEqual(['Matrimony App / Mobile Application']);
    expect(p.app).toEqual(['Matrimony', 'Flutter', 'Mobile App', 'Membership', 'Razorpay', 'Agent Portal']);
    expect(p.websiteUrl).toBeUndefined();
    expect(p.image?.src).toBe('/media/projects/nenjam-matrimony.webp');
    expect(p.caseStudy?.blocks).toEqual([{ kind: 'image', layout: 'single' }, { kind: 'mission' }]);
    const text = p.caseStudy!.mission.join(' ');
    expect(text).toMatch(/native payment checkout is not available on web/);
    expect(text).toMatch(/tested with mock data/);
    expect(text).not.toMatch(/live|production|users|matches|revenue|rating/i);
  });

  it('links the four supplied sites; screenshots only where supplied', () => {
    const withUrl = projects.filter((p) => p.websiteUrl).map((p) => [p.slug, p.websiteUrl]);
    expect(withUrl).toEqual([
      ['boutiqueware', 'https://boutiqueware.in'],
      ['chelliah-website', 'https://www.chelliahenterprises.in/'],
      ['mccarthy-website', 'https://mccarthy-ai.vercel.app/'],
      ['mccarthy-tech', 'https://mccarthytech.vercel.app/'],
    ]);
    expect(projects.filter((p) => p.image).map((p) => p.slug)).toEqual([
      'boutiqueware', 'chelliah-website', 'nenjam-matrimony', 'mccarthy-website', 'sales-marketing-crm', 'hr-people-crm', 'project-management-crm', 'mccarthy-tech', 'dreamfit', 'mbiz-online', 'spark-agent',
    ]);
    for (const p of projects) {
      if (p.image) {
        expect(p.image.src).toBe(`/media/projects/${p.slug}.webp`);
        expect(p.caseStudy?.placeholder).toBe(false);
      } else if (p.slug !== 'nenjam-matrimony') expect(p.caseStudy?.placeholder).toBe(true);
    }
  });

  it('keeps the minimal records minimal and presents HR & People CRM as in development', () => {
    const bySlug = (s: string) => projects.find((p) => p.slug === s)!;
    expect(bySlug('mbiz-online').description).toBe('A business-focused digital project.');
    expect(bySlug('water-vita').description).toBe('A digital project for Water Vita.');
    expect(bySlug('hr-people-crm').timeline).toBe('In development');
    expect(bySlug('hr-people-crm').description).toMatch(/platform foundation/);
    expect(projects.filter((p) => p.timeline).map((p) => p.slug)).toEqual(['hr-people-crm']);
  });

  it('uses its own filter taxonomy: 10 categories, 33 tags, 20 industries', () => {
    expect(PROJECT_TYPES).toHaveLength(10);
    expect(PROJECT_APPS).toHaveLength(33);
    expect(new Set(PROJECT_APPS).size).toBe(33);
    expect(PROJECT_INDUSTRIES).toHaveLength(20);
    expect(new Set(PROJECT_INDUSTRIES).size).toBe(20);
  });

  it('only uses known taxonomy values; every category and tag has at least one project', () => {
    for (const [key, values] of [['type', PROJECT_TYPES], ['app', PROJECT_APPS], ['industry', PROJECT_INDUSTRIES]] as const) {
      const used = new Set(projects.flatMap((p) => p[key] as readonly string[]));
      for (const v of used) expect(values).toContain(v);
    }
    for (const [key, values] of [['type', PROJECT_TYPES], ['app', PROJECT_APPS]] as const) {
      expect(Object.values(countTaxonomy(projects, key, values)).every((n) => n >= 1)).toBe(true);
    }
  });

  it('calculates counts from the records', () => {
    expect(countTaxonomy(projects, 'type', PROJECT_TYPES)).toEqual({
      'Corporate Website': 2, 'Technology Platform': 1, 'Business Software': 2, 'HR & People Platform': 1,
      'Business Management Software': 1, 'SaaS Website': 1, 'Business Platform': 1, 'AI & Automation': 1,
      'Business Website / Platform': 1, 'Matrimony App / Mobile Application': 1,
    });
    const app = countTaxonomy(projects, 'app', PROJECT_APPS);
    expect(app.Corporate).toBe(2);
    expect(app.SaaS).toBe(2);
    expect(Object.values(app).reduce((a, b) => a + b, 0)).toBe(35);
    const industry = countTaxonomy(projects, 'industry', PROJECT_INDUSTRIES);
    expect(industry.Apparel).toBe(2);
    expect(Object.values(industry).reduce((a, b) => a + b, 0)).toBe(2);
  });
});

describe('filterProjects', () => {
  it('returns everything with no filters, in data order', () => {
    expect(filterProjects(projects, EMPTY_FILTERS).map((p) => p.id)).toEqual(projects.map((p) => p.id));
  });

  it('combines taxonomies with AND', () => {
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, type: 'Corporate Website' }))).toEqual(['Chelliah Website', 'McCarthy Website']);
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, type: 'Corporate Website', app: 'CMS' }))).toEqual(['Chelliah Website']);
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, industry: 'Apparel' }))).toEqual(['BoutiqueWare', 'DreamFit']);
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, industry: 'Apparel', type: 'SaaS Website' }))).toEqual(['BoutiqueWare']);
  });

  it('applies the search term together with the filters', () => {
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, search: 'website' }))).toEqual(['Chelliah Website', 'McCarthy Website']);
    expect(names(filterProjects(projects, { ...EMPTY_FILTERS, type: 'Business Software', search: 'pr' }))).toEqual(['Project Management CRM']);
  });

  it('returns nothing for impossible combinations', () => {
    expect(filterProjects(projects, { ...EMPTY_FILTERS, type: 'AI & Automation', app: 'CRM' })).toEqual([]);
    expect(filterProjects(projects, { ...EMPTY_FILTERS, search: 'zzz' })).toEqual([]);
  });
});

describe('search helpers', () => {
  it('normalizes case, accents and whitespace', () => {
    expect(normalize('  CAFÉ   Crème ')).toBe('cafe creme');
  });

  it('suggests up to 5 matches within the active filters, none for an empty term', () => {
    expect(suggest(projects, EMPTY_FILTERS, '   ')).toEqual([]);
    expect(suggest(projects, EMPTY_FILTERS, 'a')).toHaveLength(5);
    expect(names(suggest(projects, { ...EMPTY_FILTERS, type: 'Corporate Website' }, 'a'))).toEqual(['Chelliah Website', 'McCarthy Website']);
  });

  it('isFiltered ignores a whitespace-only search', () => {
    expect(isFiltered(EMPTY_FILTERS)).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTERS, search: '  ' })).toBe(false);
    expect(isFiltered({ ...EMPTY_FILTERS, app: 'CRM' })).toBe(true);
  });
});

describe('paginate', () => {
  it('pages 12 results as 6 → 12', () => {
    expect(paginate(12, 1, 6)).toEqual({ shown: 6, remaining: 6 });
    expect(paginate(12, 2, 6)).toEqual({ shown: 12, remaining: 0 });
    expect(paginate(12, 3, 6)).toEqual({ shown: 12, remaining: 0 });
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
  const bySlug = (s: string) => projects.find((p) => p.slug === s)!;

  it('returns 3 other projects for every project, never itself', () => {
    for (const p of projects) {
      const r = similarProjects(projects, p);
      expect(r).toHaveLength(3);
      expect(r.map((x) => x.id)).not.toContain(p.id);
      expect(new Set(r.map((x) => x.id)).size).toBe(3);
    }
  });

  it('ranks shared industry, then same type, then shared tags; ties keep data order', () => {
    expect(names(similarProjects(projects, bySlug('sales-marketing-crm')))).toEqual(['Project Management CRM', 'BoutiqueWare', 'Chelliah Website']);
    // Same category (2) + shared "Corporate" tag (1)
    expect(similarProjects(projects, bySlug('mccarthy-website'))[0].slug).toBe('chelliah-website');
    // Shared industry (Apparel) ranks first
    expect(similarProjects(projects, bySlug('dreamfit'))[0].slug).toBe('boutiqueware');
    expect(similarProjects(projects, bySlug('boutiqueware'))[0].slug).toBe('dreamfit');
  });
});

describe('detail data', () => {
  it('numbers projects 1–12 for the /projects/<n> redirects', () => {
    expect(projects.map((p) => p.number)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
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
