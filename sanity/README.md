# Sanity Studio Setup (Grow Spark Tech CMS)

This folder contains the Sanity v3 Studio configuration and schemas for:
- **Projects** (`sanity/schemas/project.ts`)
- **Client Reviews** (`sanity/schemas/review.ts`)
- **Blog Posts** (`sanity/schemas/post.ts`)

## 1. Run Sanity Studio locally

From a directory with Sanity CLI installed (or using `npx`):

```sh
cd sanity
npx sanity@latest dev
```

Set `SANITY_PROJECT_ID` and `SANITY_DATASET` (default `production`) in your shell before running.

## 2. Deploy Sanity Studio

```sh
cd sanity
npx sanity@latest deploy
```

This hosts your Studio at `https://<your-studio-name>.sanity.studio` where you can upload projects, approved client reviews, and blog posts.

## 3. Migrate the 12 existing projects (idempotent)

Preview the 12 documents without writing:

```sh
node scripts/migrate-projects-to-sanity.ts --dry-run
```

Write them to Sanity (uses deterministic `project-<slug>` IDs and `createIfNotExists` to prevent duplicates):

```sh
SANITY_PROJECT_ID=<your-project-id> SANITY_DATASET=production SANITY_API_TOKEN=<write-token> node scripts/migrate-projects-to-sanity.ts --write
```

## 4. Connect the Astro website & Vercel

1. In Sanity Manage → **API → CORS Origins**, add `http://localhost:4321` and your Vercel production/preview URLs.
2. In Vercel → **Project Settings → Environment Variables**, add:
   - `SANITY_PROJECT_ID` = `<your-project-id>`
   - `SANITY_DATASET` = `production`
   - `SANITY_API_VERSION` = `2026-01-01`
   - (Optional, server-only if dataset is private) `SANITY_API_TOKEN` = `<read-token>`
3. Trigger a Vercel redeploy. (If using static output, also add a Sanity Webhook → Vercel Deploy Hook so publishing in Sanity triggers a fresh Vercel build automatically.)
