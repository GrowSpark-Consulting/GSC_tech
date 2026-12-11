/**
 * Lightweight canvas star field, replacing particles.js [R interactions §3, D asset plan §2.3].
 * Original config: 2,000 dots ≤ 1 px, colours #fff #373737 #6d6d6d #b5b5b5, random opacity ≤ .5,
 * speed .5 upward with random drift, wraps at the edges, hover "bubble" within 200 px (size 1.2, opacity .3).
 * Additions [D]: fewer dots below 992 px, pauses while the tab is hidden, a single static frame under
 * reduced motion.
 */
export interface ParticleOptions {
  count?: number;
  colors?: string[];
  speed?: number;
  bubbleDistance?: number;
  bubbleSize?: number;
  bubbleOpacity?: number;
  /** Draw one frame and stop (reduced motion). */
  static?: boolean;
}

interface Dot {
  x: number;
  y: number;
  r: number;
  o: number;
  vx: number;
  vy: number;
  c: string;
}

export function defaultParticleCount(width: number): number {
  return width >= 992 ? 2000 : 400;
}

export function initParticles(canvas: HTMLCanvasElement, opts: ParticleOptions = {}): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const {
    colors = ['#ffffff', '#373737', '#6d6d6d', '#b5b5b5'],
    speed = 0.5,
    bubbleDistance = 200,
    bubbleSize = 1.2,
    bubbleOpacity = 0.3,
  } = opts;

  let w = 0;
  let h = 0;
  let dots: Dot[] = [];
  let raf = 0;
  const mouse = { x: -9999, y: -9999 };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = opts.count ?? defaultParticleCount(window.innerWidth);
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random(),
      o: Math.random() * 0.5,
      vx: (Math.random() - 0.5) * speed * 0.4,
      vy: -speed * (0.5 + Math.random() * 0.5),
      c: colors[(Math.random() * colors.length) | 0],
    }));
  };

  const draw = (move: boolean) => {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      if (move) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -2) d.y = h + 2;
        if (d.x < -2) d.x = w + 2;
        else if (d.x > w + 2) d.x = -2;
      }
      let r = d.r;
      let o = d.o;
      const dist = Math.hypot(d.x - mouse.x, d.y - mouse.y);
      if (dist < bubbleDistance) {
        const k = 1 - dist / bubbleDistance;
        r = d.r + (bubbleSize - d.r) * k;
        o = d.o + (bubbleOpacity - d.o) * k;
      }
      ctx.globalAlpha = o;
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(r, 0.2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const loop = () => {
    draw(true);
    raf = requestAnimationFrame(loop);
  };
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  };
  const onVisibility = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden && !opts.static) raf = requestAnimationFrame(loop);
  };
  const onResize = () => {
    resize();
    if (opts.static) draw(false);
  };

  resize();
  window.addEventListener('resize', onResize);
  if (opts.static) {
    draw(false);
  } else {
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = requestAnimationFrame(loop);
  }
  canvas.dataset.particles = 'ready';

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
