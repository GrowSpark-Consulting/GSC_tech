# GSC_tech

Grow Spark tech website: a standalone rebuild that reproduces the visual design and interactions of a reference site, without any of its proprietary assets.

**Stack:** Astro 7 (static output), TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger, Lenis (behind a flag), Swiper (from Phase 5).

## Repository layout

```
GSC_tech/
├── src/
│   ├── config/site.ts       # brand placeholders, feature flags, contact-form config
│   ├── styles/              # global.css (design tokens), typography, effects, components
│   ├── layouts/             # BaseLayout
│   ├── components/ui/       # primitives (Button, Badge, GlassCard, …)
│   ├── scripts/             # motion bootstrap, reveals, particles
│   └── pages/               # routes (+ /_styleguide, unlinked, noindex)
└── tests/
    ├── unit/                # Vitest: text splitter, asset hygiene
    └── e2e/                 # Playwright at 1440 / 820 / 390 px
```

### Research is kept out of this repository
The reverse-engineering research and blueprints are the source of truth, but they are **not** part of the codebase. They include screenshots and raw captures of a third-party site, and this repository is public. They live read-only at `C:\Users\PC\reverse-engineering\` (13 Markdown documents plus `screenshots/` and `raw/`).

`tests/unit/assetHygiene.test.ts` fails the build if an original proprietary asset name, an env/key file or research captures appear in the repo.

## Commands

| Command | |
|---|---|
| `npm ci` | install |
| `npm run dev` | dev server |
| `npm test` | astro check → eslint → vitest → build → Playwright |
| `npm run test:e2e` | e2e only (after a build); screenshots in `tests/visual/__out__/` (git-ignored) |

## Configuration
- `src/config/site.ts`: brand name (placeholder), feature flags (`lenis: false`, `particles`, `grain`), Formspree contact form (disabled until `endpoint` is set).
- `src/styles/global.css`: design tokens. Dividers use `--divider-width` (2px; set to `0` to remove every divider).

## Decisions (2026-12-11)
- Heading font: **Syne** (OFL), a free substitute for the commercial Obviously.
- 2px dividers kept through a configurable token.
- Lenis disabled to preserve native scrolling; it is lazy-loaded only when enabled.
- Contact form: Formspree, disabled until an endpoint is supplied.

## Roadmap progress
| Phase | Status |
|---|---|
| 0 Setup (done as part of 1) · 1 Foundations | approved (Gate 1) |
| 2 Layout shell | approved (Gate 2), merged |
| 3 Home | built, awaiting Gate 3 approval |
| 4 Projects … 10 Hardening, 11 i18n (optional) | not started |

### Phase 1 assumptions and deviations
- `.badge--title` uses Syne 400 (the original requests weight 100, which Syne lacks); its white text colour is unverified.
- Right-pointing arrow-only button: hover rotation undocumented, so it stays at 0°.
- Process-slider fade-mask stops (70% → transparent) are not from the research.
- `container-fluid` follows the documented `px-2 / lg:px-4`; it measures 1392 px at 1440 vs 1376 px on the original.
- Only Chromium is tested so far; Firefox/WebKit and Lighthouse runs belong to Phase 10.

### Phase 2 assumptions and deviations
- Logo and outline wordmarks are generated from `site.brand.name` until brand assets exist.
- Footer CTA copy, offices (3 placeholders) and social profile URLs are placeholders in `src/config/site.ts`.
- No licensed video yet: the top "waves" layer is a CSS light fall-off; the footer video slot renders only when `site.media.footer` is set.
- Language bar omitted until i18n (Phase 11). SEO / Marketing footer links target `#seo` / `#marketing` anchors on the web-design page (built in Phase 5).
- Nav link spacing follows the screenshot (~48 px), not the documented `0 .5rem` padding.
- Consent cookie `site_consent` (180 days, versioned): the original's duration is unknown. There is no "change preferences" control yet; clear the cookie to see the bar again.
- Links to pages not yet built (about, projects, services, …, cookie policy) return 404 until their phases.

### Phase 3 assumptions and deviations
- All home content is placeholder (decision C) in `src/data/home.ts`, flagged with `data-placeholder`; no real clients, quotes or claims.
- Content lives in typed TS data files, not Astro content collections yet (collections can come with Phase 4's project data).
- Project covers, client logos and avatars are generated neutral placeholders (no image assets); the hero has no video.
- FAQ allows one open item at a time [A]. Testimonials do not pause on hover (not in the original).
- Fixes to earlier phases: typography rules moved into `@layer components` (a `hidden` utility couldn't override them); `<main>` clips horizontal overflow (body-level clip propagates to the viewport).
- Project detail links (`/projects/project-N`) 404 until Phase 4.

## Licences of third-party assets
Fonts: Syne, Inter, Caveat (SIL OFL, via Fontsource). UI icons: Lucide (ISC). Social marks: Simple Icons (CC0); use them per each brand's guidelines.
