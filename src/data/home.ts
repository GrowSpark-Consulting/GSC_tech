/**
 * Home page content: docs/growspark tech copy.md ("Home page", sections 1–12 and the SEO table).
 * Projects come from src/data/projects.ts (the 11 portfolio projects).
 */
import { site } from '../config/site';
import { projects as allProjects } from './projects';

export interface Project {
  slug: string;
  name: string;
  /** Placeholder records only ("00"). Verified case studies publish no hours. */
  hours?: string;
  /** Short, qualified timeline from the official case study, shown instead of hours. */
  timeline?: string;
  /** Layout sample, not client work: rendered with data-placeholder. */
  placeholder?: boolean;
  industry: string[];
  type: string[];
  app: string[];
  description: string;
  /** External projects open the client site in a new tab [R: link_only]. */
  externalUrl?: string;
  /** Real screenshot of the project (public/media/projects). Without one, the labelled placeholder is shown. */
  image?: { src: string; alt: string; width: number; height: number; /** Cover crop anchor (CSS object-position); default left top. */ focus?: string };
}

/** Home copy: docs/growspark tech copy.md ("Home page"). */
const quoteHref = '#home-contact-form';

export const seo = {
  title: 'Website & App Development Company | Grow Spark Tech',
  description:
    'Websites, mobile apps and online stores for growing businesses. Fixed price, on-time delivery, 6 months free support. Websites from ₹15,000.',
};

export const hero = {
  eyebrow: 'Website · App · Online Store Development',
  /** The squiggle sits under the last word. */
  titleStart: 'Websites and apps that bring your business more',
  titleHighlight: 'customers',
  lead: 'We design and build websites, mobile apps, online stores and custom business software for small and growing businesses. Explained in plain words. Fixed price. Delivered on time.',
  primary: { label: 'Chat with us on WhatsApp', href: site.whatsapp.href, external: true },
  secondary: { label: 'Get a free quote', href: quoteHref },
  trust: ['150+ projects delivered', '6 months free support', 'Websites from ₹15,000'],
};

/** The portfolio projects, in data order (src/data/projects.ts). */
export const projects = allProjects;

export const latestProjects = { title: 'Recent work for businesses like yours', allLabel: 'See all projects', allHref: '/projects' };

/** Marquee: Websites · Mobile Apps · Online Stores · Web Apps (solid / stroke alternate). */
export const marquee = [
  { text: 'Websites', stroke: false },
  { text: 'Mobile Apps', stroke: true },
  { text: 'Online Stores', stroke: false },
  { text: 'Web Apps', stroke: true },
];

export const servicesHead = {
  title: 'What we build for you',
  intro: "Four ways we help your business grow online. Not sure which one you need? We'll tell you honestly.",
};

/** Four service rows linking to their dedicated service pages. */
export const services = [
  { id: 'website-development', title: 'Website Development', text: 'A professional website that shows up on Google and turns visitors into calls and enquiries.', price: 'From ₹15,000' },
  { id: 'ecommerce-development', title: 'Ecommerce Development', text: 'Your own online store to sell products 24/7, with online payments and delivery tracking.', price: 'From ₹30,000' },
  { id: 'mobile-app-development', title: 'Mobile App Development', text: 'An Android and iPhone app your customers download, use and come back to.', price: 'From ₹50,000' },
  { id: 'web-app-development', title: 'Web Application Development', text: 'Custom software for your business, like booking, billing or customer portals, used from any browser.', price: 'From ₹50,000' },
].map((s, i) => ({ ...s, n: String(i + 1).padStart(2, '0'), href: `/services/${s.id}` }));

/** "What changes for your business". */
export const outcomes = {
  label: 'The result',
  title: 'What changes after we build for you',
  items: [
    { title: 'Customers find you on Google', text: "people searching for what you sell land on your website, not your competitor's." },
    { title: 'You look as big as you are', text: 'a professional website builds trust before the first call.' },
    { title: 'You sell while you sleep', text: 'an online store takes orders and payments 24/7.' },
    { title: 'More enquiries, fewer missed leads', text: 'every form and WhatsApp click comes straight to you.' },
    { title: 'Less manual work', text: 'stop managing orders, bookings and customers in notebooks, Excel and WhatsApp.' },
    { title: 'Customers stay in touch', text: 'an app keeps your business on their phone.' },
    { title: 'Grow without starting over', text: 'what we build grows with your business.' },
  ],
};

/** "Businesses we build for". */
export const industries = {
  title: 'Built for businesses like yours',
  intro: "We've built for 150+ businesses across many industries.",
  items: [
    'Restaurants & Cloud Kitchens',
    'Clinics & Healthcare',
    'Schools & Training Institutes',
    'Retail & Fashion',
    'Manufacturers & Suppliers',
    'Real Estate',
    'Travel & Hotels',
    'Contractors & Construction',
    'Professional Services',
    'Startups',
  ],
};

