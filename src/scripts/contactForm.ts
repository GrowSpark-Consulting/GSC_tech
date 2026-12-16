import { site } from '../config/site';
import { CONTACT_FIELDS, validateContact, validateField, type ContactField, type ContactValues } from './contactValidation';
import { submitContact, type SubmitResult } from './contactSubmit';

/**
 * Contact form controller (/contactus).
 * - Validates on submit, on leaving a field the user has typed in, and live while a field shows
 *   an error (so it clears as soon as it is fixed). Errors are linked with aria-describedby
 *   and aria-invalid; on a failed submit focus moves to the first invalid field.
 * - The status line is a polite live region that stays in the DOM so it is always announced.
 * - Delivery goes through `submitContact`; with no endpoint configured it reports, truthfully,
 *   that nothing was sent and keeps what the visitor typed.
 */
type StatusTone = 'error' | 'notice' | 'success';

export function initContactForm(form: HTMLFormElement): void {
  if (form.dataset.ready) return;
  form.dataset.ready = 'true';

  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('[data-form-submit]');
  const submitLabel = submit?.querySelector<HTMLElement>('.btn__label');
  if (!status || !submit || !submitLabel) return;

  const text = {
    idle: submitLabel.textContent ?? '',
    sending: form.dataset.sendingLabel ?? 'Sending',
    invalid: form.dataset.msgInvalid ?? '',
    notConfigured: form.dataset.msgNotConfigured ?? '',
    sent: form.dataset.msgSent ?? '',
    failed: form.dataset.msgFailed ?? '',
  };
  const services = [...form.querySelectorAll<HTMLOptionElement>('select[name="service"] option')]
    .map((o) => o.value)
    .filter(Boolean);
  const budgets = [...form.querySelectorAll<HTMLOptionElement>('select[name="budget"] option')]
    .map((o) => o.value)
    .filter(Boolean);
  const message = form.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
  const opts = {
    services,
    budgets: budgets.length ? budgets : undefined,
    messageMinLength: Number(message?.dataset.minLength ?? 20),
    messageMaxLength: message?.maxLength && message.maxLength > 0 ? message.maxLength : 5000,
  };

  const control = (f: ContactField) => form.elements.namedItem(f) as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null;
  const errorEl = (f: ContactField) => form.querySelector<HTMLElement>(`[data-error-for="${f}"]`);
  const dirty = new Set<ContactField>();
  let submittedOnce = false;
  let busy = false;

  const read = (): ContactValues => {
    const v = (f: ContactField) => (control(f) as HTMLInputElement | null)?.value ?? '';
    return {
      name: v('name'),
      email: v('email'),
      phone: v('phone'),
      company: v('company'),
      service: v('service'),
      budget: v('budget'),
      message: v('message'),
      consent: (control('consent') as HTMLInputElement | null)?.checked ?? false,
    };
  };

  const showError = (f: ContactField, msg: string | undefined) => {
    const el = control(f);
    const err = errorEl(f);
    if (!el || !err) return;
    if (msg) el.setAttribute('aria-invalid', 'true');
    else el.removeAttribute('aria-invalid');
    err.textContent = msg ?? '';
    // The text span sits inside an error row with an icon; the row is what shows and hides.
    const row = err.closest<HTMLElement>('.contact-field__error') ?? err;
    row.hidden = !msg;
    el.closest('[data-field]')?.classList.toggle('is-invalid', Boolean(msg));
  };

  const setStatus = (tone: StatusTone | null, msg = '') => {
    status.textContent = msg;
    status.dataset.tone = tone ?? '';
    status.classList.toggle('is-visible', Boolean(tone && msg));
  };

  const checkField = (f: ContactField) => showError(f, validateField(f, read(), opts));

  // A field blurs on pointerdown of the next target. Showing its error at that moment moves the
  // layout under the pointer and the click lands elsewhere, so wait until the pointer is released.
  let pointerDown = false;
  const queued = new Set<ContactField>();
  form.addEventListener('pointerdown', () => { pointerDown = true; }, true);
  document.addEventListener('pointerup', () => {
    pointerDown = false;
    if (!queued.size) return;
    setTimeout(() => { queued.forEach(checkField); queued.clear(); }, 0); // after the click event
  }, true);
  document.addEventListener('pointercancel', () => { pointerDown = false; }, true);

  for (const f of CONTACT_FIELDS) {
    const el = control(f);
    if (!el) continue;
    const isToggle = el instanceof HTMLInputElement && el.type === 'checkbox';
    el.addEventListener(isToggle || el instanceof HTMLSelectElement ? 'change' : 'input', () => {
      dirty.add(f);
      // Live re-check only once an error is showing, so typing is not interrupted early.
      if (el.getAttribute('aria-invalid') === 'true' || isToggle || el instanceof HTMLSelectElement) checkField(f);
    });
    el.addEventListener('blur', () => {
      if (!(dirty.has(f) || submittedOnce)) return;
      if (pointerDown) queued.add(f);
      else checkField(f);
    });
  }

  const setBusy = (on: boolean) => {
    busy = on;
    form.setAttribute('aria-busy', String(on));
    submit.disabled = on;
    submit.classList.toggle('is-loading', on);
    submitLabel.textContent = on ? text.sending : text.idle;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    submittedOnce = true;

    const values = read();
    const errors = validateContact(values, opts);
    CONTACT_FIELDS.forEach((f) => showError(f, errors[f]));
    const first = CONTACT_FIELDS.find((f) => errors[f]);
    if (first) {
      setStatus('error', text.invalid);
      control(first)?.focus();
      return;
    }

    setStatus(null);
    setBusy(true);
    let result: SubmitResult;
    try {
      result = await submitContact(values, { endpoint: site.contactForm.endpoint });
    } finally {
      setBusy(false);
    }

    if (result.status === 'sent') {
      form.reset();
      dirty.clear();
      submittedOnce = false;
      setStatus('success', text.sent);
    } else if (result.status === 'not-configured') {
      setStatus('notice', text.notConfigured);
    } else {
      setStatus('error', text.failed);
    }
    status.focus();
  });
}

export function initContactForms(root: ParentNode = document): void {
  root.querySelectorAll<HTMLFormElement>('form[data-contact-form]').forEach(initContactForm);
}
