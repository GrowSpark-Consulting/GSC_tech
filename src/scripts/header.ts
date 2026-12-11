/**
 * Header behaviour [R interactions §4–§5.2]:
 * - services dropdown opens on CLICK (not hover); Esc, outside click or focus leaving closes it [D].
 * - mobile menu: scale + fade in 0.15 s, focus trap, Esc closes, page scroll locked, page content inert,
 *   closes on link click and when the viewport reaches the desktop breakpoint [D].
 */
const DESKTOP = '(min-width: 992px)';
const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function initDropdowns(root: Document): void {
  root.querySelectorAll<HTMLElement>('[data-dropdown]').forEach((dd) => {
    const btn = dd.querySelector<HTMLButtonElement>('[data-dropdown-toggle]')!;
    const panel = dd.querySelector<HTMLElement>('[data-dropdown-panel]')!;
    const items = () => Array.from(panel.querySelectorAll<HTMLAnchorElement>('a'));
    const set = (open: boolean) => {
      btn.setAttribute('aria-expanded', String(open));
      panel.classList.toggle('is-open', open);
    };
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';

    btn.addEventListener('click', () => set(!isOpen()));
    dd.addEventListener('keydown', (e) => {
      const list = items();
      const idx = list.indexOf(document.activeElement as HTMLAnchorElement);
      if (e.key === 'Escape' && isOpen()) {
        set(false);
        btn.focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen()) set(true);
        list[(idx + 1) % list.length]?.focus();
      } else if (e.key === 'ArrowUp' && isOpen()) {
        e.preventDefault();
        list[(idx - 1 + list.length) % list.length]?.focus();
      }
    });
    dd.addEventListener('focusout', (e) => {
      if (!dd.contains(e.relatedTarget as Node | null)) set(false);
    });
    document.addEventListener('pointerdown', (e) => {
      if (isOpen() && !dd.contains(e.target as Node)) set(false);
    });
  });
}

function initMobileMenu(root: Document): void {
  const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const menu = root.querySelector<HTMLElement>('[data-mobile-menu]');
  if (!toggle || !menu) return;
  const html = root.documentElement;
  const outside = () =>
    Array.from(root.querySelectorAll<HTMLElement>('main, footer, [data-cookie-bar], .logo, .skip-link'));
  let closeTimer = 0;

  const open = () => {
    window.clearTimeout(closeTimer);
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation');
    html.classList.add('menu-open');
    outside().forEach((el) => (el.inert = true));
    menu.querySelector<HTMLElement>(FOCUSABLE)?.focus();
  };
  const close = (restoreFocus = true) => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
    html.classList.remove('menu-open');
    outside().forEach((el) => (el.inert = false));
    closeTimer = window.setTimeout(() => (menu.hidden = true), 160);
    if (restoreFocus) toggle.focus();
  };
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  toggle.addEventListener('click', () => (isOpen() ? close() : open()));

  menu.querySelectorAll<HTMLButtonElement>('[data-submenu-toggle]').forEach((btn) => {
    const sub = root.getElementById(btn.getAttribute('aria-controls')!)!;
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(expanded));
      sub.hidden = !expanded;
    });
  });
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) close(false);
  });

  root.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') {
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    // Focus trap: the toggle plus every visible focusable element in the menu.
    const nodes = [toggle, ...Array.from(menu.querySelectorAll<HTMLElement>(FOCUSABLE))].filter(
      (n) => n.offsetParent !== null || n === toggle,
    );
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  window.matchMedia(DESKTOP).addEventListener('change', (mq) => {
    if (mq.matches && isOpen()) close(false);
  });
}

let started = false;
export function initHeader(root: Document = document): void {
  if (started) return;
  started = true;
  initDropdowns(root);
  initMobileMenu(root);
}