/** "Which one do you need?": four pastel cards. */
export const featureCards = {
  titleStart: 'Website, app or online store: which one does your business',
  titleHighlight: 'need?',
  intro: "Most business owners aren't sure. Here's the simple answer.",
  cards: [
    { title: 'A website', text: 'You want people to find you on Google, trust your business and call or enquire. Right for almost every business.' },
    { title: 'An online store', text: 'You sell products and want customers to order and pay online, any time.' },
    { title: 'A mobile app', text: 'Your customers use your service often: ordering, booking, tracking or learning.' },
    { title: 'A web app / custom software', text: "Your team wastes time on manual work like bookings, billing, stock or customer records, and ready-made software doesn't fit." },
  ].map((c, i) => ({ ...c, n: i + 1 })),
  footnote: {
    before: 'Still not sure? ',
    link: { label: 'WhatsApp us your idea.', href: site.whatsapp.href },
    after: " We'll tell you what you actually need, even if it's the cheaper option.",
  },
};

/** "How it works": four steps in the dark panel. */
export const methodology = {
  titleStart: 'How we work:',
  titleStroke: '4 simple steps',
  steps: [
    { title: 'Talk to us', text: 'Tell us about your business on WhatsApp, a call or the form. Free.' },
    { title: 'Get a clear plan and price', text: "We send what we'll build, a fixed price and a delivery date. No hidden costs." },
    { title: 'We design and build', text: 'You see the design first, give feedback, and watch it come together. You approve everything.' },
    { title: 'Launch and support', text: 'We put it live, show you how to use it, and support you free for 6 months.' },
  ],
};

/** "Why Grow Spark Tech": six glass cards. */
export const why = {
  title: 'Why business owners choose Grow Spark Tech',
  intro: "We're not just developers. We understand business, so we build what helps you sell more.",
  items: [
    { title: 'No tech talk', text: "We explain everything in plain words. You always know what you're paying for." },
    { title: 'Fixed price, no surprises', text: 'You get the full price before we start. No hidden charges later.' },
    { title: 'On-time delivery', text: 'We agree a delivery date before work begins, and we stick to it.' },
    { title: '6 months free support', text: 'Something needs fixing after launch? We fix it free for 6 months.' },
    { title: 'Free business email', text: 'Look professional with email like you@yourbusiness.com. We set it up free.' },
    { title: 'Built to be found', text: 'Every website is set up for Google from day one, so customers can find you.' },
  ],
};

/** "Reviews": shown only once at least 3 real reviews exist. */
export const reviewsMinimum = 3;

/** FAQ, above the closing CTA. */
export const faq = {
  title: 'Questions business owners ask us',
  items: [
    { q: 'How much does a website cost?', a: 'A business website with us starts from ₹15,000. Online stores start from ₹30,000, and mobile or web apps from ₹50,000. You get a fixed price before we start.' },
    { q: 'How long does it take to build a website?', a: 'Most business websites are ready in 2 to 3 weeks. Online stores take 3 to 6 weeks, and apps usually 6 to 12 weeks, depending on features.' },
    { q: 'Do I need a website or an app?', a: 'Most businesses should start with a website: it helps people find you on Google. An app makes sense when customers use your service again and again, like ordering or booking.' },
    { q: "I'm not technical. Can I still work with you?", a: "Yes. Most of our clients aren't. We explain everything in simple words and handle all the technical work." },
    { q: 'Will I own my website or app?', a: 'Yes. Once the project is paid for, the website, app, content and domain belong to you.' },
    { q: 'Do you work with businesses outside India?', a: 'Yes. We work with clients in India and around the world, over WhatsApp, calls and video meetings.' },
    { q: 'What happens after my website goes live?', a: 'We support you free for 6 months: fixes, small changes and help. After that, you can choose an affordable support plan.' },
  ],
};

/** Closing CTA, in the footer panel on Home. */
export const closingCta = {
  title: 'Ready to grow your business online?',
  text: "Tell us what you have in mind. You'll get a clear plan, a fixed price and a delivery date within 24 hours.",
  buttons: [
    { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true },
    { label: 'Get a free quote', href: `/${quoteHref}` },
  ],
};

/**
 * Home contact section, between the hero and Latest projects [D 2026-12-15]. Reuses the /contactus
 * form (compact variant). Delivery is not connected yet (site.contactForm.enabled), so the notices
 * say plainly that nothing is sent and point to WhatsApp.
 */
export const homeContact = {
  id: 'home-contact-title',
  title: 'Get a free quote for your project',
  intro:
    "Tell us a little about your business. We'll reply within 24 hours with a clear plan, a fixed price and a delivery date. No obligation.",
  submitLabel: 'Send my request',
  pendingNotice:
    'Preview form: online sending is not connected yet, so this form cannot deliver messages. You can check your details here; to reach us now, message us on WhatsApp using the number under the button.',
  notConfigured:
    'Your request has not been sent. Online sending is not connected yet. Please message us on WhatsApp using the number under the button.',
  failed: 'Your request could not be sent. Please try again, or message us on WhatsApp using the number under the button.',
};
