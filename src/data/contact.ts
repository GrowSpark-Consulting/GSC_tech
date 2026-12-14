/**
 * Contact page content (/contactus).
 *
 * Every line of copy here is placeholder text, rendered with `data-placeholder` until real
 * content is supplied. No verified company email, phone number, address or business hours have
 * been supplied, so the contact details below are deliberately empty (`value: null`) and render
 * as "To be confirmed". Do not fill them with invented values.
 *
 * The form's delivery is configured in `src/config/site.ts` (`contactForm`). Until an endpoint is
 * set the form validates but never claims that a message was sent.
 */
import { services } from './services';

export const contactHero = {
  titleStart: "Let's",
  titleHighlight: 'talk',
  titleRest: 'about your next project',
  intro:
    'Tell us what you are planning, what you need help with and where you are today. ' +
    'Share as much or as little detail as you like, and we will use it to prepare for our first conversation.',
};

export interface SelectOption {
  value: string;
  label: string;
}

/** Service of interest: the ten categories from /services, plus an explicit "not sure" choice. */
export const serviceOptions: SelectOption[] = [
  ...services.map((s) => ({ value: s.id, label: s.title })),
  { value: 'not-sure', label: 'Not sure yet' },
];

export const contactForm = {
  title: 'Send us a message',
  requiredNote: 'Fields marked with an asterisk (*) are required.',
  fields: {
    name: { label: 'Full name', autocomplete: 'name', maxLength: 100 },
    email: { label: 'Work email', autocomplete: 'email', maxLength: 254, hint: 'We will only use it to reply to you.' },
    phone: { label: 'Phone number', autocomplete: 'tel', maxLength: 30 },
    company: { label: 'Company name', autocomplete: 'organization', maxLength: 120 },
    service: { label: 'Service of interest', placeholder: 'Choose a service' },
    /** Free text on purpose: no currency or price bands have been agreed, so none are invented. */
    budget: { label: 'Approximate budget', maxLength: 100, hint: 'A rough range is enough.' },
    message: {
      label: 'Project description',
      minLength: 20,
      maxLength: 5000,
      hint: 'What are you looking to build or improve, and is there a timeline?',
    },
    consent: {
      label: 'I agree that the details I share here may be used to respond to my enquiry.',
    },
  },
  submitLabel: 'Send message',
  sendingLabel: 'Sending',
  /** Shown in the form while no delivery service is connected (site.contactForm.enabled === false). */
  pendingNotice:
    'Online sending is not connected yet, so this form cannot deliver messages. You can still check your details here; please use the contact details on this page to reach us.',
  messages: {
    invalid: 'Please check the highlighted fields.',
    notConfigured:
      'Your message has not been sent. Online sending is not connected yet. Please use the contact details on this page instead.',
    sent: 'Thank you. Your message has been sent.',
    failed: 'Your message could not be sent. Please try again, or use the contact details on this page.',
  },
};

export interface ContactDetail {
  label: string;
  icon: 'mail' | 'phone' | 'map-pin';
  /** null until a verified value is supplied. */
  value: string | null;
  /** Link for a verified value, e.g. "mailto:…" or "tel:…". */
  href?: string;
}

export const contactDetails = {
  title: 'Other ways to reach us',
  intro: 'Prefer email or a call? Our direct contact details will be listed here.',
  pendingLabel: 'To be confirmed',
  items: [
    { label: 'Email', icon: 'mail', value: null },
    { label: 'Phone', icon: 'phone', value: null },
    { label: 'Office', icon: 'map-pin', value: null },
  ] as ContactDetail[],
};

/** Closing CTA: a different next step from the footer's "Ask for a quote", which points back here. */
export const contactClosing = {
  title: 'Not ready to talk yet?',
  text: 'Take a look at our work and the services we offer first.',
  actions: [
    { label: 'See our projects', href: '/projects' },
    { label: 'Explore our services', href: '/services' },
  ],
};
