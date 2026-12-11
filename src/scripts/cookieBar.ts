import { site } from '../config/site';
import { getConsent, setConsent, type ConsentChoice } from './consent';

/** Shows the bar only when no valid choice exists; stores the choice and hides the bar. */
export function initCookieBar(): void {
  const bar = document.querySelector<HTMLElement>('[data-cookie-bar]');
  if (!bar) return;
  const cfg = site.cookies;
  const existing = getConsent(cfg);
  if (existing) {
    document.documentElement.dataset.consent = existing.choice;
    return;
  }
  bar.hidden = false;
  bar.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const record = setConsent(btn.dataset.consent as ConsentChoice, cfg);
      document.documentElement.dataset.consent = record.choice;
      bar.hidden = true;
    }),
  );
}
