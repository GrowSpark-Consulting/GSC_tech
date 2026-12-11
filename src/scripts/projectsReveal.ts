import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Project card entrance [R interactions §2.3]: from {y:200, opacity:0}, 1 s, power2.out, stagger .2.
 * Cards that have animated get `.done`, so later "Load more" batches animate only new cards.
 * Hidden cards (filtered out, or past the first page of a filterable grid) are skipped here;
 * projectsFilter.ts animates them with `animateCards` when they are shown.
 * ScrollTrigger is registered by motion.ts before this runs.
 */
const VISIBLE = '[data-project-card]:not(.done):not([hidden]):not([data-overflow])';

export function animateCards(cards: HTMLElement[]): void {
  if (!cards.length) return;
  gsap.fromTo(
    cards,
    { y: 200, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power2.out',
      stagger: { each: 0.2 },
      overwrite: true,
      onComplete: () => cards.forEach((c) => c.classList.add('done')),
    },
  );
}

export function initProjectReveals(): void {
  document.querySelectorAll<HTMLElement>('[data-project-grid]').forEach((grid) => {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>(VISIBLE));
    if (!cards.length) return;
    gsap.set(cards, { y: 200, opacity: 0 });
    ScrollTrigger.create({
      trigger: grid,
      start: 'top 90%',
      once: true,
      // Cards a filter hid in the meantime are already handled by projectsFilter.ts.
      onEnter: () => animateCards(cards.filter((c) => !c.hidden && !c.classList.contains('done'))),
    });
  });
}
