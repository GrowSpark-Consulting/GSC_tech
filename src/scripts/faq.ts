/** FAQ accordion: one item open at a time [A: Bootstrap accordion default, not explicitly verified]. */
export function initFaq(): void {
  document.querySelectorAll<HTMLElement>('[data-faq]').forEach((faq) => {
    const buttons = Array.from(faq.querySelectorAll<HTMLButtonElement>('.faq-item__btn'));
    const set = (btn: HTMLButtonElement, open: boolean) => {
      btn.setAttribute('aria-expanded', String(open));
      document.getElementById(btn.getAttribute('aria-controls')!)!.hidden = !open;
    };
    buttons.forEach((btn) =>
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        buttons.forEach((b) => b !== btn && set(b, false));
        set(btn, open);
      }),
    );
  });
}
