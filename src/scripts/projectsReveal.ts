import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Project card entrance [R interactions §2.3]: from {y:200, opacity:0}, 1 s, power2.out, stagger .2.
 * Cards that have animated get `.done`, so later "Load more" batches (Phase 4) animate only new cards.
 * ScrollTrigger is registered by motion.ts before this runs.
 */
export function initProjectReveals(): void {
  document.querySelectorAll<HTMLElement>('[data-project-grid]').forEach((grid) => {
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-project-card]:not(.done)'));
    if (!cards.length) return;
    gsap.set(cards, { y: 200, opacity: 0 });
    ScrollTrigger.create({
      trigger: grid,
      start: 'top 90%',
      once: true,
      onEnter: () =>
        gsap.to(cards, {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power2.out',
          stagger: { each: 0.2 },
          onComplete: () => cards.forEach((c) => c.classList.add('done')),
        }),
    });
  });
}
