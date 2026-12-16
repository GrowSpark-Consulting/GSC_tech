/**
 * Services hub (/services) and service detail pages (/services/<slug>).
 * Authoritative content source: docs/growspark tech copy.md.
 */
import { site } from '../config/site';

export interface Service {
  /** Two-digit display number, "01"–"04". */
  n: string;
  /** Route slug and anchor id (e.g. "website-development"). */
  id: string;
  title: string;
  /** Starting price label shown in the card header (e.g. "From ₹15,000"). */
  category: string;
  description: string;
  /** Included capabilities shown as badges. */
  tags: string[];
  ctaLabel: string;
  href: string;
}

export interface ServiceDetail {
  slug: string;
  seo: { title: string; description: string };
  hero: {
    titleStart: string;
    titleHighlight: string;
    titleRest?: string;
    intro: string;
  };
  whySection: {
    title: string;
    paragraphs?: string[];
    bullets?: string[];
  };
  whatYouGet: {
    label: string;
    title: string;
    items: { title: string; text: string }[];
  };
  typesSection: {
    title: string;
    intro?: string;
    items: string[];
    /** Optional two-column table for Web Application Development ("You want to..." -> "We build"). */
    pairs?: { need: string; solution: string }[];
  };
  pricingAndTimeline: {
    n: number;
    title: string;
    text: string;
  }[];
  faq: {
    title: string;
    intro: string;
    items: { q: string; a: string }[];
  };
  closingCta: {
    title: string;
    text: string;
    buttons: { label: string; href: string; external?: boolean; variant?: 'primary' | 'outline' }[];
  };
}

export const servicesSeo = {
  title: 'Website, App & Ecommerce Development Services',
  description:
    'Website, ecommerce, mobile app and custom web app development for small and medium businesses. Plain words, fixed price. Get a free quote.',
};

export const servicesHero = {
  titleHighlight: 'Website, App',
  titleRest: 'and Online Store Development Services',
  intro: 'Everything your business needs to grow online, built by one team, at a fixed price, delivered on time.',
  primary: { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true },
  secondary: { label: 'Get a free quote', href: '/contactus' },
};

export const servicesOverview = {
  titleStart: 'What we',
  titleStroke: 'build',
};

const list: Omit<Service, 'n' | 'href'>[] = [
  {
    id: 'website-development',
    title: 'Website Development',
    category: 'From ₹15,000',
    description: 'A fast, professional website that shows up on Google and turns visitors into enquiries.',
    tags: ['Mobile-friendly design', 'Google setup', 'WhatsApp & call buttons', 'Enquiry forms', 'Free business email'],
    ctaLabel: 'Website development',
  },
  {
    id: 'ecommerce-development',
    title: 'Ecommerce Development',
    category: 'From ₹30,000',
    description: 'Your own online store with product pages, online payments, orders and delivery updates.',
    tags: ['Payment gateway', 'Order management', 'Discount codes', 'Stock tracking', 'Free business email'],
    ctaLabel: 'Online store development',
  },
  {
    id: 'mobile-app-development',
    title: 'Mobile App Development',
    category: 'From ₹50,000',
    description: 'Android and iPhone apps your customers download and use again and again.',
    tags: ['App design', 'Notifications', 'Login & payments', 'Google Play & App Store'],
    ctaLabel: 'Mobile app development',
  },
  {
    id: 'web-app-development',
    title: 'Web Application Development',
    category: 'From ₹50,000',
    description: 'Custom software built around how your business works, used from any computer or phone browser.',
    tags: ['Booking systems', 'Customer portals', 'Billing & stock', 'Reports'],
    ctaLabel: 'Web app development',
  },
];

export const services: Service[] = list.map((s, i) => ({
  ...s,
  n: String(i + 1).padStart(2, '0'),
  href: `/services/${s.id}`,
}));

/** "Included with every project" (docs/growspark tech copy.md, Services page). */
export const includedWithEveryProject = {
  label: 'Every project',
  title: 'Included with every project',
  items: [
    { title: 'Fixed price agreed before we start', text: 'You know the full cost upfront with no hidden surprises.' },
    { title: 'Delivery date agreed before we start', text: 'We commit to a clear launch schedule from day one.' },
    { title: 'Free business email setup', text: 'Look professional with email like you@yourbusiness.com.' },
    { title: '6 months free support after launch', text: 'Something needs fixing after launch? We handle it free.' },
    { title: 'You own everything we build', text: 'Your website, app, content and domain belong to you.' },
    { title: 'One person to talk to from start to finish', text: 'Clear communication in plain words throughout the project.' },
  ],
};

