# GSC_tech

Grow Spark Consulting website: a standalone rebuild that reproduces the visual design and interactions of a reference site, without any of its proprietary assets. Company content comes from the official site, https://www.growsparkconsulting.com/ (see *Official company content* below).

**Stack:** Astro 7 (static output), TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger, Lenis (behind a flag), Swiper (from Phase 5).

## Official company content (2026-12-14)

Placeholder company information was replaced with verified content from the official website. **The official site is the source of truth.** No third-party source was used, and nothing was invented: no statistics, client names, testimonials, ratings, certifications, partnerships, years of experience or awards. All company facts live in one module, `src/data/company.ts`, which names the official page each record comes from (`SOURCES`). Home, About, Services, Contact, the footer and the site config all read from it.

| Fact | Value | Source |
|---|---|---|
| Company | Grow Spark Consulting ("Grow Spark") | /, /about/ |
| Positioning | Business Transformation Consulting. A modern AI & digital transformation consultancy, built for founders who move fast | /, /about/ |
| Headline | "Building companies that outperform their competition." | / |
| Core disciplines | Strategy · Technology · Execution | / |
| Mission | One accountable partner for the full path from decision to delivery: business strategy, AI and software engineering under a single disciplined framework | /about/ |
| Methodology | **Grow Spark Business Transformation Framework™**: 01 Discover, 02 Diagnose, 03 Design, 04 Deploy, 05 Drive | /, /framework/, /solutions/ |
| Principles | Execution Is The Strategy · Diagnose Before You Prescribe · Technology Serves The Business · Results Should Be Verifiable | /about/ |
| Outcomes | Revenue Growth, Operational Excellence, AI Adoption, Premium Brand Positioning, Scalable Systems, Leadership Alignment, Digital Transformation, Customer Experience, Enterprise Value Creation | / |
| Ways of creating value | Build · Transform · Scale | / |
| Why Grow Spark | Business-First Approach, Independent Recommendations, A Defined Methodology, Long-Term Partnerships, Measurable Outcomes, Executive-Level Advisory | /, /about/ |
| Industries | Manufacturing, Healthcare, Retail, Education, Professional Services, Technology, Construction, Hospitality | /, /industries/ |
| Technology & AI | AI Agents & Automation, Cloud & Enterprise Systems, Modern Software Engineering, Legacy Modernization | /about/ |
| Email | info@growsparkconsulting.com (`mailto:info@growsparkconsulting.com`) | /contact/ |
| Phone | +91 63814 61106 (`tel:+916381461106`) | /contact/ |
| Location | Urapakkam, Chennai — 603211, India | /contact/ |
| Social | LinkedIn `https://www.linkedin.com/company/growsparkconsulting`, Instagram `https://www.instagram.com/growsparkconsulting/` (exact hrefs from the official Contact page and footer) | /contact/ |

**Leadership** (/leadership/, /): Pragadeesh, Founder & Growth Strategist (Strategy · Growth · Founder Engagements). Susshinder S.A., Co-Founder & Chief Marketing Officer (Marketing Strategy · Brand · Customer Acquisition · Market Research). Raja V., Co-Founder, Technology & Operations (Positioning · Systems · Websites · Automation · AI Tools · Delivery · Operations). Portraits are the official files (`/pragadeesh.jpg`, `/susshinder.png`, `/raja.png` on the official site), resized to 720 px WebP in `public/media/team/` (18–27 KB). Bios are limited to the official one-liners.

**Services** (`src/data/services.ts`; sources /about/ "Technology & AI", /solutions/, the leadership "Leads" tags): Business Transformation Strategy, AI Agents & Automation, CRM & ERP Implementation, Cloud & Enterprise Systems, Custom Software Development, Web Development, SaaS Product Development, Mobile App Development, Legacy Modernization, Marketing Strategy & Customer Acquisition. Descriptions state the business problem each service addresses.

