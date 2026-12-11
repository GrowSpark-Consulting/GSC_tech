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
- `src/config/site.ts`: brand name (placeholder), feature flags (`lenis: false`, `particles`, `grain`), Formspree contact form (disabled until `endpoint` is set), and `media`: the four background loops (`waves`, `services`, `clients`, `footer`), each with `mp4`/`webm`, `poster` and `startAt`. Set an entry to `null` to remove that loop.
- `src/styles/global.css`: design tokens. Dividers use `--divider-width` (2px; set to `0` to remove every divider).

## Decisions (2026-12-11)
- Heading font: **Syne** (OFL), a free substitute for the commercial Obviously.
- 2px dividers kept through a configurable token.
- Lenis disabled to preserve native scrolling; it is lazy-loaded only when enabled.
- Contact form: Formspree, disabled until an endpoint is supplied.
- Background videos (approved): the original placements and geometry. Video plays only at ≥ 768 px; below that, the waves layer shows a 21 KB poster still. Lazy-loaded, played only while visible, posters only under reduced motion. Media stays out of Git.

## Roadmap progress
| Phase | Status |
|---|---|
| 0 Setup (done as part of 1) · 1 Foundations | approved (Gate 1) |
| 2 Layout shell | approved (Gate 2), merged |
| 3 Home | built; video integration approved (2026-12-11); awaiting Gate 3 |
| About (page 1 of the agreed page order) | built on `feature/about-us`, awaiting approval |
| Projects listing (`/projects`) | built on `feature/projects`, awaiting approval (Gate 4a). Detail pages not started (Gate 4b) |
| Services → Calculator → Tools → Contact | not started (agreed order, one page per review; replaces the roadmap's phase order) |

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
- Language bar omitted until i18n (Phase 11). SEO / Marketing footer links target `#seo` / `#marketing` anchors on the web-design page (built in Phase 5).
- Nav link spacing follows the screenshot (~48 px), not the documented `0 .5rem` padding.
- Consent cookie `site_consent` (180 days, versioned): the original's duration is unknown. There is no "change preferences" control yet; clear the cookie to see the bar again.
- Links to pages not yet built (about, projects, services, …, cookie policy) return 404 until their phases.

### Phase 3 assumptions and deviations
- All home content is placeholder (decision C) in `src/data/home.ts`, flagged with `data-placeholder`; no real clients, quotes or claims.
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
- All copy is placeholder in `src/data/about.ts`: the intro, the photo note and the three values (the original's values and its event note aren't reproduced).
- Team photo: a neutral 3:2 placeholder until a licensed photo is supplied (`team.photo.src`).
- The original's `fish-1` loop behind the team photo isn't supplied, so `site.media.team` is `null` (no video there).
- Shared components were extended without changing Home: `Marquee` gained a padding `class`; `FeatureCards` gained an optional heading, `label`, `fluid` and `class`; `ScriptNote` gained −10° rotation.

### Projects listing assumptions and deviations
- **All 14 project records are placeholders** (`src/data/projects.ts`, `PLACEHOLDER = true`): "Placeholder project Alpha" … "November", hours `00`, one shared placeholder description, neutral generated covers and search thumbnails (no image assets). Every card and suggestion carries `data-placeholder`, as does the hero intro.
- Taxonomy labels follow the reference filter: Type (4), App (7), Industry (20). The research capture listed only 6 industry names, so the other 14 were read from the public reference page (labels only). "Cars & Vehicules" is corrected to "Cars & Vehicles".
- **Option counts are calculated from our records at build time** (`countTaxonomy`), never copied from the reference. Placeholder tags were chosen so every value has at least one project. A value with no project would render as a disabled `(0)` option.
- Filtering is entirely client-side over the static data: there is no backend and no simulated request. Taxonomies combine with AND [A: the original sent all three to its server]. Search matches anywhere in the project name, ignoring case and accents, within the selected filters. It has a 400 ms debounce and a "keep last" guard against stale results.
- Search filters the grid as well as opening the autocomplete (WAI-ARIA combobox: arrows, Enter, Escape, focus-out). Choosing a suggestion narrows the grid to that project, because there are no detail pages to open yet.
- No detail pages yet, so the cards have **no link**. Their CTA reads "Case study coming soon" in a muted style (placeholder). `ProjectCard` gained `linked` / `cta` props and attribute passthrough. Home is unchanged (its defaults still link to `/projects/<slug>`, which stays a 404 until Gate 4b).
- "Load more (N)" shows the next 6 matches without touching the filters. Focus moves to the first new card. A filter or search change returns to page 1.
- Without JS, all 14 cards are listed and the filter bar and Load more are hidden.
- The reference hero has no intro paragraph. The specification asked for one, so a placeholder intro is shown.
- Filter labels use 70% white, not the reference's 50%, which fails WCAG contrast over the lime glow.
- The inert custom-cursor div isn't ported (page-specifications §3).

## Licences of third-party assets
Fonts: Syne, Inter, Caveat (SIL OFL, via Fontsource). UI icons: Lucide (ISC). Social marks: Simple Icons (CC0); use them per each brand's guidelines.
