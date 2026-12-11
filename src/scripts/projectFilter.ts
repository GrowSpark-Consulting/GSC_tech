/**
 * Projects filter logic, pure and DOM-free (unit-tested in tests/unit/projectFilter.test.ts).
 * Everything runs locally over the static records in src/data/projects.ts: there is no backend.
 * Semantics: AND across the three taxonomies [A: research], one value per taxonomy, and the search
 * term matches anywhere in the project name, ignoring case and accents [R].
 */

export interface FilterableProject {
  id: string;
  name: string;
  type: readonly string[];
  app: readonly string[];
  industry: readonly string[];
}

export type FilterKey = 'type' | 'app' | 'industry';
/** An empty string means "All". */
export type Filters = Record<FilterKey, string> & { search: string };

export const EMPTY_FILTERS: Filters = { type: '', app: '', industry: '', search: '' };
export const FILTER_KEYS: readonly FilterKey[] = ['type', 'app', 'industry'];

/** Lower-case, strip accents and collapse whitespace so "Café  " matches "cafe". */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function matchesName<T extends FilterableProject>(project: T, term: string): boolean {
  const q = normalize(term);
  return q === '' || normalize(project.name).includes(q);
}

export function matchesTaxonomies<T extends FilterableProject>(project: T, filters: Filters): boolean {
  return FILTER_KEYS.every((k) => filters[k] === '' || project[k].includes(filters[k]));
}

/** Projects matching every active taxonomy and the search term, in data order. */
export function filterProjects<T extends FilterableProject>(projects: readonly T[], filters: Filters): T[] {
  return projects.filter((p) => matchesTaxonomies(p, filters) && matchesName(p, filters.search));
}

/** Autocomplete suggestions: matches for `term` within the active taxonomy filters. Empty term → none. */
export function suggest<T extends FilterableProject>(projects: readonly T[], filters: Filters, term: string, limit = 5): T[] {
  if (normalize(term) === '') return [];
  return filterProjects(projects, { ...filters, search: term }).slice(0, limit);
}

/** Number of projects carrying each value of one taxonomy (zero-count values included). */
export function countTaxonomy<T extends FilterableProject>(
  projects: readonly T[],
  key: FilterKey,
  values: readonly string[],
): Record<string, number> {
  return Object.fromEntries(values.map((v) => [v, projects.filter((p) => p[key].includes(v)).length]));
}

export function isFiltered(filters: Filters): boolean {
  return FILTER_KEYS.some((k) => filters[k] !== '') || normalize(filters.search) !== '';
}

/** How many of `total` matches are shown after `pages` pages, and how many remain. */
export function paginate(total: number, pages: number, pageSize: number): { shown: number; remaining: number } {
  const shown = Math.min(total, Math.max(1, pages) * pageSize);
  return { shown, remaining: total - shown };
}

/**
 * "Keep last": wraps an async-capable task so that only the most recent call's result is applied.
 * A result that resolves after a newer call has started is dropped. The original used the same
 * guard (KeepLast) for its autocomplete; here the task is local, but the guard keeps a slow or
 * out-of-order computation from overwriting newer results.
 */
export function keepLast<A extends unknown[], R>(task: (...args: A) => R | Promise<R>, apply: (result: R) => void) {
  let latest = 0;
  return async (...args: A): Promise<boolean> => {
    const ticket = ++latest;
    const result = await task(...args);
    if (ticket !== latest) return false;
    apply(result);
    return true;
  };
}

/** Trailing debounce. `cancel()` drops a pending call; `flush()` runs it now. */
export function debounce<A extends unknown[]>(fn: (...args: A) => void, wait: number) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: A | undefined;
  const run = () => {
    timer = undefined;
    if (pending) {
      const args = pending;
      pending = undefined;
      fn(...args);
    }
  };
  const debounced = (...args: A) => {
    pending = args;
    clearTimeout(timer);
    timer = setTimeout(run, wait);
  };
  debounced.cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    pending = undefined;
  };
  debounced.flush = () => {
    clearTimeout(timer);
    run();
  };
  return debounced;
}

/**
 * "Similar projects" [D: the reference's rule wasn't researched; proposal "same type or industry"].
 * Score: 3 per shared industry, 2 for the same type, 1 per shared app. Ties keep data order.
 */
export function similarProjects<T extends FilterableProject>(projects: readonly T[], current: T, limit = 3): T[] {
  const shared = (a: readonly string[], b: readonly string[]) => a.filter((v) => b.includes(v)).length;
  return projects
    .filter((p) => p.id !== current.id)
    .map((p, i) => ({
      p,
      i,
      score: 3 * shared(p.industry, current.industry) + 2 * shared(p.type, current.type) + shared(p.app, current.app),
    }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map(({ p }) => p);
}
