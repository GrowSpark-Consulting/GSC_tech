import { gsap } from 'gsap';
import { projectsPage, type ProjectRecord } from '../data/projects';
import { prefersReducedMotion } from './reducedMotion';
import { animateCards } from './projectsReveal';
import {
  EMPTY_FILTERS,
  debounce,
  filterProjects,
  isFiltered,
  keepLast,
  normalize,
  paginate,
  suggest,
  type FilterKey,
  type Filters,
} from './projectFilter';

/**
 * /projects filter bar [R interactions §5.3], fully client-side over the records the page was built with (`data-projects-json`; Sanity or src/data/projects.ts):
 * - Type / App / Industry selects combine with AND and apply immediately.
 * - Search: 400 ms debounce; filters the grid and opens an autocomplete listbox (WAI-ARIA combobox).
 *   Choosing a suggestion (Enter or click) opens that project's detail page.
 *   Escape or focus-out closes it; a "keep last" guard drops any result older than the newest one.
 * - 6 cards per page; "Load more (N)" reveals the next 6 matches without touching the filters.
 * - No match: "No project found" + "Reset filters". "All projects" also resets everything.
 * The cards are server-rendered; this script only shows/hides them, so the list works without JS.
 * The filter bar was removed from /projects (2026-12-18): without its controls only the paging runs.
 */
const SEARCH_DEBOUNCE_MS = 400;

type FilterProject = Pick<ProjectRecord, 'id' | 'slug' | 'name' | 'type' | 'app' | 'industry' | 'placeholder'>;