/** Services hub FAQ (docs/growspark tech copy.md, Services page). */
export const servicesFaq = {
  title: 'Frequently asked questions',
  intro: 'Common questions about our website, online store and app development services.',
  items: [
    {
      q: "What's the difference between a website and a web app?",
      a: 'A website tells people about your business and brings enquiries. A web app is software your customers or staff use to get work done, like booking, ordering or billing.',
    },
    {
      q: 'Can you redesign my existing website?',
      a: 'Yes. We can redesign an old website, make it faster and mobile-friendly, and keep your Google rankings.',
    },
    {
      q: 'Do you also do hosting and domain?',
      a: 'Yes. We can register your domain and set up hosting, or work with what you already have.',
    },
    {
      q: 'Can I start small and add features later?',
      a: "Yes. Many clients start with a website and add an online store or app later. We build so that's easy.",
    },
  ],
};

export const servicesClosingCta = {
  title: 'Not sure which service you need?',
  text: "WhatsApp us. We'll recommend the right one for your business and budget.",
  buttons: [
    { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' as const },
    { label: 'Get a free quote', href: '/contactus', variant: 'outline' as const },
  ],
};

export const serviceDetails: ServiceDetail[] = [
  {
    slug: 'website-development',
    seo: {
      title: 'Website Development Company | From ₹15,000',
      description:
        'Professional business websites that rank on Google and bring enquiries. Ready in 2–3 weeks, free business email and 6 months free support.',
    },
    hero: {
      titleStart: 'Website Development for',
      titleHighlight: 'Small and Growing',
      titleRest: 'Businesses',
      intro:
        'A professional website that helps customers find you on Google, trust your business and contact you. From ₹15,000, ready in 2–3 weeks.',
    },
    whySection: {
      title: 'Why your business needs a website',
      paragraphs: [
        'When people hear about your business, the first thing they do is search for you on Google. A good website answers their questions, shows your work and makes it easy to call or WhatsApp you. Without one, those customers go to a competitor who has one.',
      ],
    },
    whatYouGet: {
      label: 'Deliverables',
      title: 'What you get',
      items: [
        { title: 'Professional responsive design', text: 'A design that looks professional on phones, tablets and computers.' },
        { title: 'Set up for Google', text: 'Set up for Google so people searching for your service can find you.' },
        { title: 'WhatsApp, call and enquiry buttons', text: 'WhatsApp, call and enquiry buttons on every page.' },
        { title: 'Fast loading', text: "Fast loading, so visitors don't leave while waiting." },
        { title: 'Easy updates', text: 'Change text, photos and prices yourself, or ask us.' },
        { title: 'Free business email', text: 'Free business email, like you@yourbusiness.com.' },
        { title: 'Google Business Profile & Maps', text: 'Google Business Profile and Google Maps connection.' },
        { title: '6 months free support', text: '6 months free support after launch.' },
      ],
    },
    typesSection: {
      title: 'Websites we build',
      items: [
        'Business and company websites',
        'Service business websites',
        'Portfolio and gallery websites',
        'Landing pages for ads',
        'Websites with a blog',
        'Website redesigns',
      ],
    },
    pricingAndTimeline: [
      {
        n: 1,
        title: 'How much does a website cost?',
        text: 'A business website with Grow Spark Tech starts from ₹15,000. The final price depends on the number of pages, features like booking or a blog, and whether you need us to write the content. You get a fixed quote before we start.',
      },
      {
        n: 2,
        title: 'How long does it take?',
        text: 'Most business websites are ready in 2 to 3 weeks. Larger websites with many pages or special features take 4 to 6 weeks. We give you a delivery date before we begin.',
      },
    ],
    faq: {
      title: 'Frequently asked questions',
      intro: 'Common questions about website development, timelines and ownership.',
      items: [
        {
          q: 'Do I need to provide the content and photos?',
          a: 'It helps if you have them. If not, we can write the content for you and use quality stock photos.',
        },
        {
          q: 'Can I update the website myself?',
          a: "Yes. We show you how to change text, photos and prices. Or just send us a WhatsApp and we'll do it.",
        },
        {
          q: 'Will my website show up on Google?',
          a: 'We set up every website the way Google likes: clear page titles, fast loading and mobile-friendly design. Ranking at the top also depends on content and time, and we can help with that too.',
        },
        {
          q: 'Do you provide domain and hosting?',
          a: 'Yes. We can register your domain name and set up reliable hosting, or use the ones you already have.',
        },
        {
          q: 'Can you redesign my old website?',
          a: "Yes. We'll give it a modern look, make it faster and keep the pages Google already knows.",
        },
      ],
    },
    closingCta: {
      title: "Let's build a website your customers trust.",
      text: 'WhatsApp us today and get a free quote within 24 hours.',
      buttons: [
        { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' },
        { label: 'Get a free quote', href: '/contactus', variant: 'outline' },
      ],
    },
  },
  {
    slug: 'web-app-development',
    seo: {
      title: 'Custom Web Application Development | Grow Spark Tech',
      description:
        'Custom booking, billing, CRM and business management software built around how you work. From ₹50,000. Free consultation.',
    },
    hero: {
      titleStart: 'Custom Web Application Development for',
      titleHighlight: 'Your Business',
      intro:
        'Software built around how your business works, not the other way around. Replace notebooks, Excel sheets and WhatsApp chaos with one simple system. From ₹50,000.',
    },
    whySection: {
      title: 'What is a web application & signs you need one',
      paragraphs: [
        'A web application is software that you and your team or customers open in a browser, on a computer or phone, to get work done. Think of an online booking system, a customer portal or a billing dashboard. Nothing to install. Log in from anywhere.',
      ],
      bullets: [
        'Orders, bookings or customer details are spread across Excel, notebooks and WhatsApp',
        'Your team spends hours on the same manual work every day',
        "You can't see how your business is doing without asking someone",
        "Ready-made software is too expensive, too complicated or doesn't fit how you work",
      ],
    },
    whatYouGet: {
      label: 'Deliverables',
      title: 'What you get',
      items: [
        { title: 'Built for your exact process', text: 'Built for your exact process, with only the features you need.' },
        { title: 'Simple screens', text: 'Simple screens your team can learn in a day.' },
        { title: 'Works on any device', text: 'Works on computers, tablets and phones.' },
        { title: 'Role-based secure logins', text: 'Secure logins with different access for owners, staff and customers.' },
        { title: 'Connects with your tools', text: 'Connects with WhatsApp, email, payment gateways and tools you already use.' },
        { title: '6 months free support', text: '6 months free support after launch.' },
      ],
    },
    typesSection: {
      title: 'What we can build for you',
      items: [
        'Booking and scheduling system',
        'Customer management (CRM)',
        'Billing and invoicing system',
        'Inventory and order management',
        'Customer or member portal',
        'Staff and task management',
        'Business dashboard and reports',
        'Learning or membership platform',
      ],
      pairs: [
        { need: 'Take bookings and appointments online', solution: 'Booking and scheduling system' },
        { need: 'Manage customers and follow-ups', solution: 'Customer management (CRM)' },
        { need: 'Create invoices and track payments', solution: 'Billing and invoicing system' },
        { need: 'Track stock, orders and suppliers', solution: 'Inventory and order management' },
        { need: 'Give customers their own login', solution: 'Customer or member portal' },
        { need: 'Manage staff, tasks and attendance', solution: 'Staff and task management' },
        { need: 'See your numbers in one place', solution: 'Business dashboard and reports' },
        { need: 'Run courses or memberships online', solution: 'Learning or membership platform' },
      ],
    },
    pricingAndTimeline: [
      {
        n: 1,
        title: 'How much does custom software cost?',
        text: 'Custom web applications start from ₹50,000. The price depends on how many features and user types you need. We often suggest starting with the most important features first, then adding more as your business grows.',
      },
      {
        n: 2,
        title: 'How long does it take?',
        text: 'A focused first version usually takes 6 to 10 weeks. Larger systems are built and delivered in stages, so you start using it sooner.',
      },
    ],
    faq: {
      title: 'Frequently asked questions',
      intro: 'Common questions about custom web applications, security and scaling.',
      items: [
        {
          q: 'Why not just use ready-made software?',
          a: "Ready-made software works for many businesses. Custom software makes sense when you pay for features you don't use, or it can't handle how your business actually works. We'll tell you honestly which is better for you.",
        },
        {
          q: 'Will my data be safe?',
          a: 'Yes. We use secure logins, encrypted connections and regular backups. Only the people you allow can see your data.',
        },
        {
          q: 'Can it grow with my business?',
          a: 'Yes. We build it so new features, users and branches can be added later.',
        },
        {
          q: 'Can you turn the web app into a mobile app later?',
          a: 'Yes. Many clients start with a web app and add an Android and iPhone app later.',
        },
      ],
    },
    closingCta: {
      title: 'Tell us how your business works today.',
      text: "We'll show you how a simple system can save hours every week. WhatsApp us for a free consultation.",
      buttons: [
        { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' },
        { label: 'Get a free quote', href: '/contactus', variant: 'outline' },
      ],
    },
  },
  {
    slug: 'mobile-app-development',
    seo: {
      title: 'Android & iPhone App Development | From ₹50,000',
      description:
        'We design, build and publish mobile apps for Android and iPhone. One app for both, fixed price, 6 months free support.',
    },
    hero: {
      titleStart: 'Mobile App Development for',
      titleHighlight: 'Android and iPhone',
      intro:
        "Put your business on your customers' phones. We design, build and launch apps people actually use, on Google Play and the App Store. From ₹50,000.",
    },
    whySection: {
      title: 'Does your business need a mobile app?',
      paragraphs: [
        "An app is worth it when your customers use your service often: ordering, booking, tracking, learning or earning rewards. It keeps your brand on their home screen and lets you send offers straight to their phone. If people only visit you once or twice, a website is usually the better start, and we'll tell you so.",
      ],
    },
    whatYouGet: {
      label: 'Deliverables',
      title: 'What you get',
      items: [
        { title: 'One app for Android & iPhone', text: "One app for both Android and iPhone, so you don't pay twice." },
        { title: 'Simple, clean design', text: 'Simple, clean design that customers understand without help.' },
        { title: 'Push notifications', text: 'Notifications to send offers, reminders and updates.' },
        { title: 'Essential features', text: 'Login, payments, chat, maps and other features as you need them.' },
        { title: 'Admin panel', text: 'An admin panel to manage users, orders and content.' },
        { title: 'App store publishing', text: 'We publish it on Google Play and the App Store for you.' },
        { title: '6 months free support', text: '6 months free support after launch.' },
      ],
    },
    typesSection: {
      title: 'Apps we build',
      items: [
        'Ordering and delivery apps (food, groceries, products)',
        'Booking and appointment apps (clinics, salons, services)',
        'Learning and course apps (schools, coaches, institutes)',
        'Customer loyalty and rewards apps',
        'Staff and field team apps (attendance, tasks, sales visits)',
        'Community, matrimony and membership apps',
      ],
    },
    pricingAndTimeline: [
      {
        n: 1,
        title: 'How much does it cost to build an app?',
        text: 'Mobile apps with Grow Spark Tech start from ₹50,000. The cost depends on the features, the number of screens and whether you need an admin panel. We help you plan a first version with the most important features, so you launch faster and spend less.',
      },
      {
        n: 2,
        title: 'How long does it take to build an app?',
        text: 'Most apps take 6 to 12 weeks, from design to going live on the app stores. You see and test the app throughout, before launch.',
      },
    ],
    faq: {
      title: 'Frequently asked questions',
      intro: 'Common questions about Android & iPhone app development, publishing and NDAs.',
      items: [
        {
          q: 'Will the app work on both Android and iPhone?',
          a: 'Yes. We build one app that works on both, which saves you time and money.',
        },
        {
          q: 'Who puts the app on Google Play and the App Store?',
          a: 'We do. We handle the full publishing process. You only need your own developer accounts, and we help you create them.',
        },
        {
          q: 'Can I update the app after launch?',
          a: 'Yes. Content, products and offers can be changed from the admin panel. New features can be added any time.',
        },
        {
          q: 'I already have a website. Can the app connect to it?',
          a: 'Yes. Your app can share the same products, customers and orders as your website or online store.',
        },
        {
          q: 'Do you sign an NDA to protect my idea?',
          a: "Yes. We're happy to sign a non-disclosure agreement before you share your idea.",
        },
      ],
    },
    closingCta: {
      title: 'Have an app idea?',
      text: "Tell us about it on WhatsApp. We'll tell you what it takes, how much it costs and how long it will take, for free.",
      buttons: [
        { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' },
        { label: 'Get a free quote', href: '/contactus', variant: 'outline' },
      ],
    },
  },
  {
    slug: 'ecommerce-development',
    seo: {
      title: 'Ecommerce Website Development | From ₹30,000',
      description:
        'Your own online store with UPI and card payments, order tracking and easy product updates. No commission on sales. Free quote in 24 hours.',
    },
    hero: {
      titleStart: 'Ecommerce Website Development:',
      titleHighlight: 'Your Own Online Store',
      intro:
        'Sell your products online 24/7 with a store you own. Online payments, order tracking and easy product updates, all set up for you. From ₹30,000.',
    },
    whySection: {
      title: 'Why sell from your own online store?',
      paragraphs: [
        'Marketplaces take a commission on every sale and own your customers. Your own store keeps more profit in your pocket, builds your brand and lets you sell again to the same customers through offers and reminders.',
      ],
    },
    whatYouGet: {
      label: 'Deliverables',
      title: 'What you get',
      items: [
        { title: 'Mobile-first store design', text: 'A beautiful store that works perfectly on mobile, where most people shop.' },
        { title: 'Online payments', text: 'UPI, cards, net banking and wallets (plus international payments for global sales).' },
        { title: 'Cash on delivery', text: 'Cash on delivery option.' },
        { title: 'Easy product management', text: 'Add products, prices, photos and stock yourself.' },
        { title: 'Order & delivery tracking', text: 'Order and delivery tracking with automatic customer updates.' },
        { title: 'Discount codes and offers', text: 'Discount codes and offers to boost sales.' },
        { title: 'WhatsApp order alerts', text: 'WhatsApp order alerts so you never miss a sale.' },
        { title: 'Set up for Google', text: 'Set up for Google so shoppers can find your products.' },
        { title: 'Email & 6 months support', text: 'Free business email and 6 months free support.' },
      ],
    },
    typesSection: {
      title: 'Stores we build',
      items: [
        'Fashion and clothing',
        'Food, grocery and home-made products',
        'Handicrafts and gifts',
        'Electronics and accessories',
        'Beauty and wellness',
        'Wholesale and B2B ordering',
        'Shopify stores and custom stores',
      ],
    },
    pricingAndTimeline: [
      {
        n: 1,
        title: 'How much does an ecommerce website cost?',
        text: 'An online store with Grow Spark Tech starts from ₹30,000. The cost depends on the number of products, payment and delivery options, and any custom features. You get a fixed quote before we start, with no commission on your sales.',
      },
      {
        n: 2,
        title: 'How long does it take?',
        text: 'Most online stores are ready in 3 to 6 weeks. If you have your product photos and details ready, it can be faster.',
      },
    ],
    faq: {
      title: 'Frequently asked questions',
      intro: 'Common questions about online stores, payments and shipping.',
      items: [
        {
          q: 'Shopify or a custom store: which is better for me?',
          a: "Shopify is great for getting started quickly with a monthly plan. A custom store has no monthly platform fee and more freedom. We'll recommend the right one for your products and budget.",
        },
        {
          q: 'Can I manage products and orders myself?',
          a: "Yes. You get a simple dashboard to add products, change prices and manage orders. We'll train you on it.",
        },
        {
          q: 'Which payment methods can my customers use?',
          a: 'UPI, debit and credit cards, net banking, wallets and cash on delivery. For international customers, we can add global payment options.',
        },
        {
          q: 'Can you connect my store with delivery partners?',
          a: 'Yes. We can connect your store with shipping services so you can print labels and track deliveries easily.',
        },
        {
          q: 'Can I sell on my store and on Amazon or Flipkart together?',
          a: 'Yes. Many clients do both. Your own store helps you build repeat customers without paying marketplace commission.',
        },
      ],
    },
    closingCta: {
      title: 'Ready to start selling online?',
      text: "WhatsApp us your product list and we'll send a plan and fixed quote within 24 hours.",
      buttons: [
        { label: 'Chat on WhatsApp', href: site.whatsapp.href, external: true, variant: 'primary' },
        { label: 'Get a free quote', href: '/contactus', variant: 'outline' },
      ],
    },
  },
];
