import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '../config/site';
import { prefersReducedMotion } from './reducedMotion';
import { initTitleReveals } from './titleReveal';
import { initContentReveals } from './contentReveal';
import { initParticles } from './particles';
import { initProjectReveals } from './projectsReveal';

/**
 * Global motion bootstrap, loaded on every page.
 * - Under reduced motion nothing animates and nothing is hidden (CSS gate in effects.css).
 * - Lenis runs only when `site.features.lenis` is true (currently false, matching the original's native scroll).
 * - ScrollTrigger refreshes on load/resize only, NOT on every scroll (fixes interactions §2.5).
 * - Any failure reveals all content (`.no-motion`), so nothing stays at opacity 0.
 */
let started = false;

export function initMotion(): void {
  if (started) return;
  started = true;
  const root = document.documentElement;
  const reduced = prefersReducedMotion();

  try {
    document.querySelectorAll<HTMLCanvasElement>('canvas[data-particles-canvas]').forEach((c) =>
      initParticles(c, { static: reduced }),
    );

    initBackgroundVideos(reduced);

    if (reduced) {
      root.classList.add('no-motion');
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    if (site.features.lenis) {
      // Loaded only when enabled, so it costs nothing while the flag is off.
      import('lenis').then(({ default: Lenis }) => {
        const lenis = new Lenis({ syncTouch: false });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
        root.classList.add('lenis');
      });
    }

    initTitleReveals();
    initContentReveals();
    initProjectReveals();
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    root.dataset.motion = 'ready';
  } catch (err) {
    root.classList.add('no-motion');
    console.error('[motion] init failed; content shown without animation', err);
  }
}

/**
 * Background videos: posters only under reduced motion [D]; `data-lazy-video` loads its sources
 * when it comes near the viewport (footer loop, asset-replacement-plan §2.2).
 */
function initBackgroundVideos(reduced: boolean): void {
  document.querySelectorAll<HTMLVideoElement>('video[data-bg-video]').forEach((v) => {
    if (reduced) {
      v.removeAttribute('autoplay');
      v.pause();
      return;
    }
    if (!v.hasAttribute('data-lazy-video')) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        v.querySelectorAll<HTMLSourceElement>('source[data-src]').forEach((s) => (s.src = s.dataset.src!));
        v.load();
        void v.play().catch(() => {});
        io.disconnect();
      },
      { rootMargin: '400px' },
    );
    io.observe(v);
  });
}
