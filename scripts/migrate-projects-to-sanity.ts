/**
 * Safe, idempotent migration script for the 12 existing projects in `src/data/projects.ts`.
 *
 * - Uses deterministic `_id` (`project-<slug>`) and `createIfNotExists` so re-running never
 *   creates duplicate documents.
 * - Runs in dry-run mode by default. Pass `--write` (with `SANITY_PROJECT_ID` and a write
 *   `SANITY_API_TOKEN` set) to actually write to Sanity.
 * - Does NOT create fake reviews or fake blog posts.
 *
 * Usage:
 *   node scripts/migrate-projects-to-sanity.ts --dry-run
 *   node scripts/migrate-projects-to-sanity.ts --write
 */
import { createClient } from '@sanity/client';
import { createServer } from 'vite';
import type { ProjectRecord } from '../src/data/projects.ts';

async function loadProjects(): Promise<ProjectRecord[]> {
  const server = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  try {
    const mod = (await server.ssrLoadModule('/src/data/projects.ts')) as { projects: ProjectRecord[] };
    return mod.projects;
  } finally {
    await server.close();
  }
}

const projects = await loadProjects();
const writeMode = process.argv.includes('--write');
const projectId = (process.env.SANITY_PROJECT_ID ?? process.env.PUBLIC_SANITY_PROJECT_ID ?? '').trim();
const dataset = (process.env.SANITY_DATASET ?? 'production').trim();
const token = (process.env.SANITY_API_TOKEN ?? '').trim();

const docs = projects.map((p) => ({
  _id: `project-${p.slug}`,
  _type: 'project',
  name: p.name,
  slug: { _type: 'slug', current: p.slug },
  order: p.number,
  ...(p.timeline ? { timeline: p.timeline } : {}),
  description: p.description,
  type: [...p.type],
  app: [...p.app],
  industry: [...p.industry],
  ...(p.websiteUrl ? { externalUrl: p.websiteUrl } : {}),
  ...(p.caseStudy
    ? {
        missionTitle: p.caseStudy.missionTitle,
        mission: [...p.caseStudy.mission],
      }
    : {}),
}));

if (!writeMode || !projectId || !token) {
  console.log(`[migrate-projects] DRY RUN (${docs.length} project documents prepared, 0 written).`);
  if (writeMode && (!projectId || !token)) {
    console.error('[migrate-projects] Missing SANITY_PROJECT_ID or SANITY_API_TOKEN for --write.');
    process.exitCode = 1;
  } else {
    console.log('[migrate-projects] Sample document IDs:', docs.map((d) => d._id).join(', '));
  }
} else {
  const client = createClient({
    projectId,
    dataset,
    apiVersion: process.env.SANITY_API_VERSION ?? '2026-01-01',
    token,
    useCdn: false,
  });

  for (const doc of docs) {
    await client.createIfNotExists(doc);
    console.log(`[migrate-projects] Ensured ${doc._id} (${doc.name})`);
  }
  console.log(`[migrate-projects] Done. Processed ${docs.length} projects idempotently.`);
}