export function initProjectsFilter(root: HTMLElement): void {
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel);
  const allBtn = q<HTMLButtonElement>('[data-filter-all]');
  const selects = Array.from(root.querySelectorAll<HTMLSelectElement>('select[data-filter]'));
  const input = q<HTMLInputElement>('[data-filter-search]');
  const listbox = q<HTMLUListElement>('[data-suggestions]');
  const grid = q<HTMLElement>('[data-project-grid]');
  const empty = q<HTMLElement>('[data-empty]');
  const resetBtn = q<HTMLButtonElement>('[data-reset]');
  const loadMore = q<HTMLButtonElement>('[data-load-more]');
  const loadMoreCount = q<HTMLElement>('[data-load-more-count]');
  const status = q<HTMLElement>('[data-status]');
  const data = q<HTMLScriptElement>('[data-projects-json]');
  if (!grid || !loadMore || !loadMoreCount || !status || !data) return;
  const projects = JSON.parse(data.textContent ?? '[]') as FilterProject[];

  const cards = new Map<string, HTMLElement>();
  grid
    .querySelectorAll<HTMLElement>('[data-project-id]')
    .forEach((c) => cards.set(c.dataset.projectId ?? '', c));
  const byId = new Map(projects.map((p) => [p.id, p]));

  // Browsers may restore form values on back/forward: start from what the controls show.
  const filters: Filters = { ...EMPTY_FILTERS, search: input?.value ?? '' };
  selects.forEach((s) => (filters[s.dataset.filter as FilterKey] = s.value));
  let pages = 1;
  let visible = new Set<string>();
  let firstRender = true;
  let suggestions: FilterProject[] = [];
  let active = -1;

  const animate = () =>
    !prefersReducedMotion() &&
    document.documentElement.dataset.motion === 'ready' &&
    !document.documentElement.classList.contains('no-motion');

  /** Shows the matching cards for the current filters and page; returns the cards that just appeared. */
  function render(): HTMLElement[] {
    const matches = filterProjects(projects, filters);
    const { shown, remaining } = paginate(matches.length, pages, projectsPage.pageSize);
    const next = new Set(matches.slice(0, shown).map((p) => p.id));
    const appeared: HTMLElement[] = [];

    cards.forEach((card, id) => {
      card.removeAttribute('data-overflow');
      const show = next.has(id);
      if (show && !visible.has(id)) appeared.push(card);
      if (!show && !card.hidden) {
        gsap.killTweensOf(card);
        card.classList.remove('done');
      }
      card.hidden = !show;
    });

    if (empty) empty.hidden = matches.length > 0;
    grid!.hidden = matches.length === 0;
    loadMore!.hidden = remaining === 0;
    loadMoreCount!.textContent = String(remaining);
    allBtn?.setAttribute('aria-pressed', String(!isFiltered(filters)));
    status!.textContent = matches.length
      ? `Showing ${shown} of ${matches.length} ${matches.length === 1 ? 'project' : 'projects'}`
      : projectsPage.emptyTitle;

    if (!firstRender && animate()) animateCards(appeared);
    else if (!firstRender)
      appeared.forEach((c) => gsap.set(c, { clearProps: 'opacity,transform' }));
    firstRender = false;
    visible = next;
    return appeared;
  }

  // ---------- Filter bar (only when its controls are on the page) ----------
  if (allBtn && input && listbox && resetBtn) {
    // ---------- Autocomplete (combobox + listbox) ----------
    function setActive(i: number) {
      const options = Array.from(listbox!.children) as HTMLElement[];
      active = options.length ? (i + options.length) % options.length : -1;
      options.forEach((o, n) => o.setAttribute('aria-selected', String(n === active)));
      if (active >= 0) {
        input!.setAttribute('aria-activedescendant', options[active].id);
        options[active].scrollIntoView({ block: 'nearest' });
      } else input!.removeAttribute('aria-activedescendant');
    }

    function close() {
      listbox!.hidden = true;
      input!.setAttribute('aria-expanded', 'false');
      setActive(-1);
    }

    function open() {
      if (!suggestions.length || document.activeElement !== input) return close();
      listbox!.hidden = false;
      input!.setAttribute('aria-expanded', 'true');
    }

    function renderSuggestions(list: FilterProject[]) {
      suggestions = list;
      listbox!.replaceChildren(
        ...list.map((p) => {
          const li = document.createElement('li');
          li.id = `projects-suggestion-${p.id}`;
          li.className = 'projects-suggestion';
          li.setAttribute('role', 'option');
          li.setAttribute('aria-selected', 'false');
          li.dataset.id = p.id;
          if (p.placeholder !== false) li.dataset.placeholder = '';
          const thumb = document.createElement('span');
          thumb.className = 'projects-suggestion__thumb';
          thumb.setAttribute('aria-hidden', 'true');
          const name = document.createElement('span');
          name.className = 'projects-suggestion__name';
          name.textContent = p.name;
          li.append(thumb, name);
          return li;
        }),
      );
      active = -1;
      input!.removeAttribute('aria-activedescendant');
    }

    /** Applies a search term: suggestions within the active filters + the grid. Only the newest call wins. */
    const runSearch = keepLast(
      (term: string) => ({ term, list: suggest(projects, filters, term) }),
      ({ term, list }) => {
        // An unchanged term (e.g. typed then deleted back) keeps the current page.
        if (normalize(term) !== normalize(filters.search)) {
          filters.search = term;
          pages = 1;
          render();
        }
        renderSuggestions(list);
        open();
      },
    );
    const debouncedSearch = debounce((term: string) => void runSearch(term), SEARCH_DEBOUNCE_MS);

    /** Choosing a suggestion opens that project's page [R: the original's suggestions link to the project]. */
    function choose(id: string) {
      const p = byId.get(id);
      if (!p) return;
      debouncedSearch.cancel();
      close();
      window.location.assign(`/projects/${p.slug}`);
    }

    input.addEventListener('input', () => {
      // The open list describes the previous text: close it so a stale option can't be chosen.
      // It reopens with fresh suggestions when the debounced search runs.
      close();
      debouncedSearch(input.value);
    });
    input.addEventListener(
      'focus',
      () => suggestions.length && filters.search === input.value && open(),
    );
    input.addEventListener('blur', () => close()); // option mousedown is prevented, so this is a real focus-out
    input.addEventListener('keydown', (e) => {
      const isOpen = !listbox.hidden;
      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowUp':
          e.preventDefault();
          if (!isOpen) {
            open();
            if (!listbox.hidden) setActive(e.key === 'ArrowDown' ? 0 : suggestions.length - 1);
          } else setActive(active + (e.key === 'ArrowDown' ? 1 : -1));
          break;
        case 'Enter':
          e.preventDefault();
          if (isOpen && active >= 0) choose(suggestions[active].id);
          else {
            debouncedSearch.flush();
            close();
          }
          break;
        case 'Escape':
          if (isOpen) {
            e.preventDefault();
            close();
          }
          break;
        case 'Tab':
          close();
          break;
      }
    });
    listbox.addEventListener('mousedown', (e) => e.preventDefault());
    listbox.addEventListener('click', (e) => {
      const li = (e.target as Element).closest<HTMLElement>('[role="option"]');
      if (li?.dataset.id) choose(li.dataset.id);
    });

    // ---------- Filters, reset, load more ----------
    selects.forEach((s) =>
      s.addEventListener('change', () => {
        filters[s.dataset.filter as FilterKey] = s.value;
        pages = 1;
        render();
        renderSuggestions(suggest(projects, filters, filters.search));
      }),
    );

    function reset(focusTarget: HTMLElement) {
      debouncedSearch.cancel();
      Object.assign(filters, EMPTY_FILTERS);
      selects.forEach((s) => (s.value = ''));
      input!.value = '';
      renderSuggestions([]);
      close();
      pages = 1;
      render();
      focusTarget.focus();
    }
    allBtn.addEventListener('click', () => reset(allBtn));
    resetBtn.addEventListener('click', () => reset(allBtn));
  }

  loadMore.addEventListener('click', () => {
    pages += 1;
    const appeared = render();
    // Move focus to the first new card so keyboard users continue where the new batch starts.
    appeared[0]?.focus({ preventScroll: false });
  });

  render();
}

export function initAllProjectsFilters(): void {
  document.querySelectorAll<HTMLElement>('[data-projects-filter]').forEach((root) => {
    if (root.dataset.ready) return;
    root.dataset.ready = 'true';
    initProjectsFilter(root);
  });
}
