/** Blog placeholder page (/blog). Content: docs/growspark tech copy.md. */
import { site } from '../config/site';

export const blogPage = {
  titleStart: 'Our',
  titleHighlight: 'blog',
  intro: 'Practical guides on websites, online stores, mobile apps and custom software for growing businesses.',
  description: 'Guides and articles from Grow Spark Tech are coming soon.',
  empty: 'No articles have been published yet. Please check back soon.',
  cta: {
    title: 'Need a website or app for your business?',
    text: 'Get a free quote from Grow Spark Tech. Fixed price, on-time delivery, 6 months free support.',
    buttons: [
      { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' as const },
      { label: 'Get a free quote', href: '/contactus', variant: 'outline' as const },
    ],
  },
  action: { label: 'Contact us', href: '/contactus' },
};