**Case studies** (/case-studies/): two official case studies back project records, summarised with their qualifiers kept:
- `/projects/cloud-kitchen`: Food & Beverage. Payback of more than six years "under the assumptions tested". Three locations after eight months, *reported*. Financial figures are not published.
- `/projects/water-manufacturer`: Manufacturing & Distribution. *Approximate* margin of 3–5% before, about 20% roughly six months after implementation.

**Removed or not used, because it could not be verified:**
- The official **"Founder Dependency"** case study is labelled *"Illustrative case study … not a claim about an actual client"*, so it is not presented as an engagement.
- The brief's **E-commerce & D2C (women's fashion)** case does not exist on the official site. The only related material is the white paper "Revenue Without Profit" (/rnd/), which describes no client, so no record was created.
- **Homepage counters** (they display 0 on the official site): not reproduced.
- **Testimonials:** the official site publishes none. Home's 9 placeholder testimonials and 6 client-logo placeholders were removed; /reviews has no quotes (see below).
- **Privacy policy:** the official `/privacy/` returns **404**, and this site has no policy page, so the contact consent label has no link. The cookie bar's link to the nonexistent `/cookie-policy` was removed too (`site.cookies.policyHref: null`).
- **Behance / Dribbble / YouTube** placeholder profiles: the official site links only LinkedIn and Instagram.
- **`/calculator`:** Home's "Get an instant estimate" panel (a 404 link) now presents the methodology and links to `/services#framework`.

**Placeholders still remaining, and why:**
| What | Where | Why |
|---|---|---|
| 12 project records ("Placeholder project Bravo" … "November") | `src/data/projects.ts` (`placeholder: true`) | No further engagements are published officially. They are kept, clearly named and flagged, so the filter, search and Load more keep working; they can be removed when real work is supplied. |
| Project images (every card, and the placeholder case-study bodies) | `ProjectCard`, `CaseStudy` | No project imagery, screenshots or client logos exist. The two verified case studies render without image blocks. |
| Group team photo | `src/data/about.ts` `team.photo` | None supplied. It is no longer rendered: the individual official portraits replace it. |
| Customer testimonials | `src/data/reviews.ts` (`testimonials = []`) | None supplied or approved. |
| Brand logo files | `src/components/layout/Logo.astro`, `Wordmark.astro` | The text logo and outline wordmark are still generated from `site.brand.name` ("Grow Spark" / "consulting"). The official `/logo/gsc-white.png` was not imported. |
| Contact form delivery | `api/contact.ts` | Built, but inactive until `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` are set in Vercel (see Vercel deployment). |
| Privacy and cookie policy pages | none | They don't exist (see above). |

Things to confirm before launch: the right to use the leadership portraits (taken from the official site); whether the ten service descriptions match how Grow Spark wants each offering worded; and whether the placeholder projects should be removed from public view.

## Repository layout

```
GSC_tech/
├── src/
│   ├── config/site.ts       # brand placeholders, feature flags, contact-form config
│   ├── styles/              # global.css (design tokens), typography, effects, components
│   ├── layouts/             # BaseLayout
│   ├── components/ui/       # primitives (Button, Badge, GlassCard, BackgroundVideo, …)
│   ├── scripts/             # motion bootstrap, reveals, particles, background-video loader
│   └── pages/               # routes (+ /_styleguide, unlinked, noindex)
├── public/media/video/      # locally supplied video loops + posters (git-ignored, see below)
├── docs/                    # video-integration.md (placement, optimisation, hosting)
└── tests/
    ├── unit/                # Vitest: text splitter, asset hygiene
    └── e2e/                 # Playwright at 1440 / 820 / 390 px
```

