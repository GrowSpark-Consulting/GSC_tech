/**
 * Contact page content (/contactus).
 *
 * Contact details are the verified official ones (src/data/company.ts `contactInfo`, source:
 * https://www.growsparkconsulting.com/contact/): email, phone, location, LinkedIn and Instagram.
 * No business hours are published on the official site, so none are stated.
 *
 * The form's delivery is configured in `src/config/site.ts` (`contactForm`). Until an endpoint is
 * set the form validates but never claims that a message was sent. The consent label has no
 * privacy-policy link: this site has no policy page, and the official /privacy/ returns 404.
 */
import { site } from '../config/site';

export const contactSeo = {
  title: 'Contact Grow Spark Tech | Free Project Quote',
  description:
    'WhatsApp, call or email us for a free quote. Get a clear plan, fixed price and delivery date within 24 hours.',
};

export const contactHero = {
  titleStart: 'Contact',
  titleHighlight: 'Grow Spark Tech',
  titleRest: '',
  intro:
    "Tell us about your business and what you need. You'll get a clear plan, a fixed price and a delivery date within 24 hours. Free, no obligation.",
};

/** Quote form: 5 fields (name, phone, email required; city, business name optional) on Home and /contactus. */
export const contactForm = {
  title: 'Get a free quote for your project',
  requiredNote: 'Fields marked with an asterisk (*) are required.',
  fields: {
    name: { label: 'Your name', autocomplete: 'name', maxLength: 100 },
    phone: { label: 'Phone number', autocomplete: 'tel', maxLength: 30, hint: "We'll message or call you here first" },
    email: { label: 'Email', autocomplete: 'email', maxLength: 254 },
    city: { label: 'City', autocomplete: 'address-level2', maxLength: 100 },
    company: { label: 'Business name', autocomplete: 'organization', maxLength: 120 },
  },
  submitLabel: 'Send my request',
  sendingLabel: 'Sending',
  /** Under the button: WhatsApp alternative. */
  talkPrompt: 'Prefer to talk? WhatsApp us at',
  reassurance: "Your details stay private. We'll only use them to reply to your enquiry.",
  /** Shown in the form while no delivery service is connected (site.contactForm.enabled === false). */
  pendingNotice:
    'Online sending is not connected yet, so this form cannot deliver messages. You can still check your details here; please use the contact details on this page to reach us.',
  messages: {
    invalid: 'Please check the highlighted fields.',
    notConfigured:
      'Your message has not been sent. Online sending is not connected yet. Please use the contact details on this page instead.',
    sent: "Thank you! We've received your request. We'll get back to you within 24 hours. Want a faster reply? Message us on WhatsApp.",
    failed: 'Your message could not be sent. Please try again, or use the contact details on this page.',
  },
};

export interface ContactDetail {
  label: string;
  icon: 'mail' | 'phone' | 'map-pin' | 'linkedin' | 'instagram';
  /** null until a verified value is supplied (renders "To be confirmed"). */
  value: string | null;
  /** Link for a verified value, e.g. "mailto:…" or "tel:…". */
  href?: string;
  /** External profile: opens in a new tab. */
  external?: boolean;
}

export const contactDetails = {
  title: 'Other ways to reach us',
  intro: 'Message us any time on WhatsApp, call us or send an email.',
  pendingLabel: 'To be confirmed',
  items: [
    { label: 'WhatsApp (fastest)', icon: 'phone', value: site.whatsapp.display, href: site.whatsapp.href, external: true },
    { label: 'Call us', icon: 'phone', value: site.whatsapp.display, href: 'tel:+918304049275' },
    { label: 'Email', icon: 'mail', value: 'info@growspark.tech', href: 'mailto:info@growspark.tech' },
    { label: 'Office', icon: 'map-pin', value: 'Urapakkam, Chennai 603211, Tamil Nadu, India' },
    { label: 'Working hours', icon: 'map-pin', value: 'Mon–Sat, 9:30 AM – 7:00 PM IST (international calls scheduled in your time zone)' },
  ] as ContactDetail[],
};

/** Closing CTA: a different next step from the footer's "Request Business Assessment", which points back here. */
export const contactClosing = {
  title: 'Not ready to talk yet?',
  text: 'Take a look at our work and the services we offer first.',
  actions: [
    { label: 'See our projects', href: '/projects' },
    { label: 'Explore our services', href: '/services' },
  ],
};
