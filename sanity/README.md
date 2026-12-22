# Sanity Studio Setup (Grow Spark Tech CMS)

This folder is a self-contained Sanity Studio package with its own `package.json` and lockfile,
separate from the Astro website in the repository root. It contains the schemas for:
- **Projects** (`sanity/schemas/project.ts`)
- **Client Reviews** (`sanity/schemas/review.ts`)
- **Blog Posts** (`sanity/schemas/post.ts`)

It always uses the existing Sanity project `ju0suhwf` and dataset `production` (set in
`sanity/project.ts`), so no environment variables or tokens are needed to run or deploy it.

**Run every Studio command from the `sanity` folder, not the repository root.** Use `npx sanity`,
not `npx sanity@latest`, so the installed version is used. Commands below are for PowerShell.

## 1. Install and run locally

Requires Node.js 22.21 or newer. Install once, and again whenever the dependencies change:

```powershell
cd C:\Users\PC\GSC_tech\sanity
npm ci
npx sanity login
npx sanity dev
```

The Studio opens at `http://localhost:3333`.

## 2. Check and deploy

```powershell
cd C:\Users\PC\GSC_tech\sanity
npm run check
npx sanity deploy --dry-run
npx sanity deploy
```

`npm run check` type-checks the configuration and validates the schemas. `--dry-run` reports what
would be deployed without uploading anything.

The Studio is live at https://ju0suhwf.sanity.studio. Later deploys update that same Studio, using
the `appId` in `sanity.cli.ts`. Deploying does not change any project, review or post documents.

## 3. Project migration (already done)

The 12 projects are already in the `production` dataset. To preview what the script would prepare,
without writing, run it from the repository root:

```powershell
cd C:\Users\PC\GSC_tech
node scripts/migrate-projects-to-sanity.ts --dry-run
```

To write any missing projects, using the credentials in the git-ignored root `.env` (existing
documents are left untouched):

```powershell
cd C:\Users\PC\GSC_tech
node --env-file=.env scripts/migrate-projects-to-sanity.ts --write
```

## 4. Connect the Astro website & Vercel

1. In Sanity Manage → **API → CORS Origins**, add `http://localhost:4321` and your Vercel production/preview URLs.
2. In Vercel → **Project Settings → Environment Variables**, add:
   - `SANITY_PROJECT_ID` = `ju0suhwf`
   - `SANITY_DATASET` = `production`
   - `SANITY_API_VERSION` = `2026-01-01`
   - (Optional, server-only if dataset is private) `SANITY_API_TOKEN` = `<read-token>`
3. Trigger a Vercel redeploy. (If using static output, also add a Sanity Webhook → Vercel Deploy Hook so publishing in Sanity triggers a fresh Vercel build automatically.)
