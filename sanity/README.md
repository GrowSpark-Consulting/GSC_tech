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

## 4. Connect the Astro website on Vercel

In Vercel → **Project Settings → Environment Variables**, set for Production (and Preview if used):

| Name | Value |
|---|---|
| `SANITY_PROJECT_ID` | `ju0suhwf` |
| `SANITY_DATASET` | `production` |
| `SANITY_API_VERSION` | `2026-01-01` |

The dataset is public, so the website needs no `SANITY_API_TOKEN`. The website reads Sanity only
while it is being built, so it needs no CORS origin either.

What the website shows: published documents only (never drafts); reviews only with **Client Approved
for Publication** switched on and a name, text and rating; posts only with a slug. The home page shows
the reviews section from 3 approved reviews. If Sanity can't be reached during a build, the build log
says so and the site falls back to its local projects, with no Sanity reviews or posts.

## 5. Rebuild the website when content is published (webhook)

1. Vercel → **Project Settings → Git → Deploy Hooks**: create a hook named `Sanity` for the branch
   `main` and copy its URL. **Treat the URL as a secret**: anyone who has it can trigger builds. Never
   put it in this repository.
2. [Sanity Manage](https://www.sanity.io/manage/project/ju0suhwf/api) → **API → Webhooks**: one
   webhook with these settings:

| Setting | Value |
|---|---|
| Name | `GSC Tech Website Rebuild` |
| URL | the Vercel Deploy Hook URL |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["project", "review", "post"]` |
| Projection | empty |
| HTTP method | POST |
| Drafts / versions | off |
| Secret | empty (Vercel Deploy Hooks don't check one) |
| Status | enabled |

Check it: publish a small edit in the Studio, then

```powershell
cd C:\Users\PC\GSC_tech\sanity
npx sanity hooks logs "GSC Tech Website Rebuild"
```

A `201` result means Vercel accepted the rebuild; the change is live about 30 seconds later. Do not
share the output of `npx sanity hooks list`: it prints the Deploy Hook URL.
