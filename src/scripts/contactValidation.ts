/**
 * Contact form validation: pure functions, no DOM, so they can be unit-tested and reused by a
 * server-side handler later. The form uses `novalidate`; these rules and messages replace the
 * browser's native bubbles so errors are consistent, visible and announced.
 */

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  consent: boolean;
}

export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

export interface ValidationOptions {
  /** Allowed `service` values. */
  services: readonly string[];
  /** Allowed `budget` values (empty is always allowed: the field is optional). */
  budgets?: readonly string[];
  messageMinLength?: number;
  messageMaxLength?: number;
}

/**
 * Practical email check: the WHATWG `type=email` grammar, but the domain must contain a dot
 * (a work address such as "name@company.com", not "name@localhost").
 */
const EMAIL =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  if (v.length > 254 || !EMAIL.test(v)) return false;
  const [local, domain] = v.split('@');
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  // Top-level domain: letters only, at least two
  return /^[A-Za-z]{2,}$/.test(domain.split('.').at(-1)!);
}

/** Digits, spaces and + ( ) . - only; 7 to 15 digits (the E.164 maximum). */
export function isValidPhone(value: string): boolean {
  const v = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(v)) return false;
  const digits = v.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}

export function validateField(field: ContactField, values: ContactValues, opts: ValidationOptions): string | undefined {
  const min = opts.messageMinLength ?? 20;
  const max = opts.messageMaxLength ?? 5000;
  switch (field) {
    case 'name': {
      const v = values.name.trim();
      if (!v) return 'Please enter your name.';
      if (v.length > 100) return 'Please shorten your name to 100 characters or fewer.';
      return undefined;
    }
    case 'email': {
      const v = values.email.trim();
      if (!v) return 'Please enter your email address.';
      if (!isValidEmail(v)) return 'Please enter a valid email address, for example name@company.com.';
      return undefined;
    }
    case 'phone': {
      const v = values.phone.trim();
      if (!v) return 'Please enter your WhatsApp number.';
      if (!isValidPhone(v)) return 'Please enter a valid WhatsApp number, for example +91 98765 43210.';
      return undefined;
    }
    case 'company':
      return values.company.trim().length > 120 ? 'Please shorten the business name to 120 characters or fewer.' : undefined;
    case 'service':
      if (!values.service) return 'Please choose what you need.';
      return opts.services.includes(values.service) ? undefined : 'Please choose a service from the list.';
    case 'budget': {
      const v = values.budget.trim();
      if (!v) return undefined;
      if (opts.budgets) return opts.budgets.includes(v) ? undefined : 'Please choose a budget from the list.';
      return v.length > 100 ? 'Please shorten the budget to 100 characters or fewer.' : undefined;
    }
    case 'message': {
      const v = values.message.trim();
      if (!v) return 'Please describe your project.';
      if (v.length < min) return `Please tell us a little more (at least ${min} characters).`;
      if (v.length > max) return `Please shorten your description to ${max} characters or fewer.`;
      return undefined;
    }
    case 'consent':
      return values.consent ? undefined : 'Please confirm that we may use your details to respond.';
  }
}

/** Field order matches the form, so the first error is the first invalid field on screen. */
export const CONTACT_FIELDS: ContactField[] = ['name', 'phone', 'email', 'company', 'service', 'budget', 'message', 'consent'];

export function validateContact(values: ContactValues, opts: ValidationOptions): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const message = validateField(field, values, opts);
    if (message) errors[field] = message;
  }
  return errors;
}
