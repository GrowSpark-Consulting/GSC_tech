import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitTitle } from './splitTitle';

/**
 * Per-character title reveal [R interactions §2.1]:
 * trigger `top 95%`, once; fromTo({opacity:0, y:20}, {opacity:1, y:0, stagger:.015, duration:1.5, power2.out}).
 */
export function initTitleReveals(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-reveal="title"]').forEach((title) => {
    const units = splitTitle(title);
    gsap.set(units, { opacity: 0, y: 20 });
    ScrollTrigger.create({
      trigger: title,
      start: 'top 95%',
      once: true,
      fastScrollEnd: true,
      onEnter: () => {
        title.classList.add('is-revealed');
        gsap.to(units, { opacity: 1, y: 0, stagger: 0.015, duration: 1.5, ease: 'power2.out' });
      },
    });
  });
}
