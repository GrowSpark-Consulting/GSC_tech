import { prefersReducedMotion } from './reducedMotion';

/**
 * Reviews carousel controller (src/components/sections/ReviewsCarousel.astro).
 * - The track is a native scroll-snap scroller, so touch swipe, trackpad and keyboard scrolling
 *   need no code here. The arrows scroll by one card (card width + gap) and are disabled at
 *   either end. Smooth scrolling is skipped under reduced motion.
 * - Review text is clamped by CSS (only when JS runs). "Read more" appears only on cards whose
 *   text is actually cut off at the current width, and is re-measured on resize.
 */

/** Scroll distance for one step: the first card's width plus the track's column gap. */
export function stepSize(cardWidth: number, gap: number): number {
  return Math.max(1, Math.round(cardWidth + gap));
}

/** Whether the scroller is at its start / end, with a 2 px tolerance for sub-pixel layouts. */
export function edges(scrollLeft: number, scrollWidth: number, clientWidth: number): { atStart: boolean; atEnd: boolean } {
  return {
    atStart: scrollLeft <= 2,
    atEnd: scrollLeft + clientWidth >= scrollWidth - 2,
  };
}

function initReadMore(root: HTMLElement): () => void {
  const tiles = [...root.querySelectorAll<HTMLElement>('.review-tile')];
  const measure = () => {
    for (const tile of tiles) {
      const text = tile.querySelector<HTMLElement>('[data-review-text]');
      const btn = tile.querySelector<HTMLButtonElement>('[data-review-more]');
      if (!text || !btn) continue;
      if (btn.getAttribute('aria-expanded') === 'true') continue; // expanded: keep the control
      btn.hidden = text.scrollHeight <= text.clientHeight + 1;
    }
  };
  for (const tile of tiles) {
    const text = tile.querySelector<HTMLElement>('[data-review-text]');
    const btn = tile.querySelector<HTMLButtonElement>('[data-review-more]');
    if (!text || !btn) continue;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      text.classList.toggle('is-expanded', open);
      btn.textContent = (open ? btn.dataset.labelLess : btn.dataset.labelMore) ?? btn.textContent;
      if (!open) measure();
    });
  }
  return measure;
}

export function initReviewsCarousel(root: HTMLElement): void {
  if (root.dataset.ready) return;
  root.dataset.ready = 'true';

  const viewport = root.querySelector<HTMLElement>('[data-reviews-viewport]');
  const track = root.querySelector<HTMLElement>('[data-reviews-track]');
  const prev = root.querySelector<HTMLButtonElement>('[data-reviews-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-reviews-next]');
  if (!viewport || !track || !prev || !next) return;

  const step = () => {
    const card = track.querySelector<HTMLElement>('.review-tile');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return stepSize(card?.getBoundingClientRect().width ?? viewport.clientWidth, gap);
  };
  const update = () => {
    const { atStart, atEnd } = edges(viewport.scrollLeft, viewport.scrollWidth, viewport.clientWidth);
    prev.disabled = atStart;
    next.disabled = atEnd;
    root.classList.toggle('is-static', atStart && atEnd); // everything fits: hide the arrows
  };
  const go = (dir: 1 | -1) => {
    viewport.scrollBy({ left: dir * step(), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  viewport.addEventListener('scroll', update, { passive: true });

  const measure = initReadMore(root);
  let frame = 0;
  const onResize = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { measure(); update(); });
  };
  new ResizeObserver(onResize).observe(viewport);

  root.classList.add('is-enhanced');
  measure();
  update();
}

export function initReviewsCarousels(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-reviews-carousel]').forEach(initReviewsCarousel);
}
