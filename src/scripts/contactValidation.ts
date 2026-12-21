/**
 * Contact form validation: pure functions, no DOM, so they can be unit-tested and reused by a
 * server-side handler later. The form uses `novalidate`; these rules and messages replace the
 * browser's native bubbles so errors are consistent, visible and announced.
 *
 * Five fields only: name, phone, email (required); city, company (optional).
 */

export interface ContactValues {
  name: string;
  phone: string;
  email: string;
  city: string;
  company: string;
}

export type ContactField = keyof ContactValues;
export type ContactErrors = Partial<Record<ContactField, string>>;

const EMAIL =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  if (v.length > 254 || !EMAIL.test(v)) return false;
  const [local, domain] = v.split('@');
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  return /^[A-Za-z]{2,}$/.test(domain.split('.').at(-1)!);
}

/** Digits, spaces and + ( ) . - only; 7 to 15 digits (the E.164 maximum). */
export function isValidPhone(value: string): boolean {
  const v = value.trim();
  if (!/^\+?[\d\s().-]+$/.test(v)) return false;
  const digits = v.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}

export function validateField(field: ContactField, values: ContactValues): string | undefined {
  switch (field) {
    case 'name': {
      const v = values.name.trim();
      if (!v) return 'Please enter your name.';
      if (v.length > 100) return 'Please shorten your name to 100 characters or fewer.';
      return undefined;
    }
    case 'phone': {
      const v = values.phone.trim();
      if (!v) return 'Please enter your phone number.';
      if (!isValidPhone(v)) return 'Please enter a valid phone number, for example +91 98765 43210.';
      return undefined;
    }
    case 'email': {
      const v = values.email.trim();
      if (!v) return 'Please enter your email address.';
      if (!isValidEmail(v)) return 'Please enter a valid email address, for example name@company.com.';
      return undefined;
    }
    case 'city':
      return values.city.trim().length > 100 ? 'Please shorten the city name to 100 characters or fewer.' : undefined;
    case 'company':
      return values.company.trim().length > 120 ? 'Please shorten the business name to 120 characters or fewer.' : undefined;
  }
}

/** Field order matches the form, so the first error is the first invalid field on screen. */
export const CONTACT_FIELDS: ContactField[] = ['name', 'phone', 'email', 'city', 'company'];

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  for (const field of CONTACT_FIELDS) {
    const message = validateField(field, values);
    if (message) errors[field] = message;
  }
  return errors;
}
