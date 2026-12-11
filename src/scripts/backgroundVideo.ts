/**
 * Background video loader for `video[data-bg-video]` (see BackgroundVideo.astro).
 *
 * - Video only at ≥ 768 px, like the original (`<source media="(min-width: 768px)">`). Smaller
 *   screens download no video; `data-small-poster` videos show just their poster there, others nothing.
 * - The poster is checked first; if it is missing (media not installed) the video is left alone and
 *   any CSS fallback stays visible.
 * - Reduced motion: poster only, the video file is never fetched.
 * - Otherwise sources attach when the video nears the viewport (`data-eager`: straight away), it
 *   plays only while visible and pauses off screen, so at most one or two decode at once.
 * - `data-start`: first playback starts at that second (the poster is the same frame).
 */
const MIN_WIDTH = '(min-width: 768px)';

type State = 'idle' | 'poster' | 'loading' | 'playing' | 'paused' | 'failed';

function setState(v: HTMLVideoElement, state: State): void {
  v.dataset.state = state;
}

function attachSources(v: HTMLVideoElement): void {
  const sources = v.querySelectorAll<HTMLSourceElement>('source[data-src]');
  sources.forEach((s) => (s.src = s.dataset.src!));
  // Every source failing fires `error` on the last <source>, not on the video.
  sources[sources.length - 1]?.addEventListener('error', () => setState(v, 'failed'), { once: true });
  const start = Number(v.dataset.start);
  if (start > 0) {
    v.addEventListener('loadedmetadata', () => {
      if (v.currentTime < start && start < v.duration) v.currentTime = start;
    }, { once: true });
  }
  v.preload = 'auto';
  v.load();
  setState(v, 'loading');
}

function play(v: HTMLVideoElement): void {
  if (v.dataset.state === 'failed') return;
  if (!v.querySelector('source[src]')) attachSources(v);
  v.play().then(
    () => setState(v, 'playing'),
    // Autoplay refused (e.g. power saving): the poster stays, which is fine for a decorative layer.
    () => {},
  );
}

function pause(v: HTMLVideoElement): void {
  if (v.paused) return;
  v.pause();
  setState(v, 'paused');
}

let observer: IntersectionObserver | undefined;
function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target as HTMLVideoElement;
        if (e.isIntersecting) play(v);
        else pause(v);
      }
    },
    // Start a little before it scrolls in, so the first frame is ready when it appears.
    { rootMargin: '200px 0px' },
  );
  return observer;
}

/** Start loading/playing a video whose poster is up (≥ 768 px, motion allowed). */
function arm(v: HTMLVideoElement): void {
  if (v.dataset.armed) return;
  v.dataset.armed = '';
  if (v.hasAttribute('data-eager')) attachSources(v);
  getObserver().observe(v);
}

function setup(v: HTMLVideoElement, reduced: boolean, wide: boolean): void {
  if (v.dataset.state) {
    // Already showing its poster (small screen); the window has since widened.
    if (wide && !reduced && v.dataset.state === 'poster') arm(v);
    return;
  }
  setState(v, 'idle');
  const poster = v.dataset.poster;
  const check = new Image();
  check.onerror = () => setState(v, 'failed');
  check.onload = () => {
    if (poster) v.poster = poster;
    setState(v, 'poster');
    const fallback = v.dataset.fallback ? document.querySelector(v.dataset.fallback) : null;
    fallback?.setAttribute('data-covered', '');
    if (!reduced && wide) arm(v);
  };
  if (poster) check.src = poster;
  else check.onload(new Event('load'));
}

export function initBackgroundVideos(reduced: boolean): void {
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-bg-video]');
  if (!videos.length) return;
  const mq = window.matchMedia(MIN_WIDTH);
  const activate = (): void => {
    videos.forEach((v) => {
      // Below 768 px only `data-small-poster` videos show anything, and only their poster.
      if (mq.matches || v.hasAttribute('data-small-poster')) setup(v, reduced, mq.matches);
    });
  };
  activate();
  // Widening past 768 px starts the videos. Narrowing hides the section/footer ones with CSS
  // (display: none), which the observer reports as off screen, so they pause. A small-poster video
  // that already loaded keeps playing while visible and pauses once scrolled away.
  mq.addEventListener('change', activate);
}
