import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Section content reveal [R interactions §2.2]: the section is the trigger (`top 90%`, once);
 * its `[data-reveal="content"]` children animate
 * fromTo({opacity:0, rotate:1, y:20}, {opacity:1, rotate:0, y:0, stagger:.2, duration:1.5, power2.out}).
 * Content outside a `[data-reveal-section]` uses its closest <section>, or itself.
 */
export function initContentReveals(root: ParentNode = document): void {
  const groups = new Map<Element, HTMLElement[]>();
  root.querySelectorAll<HTMLElement>('[data-reveal="content"]').forEach((el) => {
    const trigger = el.closest('[data-reveal-section]') ?? el.closest('section') ?? el;
    const list = groups.get(trigger) ?? [];
    list.push(el);
    groups.set(trigger, list);
  });

  groups.forEach((targets, trigger) => {
    gsap.set(targets, { opacity: 0, rotate: 1, y: 20 });
    targets.forEach((t) => t.classList.add('is-revealed')); // GSAP's inline opacity now governs
    ScrollTrigger.create({
      trigger,
      start: 'top 90%',
      once: true,
      onEnter: () =>
        gsap.to(targets, { opacity: 1, rotate: 0, y: 0, stagger: 0.2, duration: 1.5, ease: 'power2.out' }),
    });
  });
}