### Research is kept out of this repository
The reverse-engineering research and blueprints are the source of truth, but they are **not** part of the codebase. They include screenshots and raw captures of a third-party site, and this repository is public. They live read-only at `C:\Users\PC\reverse-engineering\` (13 Markdown documents plus `screenshots/` and `raw/`).

`tests/unit/assetHygiene.test.ts` fails the build if an original proprietary asset name, an env/key file or research captures could be committed. It checks what Git would include (tracked + untracked-not-ignored), so git-ignored local media is allowed on disk but can never be staged. It also checks that `public/media/video/` stays ignored.

### Background video media (local only, not in Git)
The four background loops (`waves-loop`, `fish-2`, `jelly-2`, `bottom`) were supplied with the owner's permission. Their licence and repository policy are still pending, so they are **never committed**:

- The originals stay untouched in the repo root (git-ignored by `/*.mp4`, `/*.webm`).
- The site serves byte-identical copies plus poster stills from `public/media/video/` (git-ignored).
- To set up on a new machine: create `public/media/video/`, copy the four `.mp4` files into it, and add the posters. Commands for the posters, optimised derivatives and hosting are in [`docs/video-integration.md`](docs/video-integration.md) §10–§11.
- Without the files the site still builds and works: the top falls back to the CSS light, and the other loops simply don't render. The video e2e tests skip playback checks.

## Commands

| Command | |
|---|---|
| `npm ci` | install |
| `npm run dev` | dev server |
| `npm test` | astro check → eslint → vitest → build → Playwright |
| `npm run test:e2e` | e2e only (after a build); screenshots in `tests/visual/__out__/` (git-ignored) |

## Configuration
- `src/data/company.ts`: verified company facts with their official source pages (identity, contact, leadership, principles, framework, outcomes, industries, documentation format).
- `src/config/site.ts`: brand name, footer CTA, footer contact column and social profiles (all from `company.ts`), feature flags (`lenis: false`, `particles`, `grain`), Formspree contact form (disabled until `endpoint` is set), and `media`: the four background loops (`waves`, `services`, `clients`, `footer`), each with `mp4`/`webm`, `poster` and `startAt`. Set an entry to `null` to remove that loop.
- `src/styles/global.css`: design tokens. Dividers use `--divider-width` (2px; set to `0` to remove every divider).

## Vercel deployment
- Configured via [`vercel.json`](vercel.json) (`framework: "astro"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, `cleanUrls: true`, `trailingSlash: false`, security headers, and cache headers for `/_astro/*` and `/media/*`).
- Custom 404 page at `src/pages/404.astro` (`dist/404.html`), favicon at `public/favicon.svg`, `src/pages/robots.txt.ts`, and `src/pages/sitemap.xml.ts`.
- Environment variables (see [`.env.example`](.env.example)):
  - `SITE_URL` (optional; falls back to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` on Vercel).
  - `RESEND_API_KEY` and `CONTACT_FROM_EMAIL`: contact form email to info@growspark.tech through [Resend](https://resend.com). The sender must be on a domain verified in Resend. Redeploy after setting them: the build switches the form on only when both exist.
  - `PUBLIC_FORMSPREE_ENDPOINT` (optional alternative, used only when the two above are not set).
  - `SANITY_*`: see [`sanity/README.md`](sanity/README.md), which also documents the rebuild webhook.
- `api/contact.ts` is a Vercel Function, so `astro dev` and `astro preview` do not serve it; use a Vercel preview deployment to try it.

## Decisions (2026-12-11)
- Heading font: **Syne** (OFL), a free substitute for the commercial Obviously.
- 2px dividers kept through a configurable token.
- Lenis disabled to preserve native scrolling; it is lazy-loaded only when enabled.
- Contact form: email through Resend (2026-12-22); Formspree remains as an alternative. Off until configured.
- Background videos (approved): the original placements and geometry. Video plays only at ≥ 768 px; below that, the waves layer shows a 21 KB poster still. Lazy-loaded, played only while visible, posters only under reduced motion. Media stays out of Git.

## Roadmap progress
| Phase | Status |
|---|---|
| 0 Setup (done as part of 1) · 1 Foundations | approved (Gate 1) |
| 2 Layout shell | approved (Gate 2), merged |
| 3 Home | built; video integration approved (2026-12-11); awaiting Gate 3 |
| About (page 1 of the agreed page order) | built on `feature/about-us`, awaiting approval |
| Projects listing (`/projects`) | approved (Gate 4a), committed on `feature/projects` |
| Project detail pages (`/projects/<slug>`) | built on `feature/projects`, awaiting approval (Gate 4b) |
| Services (`/services`) | approved (Gate 5), committed on `feature/services`; navigation corrections awaiting approval |
| Contact (`/contactus`) | approved; uncommitted on `feature/services`; form delivery pending |
| Reviews (`/reviews`) | built on `feature/services` (uncommitted), awaiting approval; no genuine testimonials yet |

### Navigation & IA update (2026-12-14)
- **Header & mobile menu order:** `home` (`/`) → `about us` (`/about-us`) → `projects` (`/projects`) → `services` (`/services`) → `reviews` (`/reviews`) → `contact` (`/contactus`). **Every item is a direct link; there is no dropdown or submenu** on desktop or mobile.
- **Footer navigation column:** `Home`, `About us`, `Projects`, `Services`, `Reviews`, `Contact us` (same order as the header).
- **Footer services column:** Business Transformation Strategy, AI Agents & Automation, CRM & ERP Implementation, Custom Software Development, Marketing Strategy & Customer Acquisition (updated 2026-12-14; formerly Website Design, Web Development, Mobile App Development, AI Integration and Automation, SEO and Search Optimization).
- **Footer "Offices" column → "Contact"** (2026-12-14): the official email (mailto), phone (tel) and location. **Footer CTA:** "Ready to Transform Your Business?" → "Request Business Assessment" (`/contactus`), from the official closing CTA. Each links to its card on the overview (`/services#<id>`). They replace the original's Web design / Logo design / Photography / SEO / Marketing links, which pointed at unbuilt `/services/web-design` pages. Edit `footerServiceIds` in `src/data/navigation.ts` to change the selection.
- **Dormant dropdown support:** `NavGroup`, the header's group markup and the click-to-open logic in `src/scripts/header.ts` are kept but unused (no item is a group). They are covered by a unit test only. They can be deleted in a later cleanup.
- **Link check:** `shell.spec` resolves every header and footer link. Every destination now exists (`/contactus` and `/reviews` are built), so no link may be missing; anchors must exist on their target page.
- **Removed from navigation:** `Calculator` and `Tools` removed from desktop navigation, mobile navigation, and related menus.
- **Dependency check:** `src/pages/calculator.astro` and `src/pages/tools.astro` do not exist in the repository. ~~`src/data/home.ts` (`estimate.button.href: '/calculator'`) is retained…~~ Resolved 2026-12-14: that panel now presents the methodology and links to `/services#framework`. No `/calculator` or `/tools` link remains.

### Phase 1 assumptions and deviations
- `.badge--title` uses Syne 400 (the original requests weight 100, which Syne lacks); its white text colour is unverified.
- Right-pointing arrow-only button: hover rotation undocumented, so it stays at 0°.
- Process-slider fade-mask stops (70% → transparent) are not from the research.
- `container-fluid` follows the documented `px-2 / lg:px-4`; it measures 1392 px at 1440 vs 1376 px on the original.
- Only Chromium is tested so far; Firefox/WebKit and Lighthouse runs belong to Phase 10.

### Phase 2 assumptions and deviations
- Logo and outline wordmarks are generated from `site.brand.name` until brand assets exist.
- Footer CTA copy, offices (3 placeholders) and social profile URLs are placeholders in `src/config/site.ts`.
- ~~No licensed video yet~~ Superseded in Phase 3: the supplied loops are integrated (see Phase 3 below). The CSS waves light remains the fallback when the media is absent.
- Language bar omitted until i18n (Phase 11). ~~SEO / Marketing footer links target `#seo` / `#marketing` anchors on the web-design page~~ Superseded 2026-12-14: footer services link to cards on `/services` (see Navigation & IA update).
- Nav link spacing follows the screenshot (~48 px), not the documented `0 .5rem` padding.
- Consent cookie `site_consent` (180 days, versioned): the original's duration is unknown. There is no "change preferences" control yet; clear the cookie to see the bar again.
- Links to pages not yet built (about, projects, services, …, cookie policy) return 404 until their phases.

### Phase 3 assumptions and deviations
- ~~All home content is placeholder (decision C)~~ Superseded 2026-12-14: Home content is official (see *Official company content*). Section slots, in the original order: hero (official tagline; H1 widened to 58 rem so it sets in three lines) → Latest projects (from `src/data/projects.ts`, the two case studies first, so the old `/projects/project-N` 404 links are gone) → "Our services / What we do" marquee + the official "What We Do" line + 5 service rows linking to `/services#<id>` (they used to point at unbuilt `/services/web-design` pages) → **outcomes** (new `OutcomesList`, replaces the placeholder testimonials) → **industries** (`LogoStrip` with a heading, replaces the client-logo placeholders) → Build / Transform / Scale (`FeatureCards`) → **methodology** (`EstimateCTA` with a `layers` icon, replaces the `/calculator` estimate) → **Why Grow Spark** (`FAQ` accordion, replaces the placeholder FAQ). `Testimonials.astro` is no longer used on any page.
- Content lives in typed TS data files, not Astro content collections yet (collections can come with Phase 4's project data).
- Project covers, client logos and avatars are generated neutral placeholders (no image assets); the hero has no video.
- Background videos, per the original's markup and CSS (full report: `docs/video-integration.md`):
  - `waves-loop`: top of every page (100vw × 100vh, opacity .65, top-masked).
  - `fish-2`: behind the services list (100vw, .5). It is **not** the hero video, as the research notes claimed.
  - `jelly-2`: behind the client-logo strip (100vw, .25).
  - `bottom`: footer bottom-right (70vw, .5).
  - No video below 768 px, as in the original. Deviation (approved): the waves poster still is shown there instead of plain black.
- FAQ allows one open item at a time [A]. Testimonials do not pause on hover (not in the original).
- `home.spec` a11y check now waits for reveals to finish before running axe (it caught mid-fade cards under parallel load).
- Fixes to earlier phases: typography rules moved into `@layer components` (a `hidden` utility couldn't override them); `<main>` clips horizontal overflow (body-level clip propagates to the viewport).
- Project detail links (`/projects/project-N`) 404 until Phase 4.

### About page assumptions and deviations
- Updated 2026-12-14 with official content (`src/data/about.ts` → `company.ts`). Order: hero (company description, intro and mission in two columns) → "Meet our team" + official leadership summary → **leadership cards** (new `LeadershipCards`: official portrait, name, role, one-line focus, "Leads" tags; 1 column, portrait beside the text 768–991 px, 3 columns ≥ 992) → "What we believe" marquee + four principle cards (`FeatureCards columns={4}`: 1 / 2 from 576 px / 4 from 1200 px) → Technology & AI (`ProcessSteps`) → methodology panel → `/services#framework`.
- ~~Team photo: a neutral 3:2 placeholder~~ The group-photo placeholder (`TeamPhoto`) is no longer rendered; the individual portraits replace it. The component and `team.photo` are kept for a future group photo.
- The original's `fish-1` loop behind the team photo isn't supplied, so `site.media.team` is `null` (no video there).
- Shared components were extended without changing Home: `Marquee` gained a padding `class`; `FeatureCards` gained an optional heading, `label`, `fluid` and `class`; `ScriptNote` gained −10° rotation.

### Projects listing assumptions and deviations
- **Update 2026-12-14:** records 1–2 are the official case studies (`cloud-kitchen`, `water-manufacturer`, `placeholder: false`, no `data-placeholder`); the other 12 remain placeholders. "Alpha" and "Golf" were retired; "Furniture Design" moved to Bravo so every taxonomy value still has a project. The filter taxonomy is the projects' own (kept separate from the 8 official industries) and gained the type "Strategy & Transformation" and the app "Ordering Platform". Placeholder ids are now `placeholder-<name>`. Verified records publish no hours: `hours` is optional, and a qualified `timeline` ("3 locations in 8 months (reported)", "4-month implementation") is shown instead. Empty tag groups are omitted. Hero intro: the official "We'd rather show you the method than promise you the outcome."
- ~~**All 14 project records are placeholders**~~ (before 2026-12-14) (`src/data/projects.ts`, `PLACEHOLDER = true`): "Placeholder project Alpha" … "November", hours `00`, one shared placeholder description, neutral generated covers and search thumbnails (no image assets). Every card and suggestion carries `data-placeholder`, as does the hero intro.
- Taxonomy labels follow the reference filter: Type (4), App (7), Industry (20). The research capture listed only 6 industry names, so the other 14 were read from the public reference page (labels only). "Cars & Vehicules" is corrected to "Cars & Vehicles".
- **Option counts are calculated from our records at build time** (`countTaxonomy`), never copied from the reference. Placeholder tags were chosen so every value has at least one project. A value with no project would render as a disabled `(0)` option.
- Filtering is entirely client-side over the static data: there is no backend and no simulated request. Taxonomies combine with AND [A: the original sent all three to its server]. Search matches anywhere in the project name, ignoring case and accents, within the selected filters. It has a 400 ms debounce and a "keep last" guard against stale results.
- Search filters the grid as well as opening the autocomplete (WAI-ARIA combobox: arrows, Enter, Escape, focus-out). Choosing a suggestion opens that project's detail page, as on the reference. The list closes while the text changes, so a stale option can't be chosen.
- Cards link to `/projects/<slug>` ("Discover more"). `ProjectCard` passes extra attributes (data-*, tabindex) to its `<article>`.
- "Load more (N)" shows the next 6 matches without touching the filters. Focus moves to the first new card. A filter or search change returns to page 1.
- Without JS, all 14 cards are listed and the filter bar and Load more are hidden.
- The reference hero has no intro paragraph. The specification asked for one, so a placeholder intro is shown.
- Filter labels use 70% white, not the reference's 50%, which fails WCAG contrast over the lime glow.
- The inert custom-cursor div isn't ported (page-specifications §3).

### Project detail assumptions and deviations
- 14 static pages at `/projects/<slug>` (e.g. `/projects/placeholder-project-alpha`). `/projects/<number>` (1–14) redirects to the slug, mirroring the reference's `/projects/32` → `/projects/lago-32`. On this static build the redirect is an HTML meta-refresh page, not an HTTP 301. Hosting can add real 301s later.
- Layout follows the reference case study:
  - hero with "Back to all projects", the H1 name and the summary;
  - tag strip: Apps / Industry / Type of project / Hours spent, 2 × 2 below 992 px;
  - cover image, then "Our mission";
  - four numbered sections, each introduced by a full-width image (the second by a row of three, stacked below 992 px), then a closing image;
  - "Similar projects" (3 cards).
- **The case-study body is one shared placeholder** (`caseStudyPlaceholder` in `src/data/projects.ts`). Set `caseStudy` on a record to give a project its own content. Section titles and text are placeholders, and the images are neutral generated blocks with a `role="img"` label. All of it carries `data-placeholder`. None of the reference's copy or screenshots is reproduced.
- "Visit website" only renders when a record has `websiteUrl`. Placeholders have none, so the button is absent (no fake links).
- Similar projects [D: the reference's rule wasn't researched]: 3 points per shared industry, 2 for the same type, 1 per shared app; ties keep data order (`similarProjects`).
- The reference's back arrow rests at −135° (pointing up-left), as documented for the left arrow button; kept as is.
- Home's own 6 placeholder cards still link to `/projects/project-1` … `project-6`, which don't exist. Home was left unchanged; it needs aligning with `src/data/projects.ts` (open item).

### Services overview assumptions and deviations
- **Update 2026-12-14:** the ten cards are the official offerings (see *Official company content*) and no longer carry `data-placeholder`. "How we work" is the **Grow Spark Business Transformation Framework™** (5 phases, section anchor `#framework`); with an odd step count the last card spans both columns from 576 px. The hero intro opens with the official /solutions/ line. Statements below about placeholder copy and the four-step process are superseded.
- **The reference has no services overview page.** It has only `/services/web-design` and `/services/logo-design`. The `/services` layout is our proposal [D], built from verified reference parts:
  - centred title hero with the squiggle;
  - outline + solid headings;
  - glass cards;
  - the pastel "Our process" cards.
- Sections: hero, "What we do" (10 cards, 1 column, 2 from 768 px), "How we work" (title column + 2 × 2 steps ≥ 992 px; title above a 2 × 2 grid from 576 px; 1 column below). The page has no CTA section of its own: the site-wide footer CTA closes it (see below).
- **All copy is placeholder** (`src/data/services.ts`), flagged with `data-placeholder`. The 10 categories are the requested structure, not verified capabilities. No clients, results, statistics, certifications, pricing or partnerships are stated. A unit test rejects digits, prices and claim words in the copy. "How we work" is proposed website copy, not an established company process.
- Service cards are **not links**, because there are no detail pages. Hover is visual only: the outline numeral fills lime, the glass brightens, and the card lifts 4 px (no lift under reduced motion). Cards are not tab stops.
- "How we work" is a static grid, not the reference's slider: four steps fit without one.
- **One closing CTA (2026-12-14):** the page's own "Have a project in mind?" panel was removed, because it sat directly above the footer's "Ready to start your project?" → "Ask for a quote" (`/contactus`), which is the site-wide conversion CTA. "How we work" now leads straight into the footer. `EstimateCTA` is back to its original form (the optional props added for that panel are gone).
- Navigation: Services is a direct link to `/services` (see Navigation & IA update). Each service card has an `id` (slug of its title, e.g. `#website-design`) so footer links can target it, with a 2rem `scroll-margin-top`.
- Page styles live in `src/styles/services.css`.

### Contact page (`/contactus`)
- **Update 2026-12-14:** contact details are verified: email, phone, location, LinkedIn and Instagram (new `linkedin` brand icon, inlined because Simple Icons dropped it and Lucide 1.x has none). External profiles open in a new tab. Service options follow the new service list. The hero intro opens with the official "Let's talk about what's next." Nothing on the page is flagged as a placeholder any more. The statements below about "To be confirmed" are superseded.
- Sections: centred hero ("Let's talk about your next project", squiggle under "talk"), the form in a glass panel with "Other ways to reach us" beside it (≥ 992 px; below it on tablet and mobile), and a short closing prompt ("Not ready to talk yet?" → `/projects`, `/services`). That prompt deliberately offers a different next step: the footer CTA ("Ask for a quote") links back to `/contactus` itself.
- Fields: full name*, work email*, phone, company, service of interest* (the ten `/services` categories + "Not sure yet", built from `src/data/services.ts`), approximate budget, project description* (20–5000 characters), privacy consent*. Budget is free text on purpose: no currency or price bands have been agreed.
- Validation (`src/scripts/contactValidation.ts`, pure and unit-tested): required fields, email format (the domain needs a dot), phone format when given (7–15 digits), length limits, consent. Errors are visible text with an icon, linked through `aria-describedby`, flagged with `aria-invalid`; on submit, focus moves to the first invalid field and a polite live status line summarises. A field is checked when the visitor leaves it after typing, and re-checked live while it shows an error. Validation on leaving a field waits for the pointer to be released, so an error appearing cannot shift the layout under a click.
- **Form delivery:** `src/scripts/contactSubmit.ts` posts to `/api/contact` (`src/server/contactHandler.ts`), which validates again on the server, rejects other origins and a hidden spam trap, and emails info@growspark.tech through Resend. It reports success only when Resend accepted the message. Until it is configured, a visible notice says sending is not connected and nothing is sent.
- Before launch, also needed: a privacy policy page to link from the consent label (none exists; the label has no link rather than a broken one), spam protection appropriate to the chosen service, and a decision on where enquiries are delivered and stored.
- **Contact details: none verified.** Email, phone and office show "To be confirmed" (`data-placeholder`); no address or business hours are stated. Fill `value`/`href` in `src/data/contact.ts` once confirmed. All page copy is placeholder in the same file.
- The lavender glow behind the form is shown only from 992 px: below that it sat behind the field labels and failed contrast.
- New icons in the registry (Lucide): `alert`, `info`, `mail`, `phone`, `map-pin`. Page styles: `src/styles/contact.css`.

### Reviews page (`/reviews`)
- **Update 2026-12-14:** the 7 sample testimonials were removed (`testimonials = []`): no genuine, approved testimonials exist, and the official site publishes none. The page now explains how Grow Spark documents its work, using the official case-study format: hero "How we document our work" (official line: "We'd rather show you the method than promise you the outcome.", plus a statement that testimonials appear only with written client approval) → Problem → Assessment → Strategy → Implementation → Outcome (`ProcessSteps`) → "The standard" (`OutcomesList`) → documented engagements (the two verified case studies + link to the official case-study page) → closing prompt ("Could your business be next?" → `/contactus`). The testimonial grid, `ReviewCard` and the approval rules below still apply: the grid renders as soon as one approved record exists.
- Sections: centred hero ("What our clients say", squiggle under "clients"), one featured testimonial (rendered only when a record has `featured: true`), a masonry grid (1 column, 2 from 768 px, 3 from 992 px; CSS columns so quotes of different lengths pack), and a closing prompt ("Could your project be next?" → "Discuss your project", `/contactus`), worded unlike the footer CTA.
- **No genuine testimonials have been supplied. All 7 records are placeholders** (`src/data/reviews.ts`): "Client name", "Role", "Company name", quotes starting "Placeholder testimonial N". Each card carries `data-placeholder` and a visible "Sample" label, with "Sample testimonial for layout testing, not real client feedback" for screen readers. The label disappears only when a record has `placeholder: false`.
- Record fields (`Testimonial`): `id`, `name`, `role`, `company`, `quote`; optional `avatar` / `logo` (`{ src, alt }`, initials shown when there is no avatar), `related` (`{ kind: 'service', id }` → `/services#id`, or `{ kind: 'project', slug }` → `/projects/slug`), `featured`; `placeholder`; `publicationApproved`. A related item that no longer exists is simply not shown.
- **There is deliberately no field or markup for ratings, stars, review counts, platform badges (Google, Trustpilot…), "verified" status or business results.** Unit tests reject them in the data and e2e tests in the page.
- **To publish a real testimonial:** use the customer's approved wording, set `placeholder: false` and `publicationApproved: true` (written consent to publish name, role, company, quote and any photo/logo). A unit test fails for any non-placeholder record without that approval, and another currently asserts that every record is a placeholder: update it when the first real testimonial is added.
- The Home `Testimonials` component was left unchanged: its `.testimonial` class carries the marquee animation and fixed width at ≥ 992 px, so the new `ReviewCard` reuses the flat glass card and the initials avatar (`testimonial__avatar`) instead. Page styles: `src/styles/reviews.css`.

## Licences of third-party assets
Fonts: Syne, Inter, Caveat (SIL OFL, via Fontsource). UI icons: Lucide (ISC). Social marks: Simple Icons (CC0); use them per each brand's guidelines.
