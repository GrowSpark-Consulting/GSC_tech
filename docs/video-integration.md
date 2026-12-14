# Phase 3: Video integration report

Branch: `feature/phase-3-home`. Date: 2026-12-11.
**Status: approved 2026-12-11.** Approved decisions:

- The four placements and their responsive behaviour (§3, §5) are kept as built.
- Below 768 px the waves layer shows its 21 KB poster still, and no video is downloaded.
- Reduced-motion (posters only) and lazy-loading / play-only-while-visible behaviour are kept.
- No fake or unlicensed replacement media is introduced. If the supplied files are absent, the
  layers fall back to the CSS light (waves) or to nothing (section and footer loops).

> **Licensing note.** The four supplied files have the exact names and byte sizes of the original
> site's own media (`assets.md` §2 lists them as proprietary, and `assetHygiene.test.ts` forbids
> them by name). The owner has confirmed permission to use them. They are kept **out of Git**
> (`.gitignore`: `/*.mp4`, `/*.webm`, `/public/media/video/`) until the licence and repository
> policy are confirmed. The same applies to the posters derived from them.

## 1. Video metadata

Measured by parsing the MP4 boxes, and by decoding frames in Chrome (ffmpeg isn't installed).

| File | Size | Duration | Resolution / AR | Codec, fps | Audio | `moov` | Content |
|---|---|---|---|---|---|---|---|
| `waves-loop.mp4` | 4.44 MB | 22.13 s (531 f) | 1920×1080, 16:9 | H.264, 24 | none | at end | Grey light shafts from the water surface, bright upper third (mean luma 74–112 top row, 9–14 bottom row) |
| `bottom.mp4` | 4.05 MB | 58.01 s (1392 f) | 1920×1080, 16:9 | H.264, 24 | AAC | at end | Dim fish/reef scene weighted bottom-right (left third ≈ 0 luma) |
| `fish-2.mp4` | 4.00 MB | 60.01 s (1440 f) | 1920×1080, 16:9 | H.264, 24 | AAC | at end | Sparse school of tiny fish on black; very dark (mean luma ≈ 1) |
| `jelly-2.mp4` | 3.98 MB | 60.00 s (1440 f) | 1920×1080, 16:9 | H.264, 24 | none | at end | Jellyfish on black; the brightest loop (peaks at 253) |

**Loop continuity** (mean per-channel difference, 0–255):

| File | Last vs first frame | Typical frame-to-frame | First vs middle | Verdict |
|---|---|---|---|---|
| waves-loop | 0.46 | 0.14–0.24 | 3.25 | Seamless loop (seam ≈ 2 ordinary frame steps) |
| bottom | 0.00 | 0.8–1.2 | 4.24 | Starts and ends on pure black, about 4 s fade in and out |
| fish-2 | 0.00 | 0.1–0.9 | 0.93 | Starts and ends on pure black, about 4 s fade |
| jelly-2 | 0.33 | low | 15.5 | Starts and ends on (near) black, about 4 s fade |

**Transparency:** none. H.264 has no alpha (min alpha 255 on every frame). All four use pure black
(luma 0) as background, so on the site's black page they composite with no visible edge.

**Suitability:** all 16:9 landscape. Desktop and tablet are fine. On mobile portrait, `cover`
crops 70 %+ of the frame and costs 4 MB+ per loop, and the original serves no video there (see §2).

## 2. Confirmed original placement

Evidence: the live homepage HTML and the theme stylesheet
(`website_rogueone/static/src/scss/components/videos.scss`), cross-checked with
`raw/home.json` (DOM order fish-2 → jelly-2 → bottom → waves-loop, jelly with `opacity-25`).
The reference screenshots can't show three of the loops: they open on a black frame.

**Two documentation corrections:** `fish-2` is **not** the hero video (components.md §3 and
page-specifications.md §1 say it is). It sits in the **Services list** section. `jelly-2` sits
in the **References (client logo)** section.

| Video | Original location | Original CSS |
|---|---|---|
| waves-loop | `body` level, `video.x_wd_waves`, every page | `absolute; top 0; left 50%; translateX(-50%); 100vw × 100vh; object-fit cover; z -3; opacity .65; mask linear-gradient(to top, transparent, #000 50%)` |
| fish-2 | last child of `section.s_wd_services` (home) | `section video`: `absolute; top/left 50%; translate(-50%,-50%); width 100vw; height auto; z -3; opacity .5` |
| jelly-2 | last child of `section.s_references` (home) | same `section video` rule + `.opacity-25` (opacity .25) |
| bottom | inside `<footer>`, after the footer panel, every page | `footer video`: `absolute; bottom 0; right 0; width 70vw; z -3; opacity .5` |

All four use `autoplay muted loop playsinline`, no poster, normal speed, and
`<source … media="(min-width: 768px)">`. **Below 768 px the original plays no video at all.**

## 3. Implemented placement

| Video | Component | Class | Geometry at 1440 / 820 | Opacity |
|---|---|---|---|---|
| waves-loop | `BackgroundLayers.astro` | `.bg-video--waves` | 1440×900 / 820×1180 (cover) | .65, top-half mask (original gradient) |
| fish-2 | `ServicesList.astro` | `.bg-video--section` | 1440×810 / 820×461, centred on the section | .5 |
| jelly-2 | `LogoStrip.astro` | `.bg-video--section.bg-video--faint` | 1440×810 / 820×461, spills over testimonials and feature heading | .25 |
| bottom | `SiteFooter.astro` (outside the panel, behind it) | `.bg-video--footer` | 1008×567 / 574×323, bottom-right | .5 |

Layering: all at `--z-bg-video` (−3), under particles (−2) and grain (−1), behind every foreground
element. No blend mode is needed: black video × opacity over the `#000` page is identical to the
original. Grain, lime accents and the dark background are unchanged.

## 4. Component and file changes

| File | Change |
|---|---|
| `src/config/site.ts` | `media.{waves, services, clients, footer}` with `mp4`, `poster`, `startAt`. `VideoSource` gains `startAt`. Set any entry to `null` to drop it |
| `src/components/ui/BackgroundVideo.astro` (new) | One reusable decorative `<video>`: no `src`/`poster`/`autoplay` in HTML, `data-src` sources, `aria-hidden`, `tabindex=-1`, `preload=none`. `smallPoster` keeps the poster below 768 px (used by waves) |
| `src/scripts/backgroundVideo.ts` (new) | Loader (see §6). Replaces the old inline `initBackgroundVideos` in `motion.ts` |
| `src/scripts/motion.ts` | Imports the new loader (same call site) |
| `src/components/layout/BackgroundLayers.astro` | CSS waves light kept as `#bg-waves-fallback`, video layered on top |
| `src/components/layout/SiteFooter.astro` | Video moved out of the clipped panel to the footer (as original). Footer `relative overflow-x-clip` |
| `src/components/sections/ServicesList.astro`, `LogoStrip.astro` | Section video added. Sections `relative` (+ `track-clip` on the logo strip) |
| `src/styles/layout.css` | `.bg-video` + `--waves/--section/--faint/--footer` (original values). Hidden < 768 px. Fallback hidden ≥ 768 px once covered. Old `.footer-video` / `.bg-waves video` removed |
| `.gitignore` | Root `*.mp4`/`*.webm`, `public/media/video/` |
| `tests/unit/assetHygiene.test.ts` | Now checks what Git could commit (`git ls-files -co --exclude-standard`) instead of the whole disk, plus a test that the media folder stays ignored |
| `tests/e2e/videos.spec.ts` (new) | 7 tests × 3 viewports (see §8) |
| `tests/e2e/home.spec.ts` | The a11y test waits until reveals have actually finished before running axe (it was flaky under parallel load, see §8) |

Local media (gitignored): `public/media/video/{waves-loop,bottom,fish-2,jelly-2}.mp4` are byte-identical
**copies** (the originals in the repo root are untouched), plus `*-poster.jpg` stills (9–27 KB, 1280×720).

## 5. Responsive behaviour

| Viewport | Behaviour |
|---|---|
| Desktop 1440 | All four loops, original geometry. One plays at a time, depending on scroll position |
| Tablet 820 | All four loops (≥ 768, as original), scaled by vw. Waves `cover`-crops to the portrait viewport, as original |
| Mobile 390 (and anything < 768) | **No video file is requested.** The waves layer shows its **poster still** (21 KB, real light shafts), so it looks like the desktop top instead of the procedural texture (changed after the 2026-12-11 review comparison). Section and footer loops are hidden, as in the original |
| Resize across 768 | Widening upgrades the waves poster to the playing loop and activates the others. Narrowing hides section and footer loops (`display:none`), which pauses them |

## 6. Performance and accessibility

- **Lazy:** at load only `waves-loop.mp4` (above the fold) and four posters (~76 KB) are requested.
  The other three attach their sources 200 px before entering the viewport.
- **Play/pause by visibility** (one IntersectionObserver): measured **exactly 1 video decoding**
  at the top, services, clients and footer positions, at both 1440 and 820. Waves pauses once scrolled away.
- **Posters** are the exact frame at `startAt`, so the poster-to-video hand-off is invisible.
  `startAt` (fish 22 s, jelly 10 s, bottom 8 s) skips each loop's black fade-in on first play.
  Later loops fade through black, as in the original: a gentle fade, never a cut, and invisible
  on the black page.
- **Missing media** (fresh clone, 404): the poster pre-check fails, so no video is requested, and
  the CSS waves light stays. Covered by a test.
- **Small screens:** only the waves poster (21 KB). No video bytes.
- **Reduced motion:** posters only. No video file is fetched and nothing plays (the original ignores
  this setting).
- **No JS:** no sources and no posters, so nothing downloads. CSS waves light shown.
- **Decorative:** `aria-hidden`, `tabindex=-1`, `disablepictureinpicture`, `disableremoteplayback`,
  `pointer-events:none`, muted. No new dependencies.
- **Layout shift:** CLS 0.0031 desktop / 0.0016 tablet / 0 mobile. All videos are absolutely
  positioned with a fixed 16:9 box.
- **Main thread** (CDP TaskDuration over 4 s): unchanged within noise vs. the no-video build. Tablet
  9.6–18.6 % vs 8.5–13.7 %; mobile identical. Desktop is dominated by the existing particle canvas in
  headless software rendering, and the numbers are noisy. Decoding runs off the main thread.
- **Contrast:** foreground text is unchanged. The brightest region (waves top band, ≤ 117/255 after
  opacity) only sits behind the header nav, as in the original. Services and client text sit on
  loops at a mean luma ≤ 4 after opacity. The axe checks in the existing suites still pass.

## 7. Before and after screenshots

Gitignored (they contain frames of the supplied footage), in `tests/visual/__out__/`:

- `video-{desktop,tablet,mobile}-{top,services,clients,footer}-{before,after}.png`: 24 viewport shots
- `video-compare-{desktop,tablet,mobile}-{top-services,clients-footer}.jpg`: side by side
  (before on the left, after on the right; the mobile comparison predates the waves-poster change)
- `video-mobile-*-after.png` and `video-650-top-after.png`: current small-screen result (waves poster)

## 8. Test results

| Check | Result |
|---|---|
| `astro check` | 0 errors, 0 warnings, 0 hints |
| ESLint | clean |
| Vitest | 4 files, 21 tests passed (asset hygiene now 4 tests; a planted `public/fish-1.mp4` was caught) |
| Production build | OK (2 pages) |
| Playwright, full suite (`npm test`, exit 0) | 141 passed, 15 skipped (viewport-gated by design: mobile-only or ≥ 768-only tests, plus existing header and rail skips) |
| Flaky a11y check, fixed | `home.spec` ran axe after a fixed 2.6 s wait. Under parallel headless workers, pages render at about 1–11 fps, GSAP's lag smoothing slows the tweens, and axe caught project card 6 mid-fade (effective opacity 0.5–0.93), giving `color-contrast` failures on the card's own colours. The same starvation happens **with the videos blocked** (1.5–7.5 fps: the CSS fallback is heavier than the video). The test now waits for every reveal to reach full opacity. 12/12 under `--repeat-each=4` |
| `videos.spec.ts` | markup, missing media, mobile no-requests, geometry vs original, lazy order + `startAt` + off-screen pause, reduced-motion posters: all pass at the applicable viewports. Bundled Chromium 159 decodes H.264, so playback assertions really ran |
| Horizontal overflow | 0 at 1440 / 820 / 390 |
| Console errors | none from this work. A pre-existing 404 appears only in branded Chrome at 1440 and is not a page request (likely the browser's own `/favicon.ico`; no favicon exists yet) |
| Video load failures | none. The `ERR_ABORTED` entries are Chrome cancelling its first request after finding `moov` at the end of the file, then range-requesting the tail (expected with these files) |

## 9. Remaining limitations

1. **Licensing and Git:** the media is uncommitted by design. Deploys need another delivery path
   (§11) once the policy is decided. Until then, a clone shows the CSS fallback.
2. **File weight:** about 4 MB per loop, so about 16.5 MB if a desktop visitor scrolls the whole
   home page (the original's figure too). The budget in `implementation-plan.md` is < 1.5 MB per loop.
   The originals stay untouched; optimised derivatives are a separate step (§10), not yet run
   because ffmpeg isn't installed on this machine.
3. **The black fades** at the ends of bottom, fish-2 and jelly-2 are part of the footage. They are
   kept, as in the original. Trimming them would turn the soft fade into a hard cut.
4. **Mobile fidelity (approved deviation):** below 768 px we show the waves poster still. On a fresh narrow load the
   original shows plain black (verified at 390 and 650 px: no source attached). The light shafts in
   the review comparison screenshot appear only because that original tab first loaded at ≥ 768 px and was then narrowed.
   This was approved on 2026-12-11. Removing `smallPoster` in `BackgroundLayers.astro` would restore
   the original's plain black.
5. Only the home page and style guide exist. The waves and footer loops already apply on every
   page through the shared layout. Inner-page loops (`fish-1`, `jelly-1`) aren't supplied.
6. Real-device mobile GPU and battery profiling, plus Safari and Firefox, are still to do (Phase 10).

## 10. Video optimisation commands

Run these on a machine with **ffmpeg ≥ 6** (with libx264, libvpx-vp9 and, optionally, libsvtav1).

**Ground rules:**
- Never overwrite the supplied files. Read from the untouched originals in the repo root and write
  derivatives to a separate, gitignored output folder.
- Keep full durations. The black fades are the loop transitions (§1), so trimming would create a cut.
- Keep 24 fps and the 16:9 frame: the CSS relies on the aspect ratio.

```sh
SRC=.                      # the untouched originals (repo root)
OUT=public/media/video     # gitignored
mkdir -p "$OUT/opt"

for f in waves-loop bottom fish-2 jelly-2; do
  # 1) H.264 MP4: 1280 px, no audio, moov at the front, 2 s keyframes for quick seeks/loops
  ffmpeg -y -i "$SRC/$f.mp4" -an \
    -vf "scale=1280:-2:flags=lanczos,format=yuv420p" \
    -c:v libx264 -profile:v high -level 4.0 -preset slow -crf 28 \
    -g 48 -keyint_min 48 -sc_threshold 0 -tag:v avc1 \
    -movflags +faststart "$OUT/opt/$f.mp4"

  # 2) VP9 WebM (smaller in Chrome, Firefox, Edge, Safari 17.4+): two-pass constant quality
  ffmpeg -y -i "$SRC/$f.mp4" -an -vf "scale=1280:-2:flags=lanczos" \
    -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 2 \
    -g 48 -pass 1 -f null /dev/null
  ffmpeg -y -i "$SRC/$f.mp4" -an -vf "scale=1280:-2:flags=lanczos" \
    -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -deadline good -cpu-used 2 \
    -g 48 -pass 2 "$OUT/opt/$f.webm"
done
rm -f ffmpeg2pass-0.log

# 3) Posters: the exact frame each loop starts on (must match `startAt` in src/config/site.ts)
ffmpeg -y -ss 0  -i "$SRC/waves-loop.mp4" -frames:v 1 -vf scale=1280:-2 -q:v 5 "$OUT/opt/waves-loop-poster.jpg"
ffmpeg -y -ss 8  -i "$SRC/bottom.mp4"     -frames:v 1 -vf scale=1280:-2 -q:v 5 "$OUT/opt/bottom-poster.jpg"
ffmpeg -y -ss 22 -i "$SRC/fish-2.mp4"     -frames:v 1 -vf scale=1280:-2 -q:v 5 "$OUT/opt/fish-2-poster.jpg"
ffmpeg -y -ss 10 -i "$SRC/jelly-2.mp4"    -frames:v 1 -vf scale=1280:-2 -q:v 5 "$OUT/opt/jelly-2-poster.jpg"
```

Optional AV1 (best compression; Chrome, Firefox, Safari 17+ on supporting hardware). List it
before VP9 if used:

```sh
ffmpeg -y -i "$SRC/$f.mp4" -an -vf "scale=1280:-2:flags=lanczos,format=yuv420p" \
  -c:v libsvtav1 -preset 6 -crf 40 -g 48 "$OUT/opt/$f.av1.webm"
```

**Verify before switching the config:**

```sh
# moov first (prints "moov" before "mdat"), no audio stream, 24 fps, 1280 wide
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate -of compact "$OUT/opt/$f.mp4"
ffmpeg -v trace -i "$OUT/opt/$f.mp4" 2>&1 | grep -m2 -oE "type:'(moov|mdat)'"
ls -lh "$OUT/opt"          # target: each file < 1.5 MB (implementation-plan budget)
```

If a file is still over 1.5 MB, raise `-crf` by 2 (x264) or 3 (VP9) and recheck it visually: dark
gradients band first. Expected sizes are **not measured yet**. Dark, low-motion footage usually
compresses far below the 4 MB originals, but confirm with `ls`.

**Switching to the optimised files** is a config-only change in `src/config/site.ts`: point `mp4`
at `opt/<name>.mp4`, add `webm: '/media/video/opt/<name>.webm'` (BackgroundVideo lists WebM first)
and update `poster`. Then re-run `npm test`: `videos.spec.ts` checks geometry, lazy loading,
`startAt` and reduced motion.

## 11. Recommended hosting architecture

The media can't live in Git (licence pending, about 16 MB of binaries), so it is served
separately from the static site:

```
Browser ──► CDN (edge cache) ──► object storage bucket (private origin)
   │            e.g. Cloudflare R2 + CDN, or S3 + CloudFront, or Bunny Storage + CDN
   └──► static host (Astro dist/)  — HTML, CSS, JS only
```

| Concern | Recommendation |
|---|---|
| Path | Use `PUBLIC_MEDIA_BASE_URL` (implemented via `resolveMediaUrl` in `src/config/site.ts`), e.g. `https://media.growsparkconsulting.com`, which resolves `/media/video/*` to `https://media.growsparkconsulting.com/media/video/*`. Alternatively, paste direct `https://` URLs per asset in `src/config/site.ts`. When `PUBLIC_MEDIA_BASE_URL` is unset, local dev uses `/media/video/*`. |
| Range requests | Must return `206 Partial Content` with `Accept-Ranges: bytes`: needed for seeking, `startAt` and Safari playback. R2, S3, Bunny and Vercel Blob support this by default |
| Content type | `video/mp4`, `video/webm`, `image/jpeg`. No gzip or brotli on video |
| Caching | Version the filenames (e.g. `fish-2.v2.mp4`) and send `Cache-Control: public, max-age=31536000, immutable`. Bump the version when a file changes |
| Credentials | Never expose storage keys, API tokens, or signed secrets in `PUBLIC_*` env vars or client-side code. `PUBLIC_MEDIA_BASE_URL` must be a public read-only HTTPS origin |
| Deploy | A separate, manual or CI step, never part of `git push`. The Vercel build does not need local files in `public/media/video/`: missing media degrades quietly (tested) |
| Previews and CI | Leave media absent from Git. `videos.spec.ts` skips local playback checks and still checks the fallbacks |
| Formats served | WebM (VP9/AV1) first (when configured), H.264 MP4 fallback, posters as JPEG |
| Budget | ≤ 2 loops decoding at once (already enforced by play-only-while-visible), each < 1.5 MB when optimised |

### 11.1 External hosting setup (Cloudflare R2 or Vercel Blob)

#### Exact files to upload (preserving `/media/video/` path)
Upload these 8 files from your local `public/media/video/` folder to the remote `/media/video/` prefix:

- `media/video/waves-loop.mp4`
- `media/video/waves-loop-poster.jpg`
- `media/video/fish-2.mp4`
- `media/video/fish-2-poster.jpg`
- `media/video/jelly-2.mp4`
- `media/video/jelly-2-poster.jpg`
- `media/video/bottom.mp4`
- `media/video/bottom-poster.jpg`

#### Option A: Cloudflare R2 with custom public domain (Recommended)
1. Create a Cloudflare R2 bucket (e.g. `gsc-tech-media`).
2. Attach a custom public domain (e.g. `media.growsparkconsulting.com`) in **R2 → Bucket → Settings → Custom Domains**.
3. Upload the 8 files under the `media/video/` key prefix (`rclone copy public/media/video r2:gsc-tech-media/media/video`).
4. Verify headers with `curl -I -H "Range: bytes=0-1023" https://media.growsparkconsulting.com/media/video/waves-loop.mp4`:
   - HTTP `206 Partial Content`
   - `Accept-Ranges: bytes`
   - `Content-Type: video/mp4`
5. In Vercel (**Project Settings → Environment Variables**), set:
   - `PUBLIC_MEDIA_BASE_URL=https://media.growsparkconsulting.com`
6. Trigger a Vercel redeploy so the static build embeds the `https://` URLs into the HTML.

#### Option B: Vercel Blob
1. Create a Vercel Blob store in your Vercel dashboard.
2. Upload the 8 files with `addRandomSuffix: false` and pathname prefix `media/video/` so their public URLs match `https://<store-id>.public.blob.vercel-storage.com/media/video/<filename>`.
   - If you upload with random suffixes instead, paste each asset's `https://` URL directly into `site.media` in `src/config/site.ts`.
3. Set `PUBLIC_MEDIA_BASE_URL=https://<store-id>.public.blob.vercel-storage.com` in Vercel Environment Variables and redeploy.

If the licence is confirmed **and** the owner wants the media in version control, use Git LFS in a
**private** repository. This repository is public, so the files must not be committed here even then.
