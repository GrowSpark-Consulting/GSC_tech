import { createClient, type SanityClient } from '@sanity/client';

/**
 * Sanity CMS client helper (build-time / server-side).
 * Reads `SANITY_PROJECT_ID` (or `PUBLIC_SANITY_PROJECT_ID`), `SANITY_DATASET`,
 * `SANITY_API_VERSION`, and optional server-only `SANITY_API_TOKEN`.
 *
 * When `SANITY_PROJECT_ID` is not set, `isSanityConfigured()` returns `false` and
 * `sanityFetch()` returns `null`, allowing pages to fall back cleanly to local data.
 */
export interface SanityEnv {
  projectId: string;
  dataset: string;
  apiVersion: string;
  token: string;
}

export function getSanityEnv(): SanityEnv {
  const projectId = (
    import.meta.env.SANITY_PROJECT_ID ??
    import.meta.env.PUBLIC_SANITY_PROJECT_ID ??
    process.env.SANITY_PROJECT_ID ??
    process.env.PUBLIC_SANITY_PROJECT_ID ??
    ''
  ).trim();
  const dataset = (
    import.meta.env.SANITY_DATASET ??
    import.meta.env.PUBLIC_SANITY_DATASET ??
    process.env.SANITY_DATASET ??
    process.env.PUBLIC_SANITY_DATASET ??
    'production'
  ).trim();
  const apiVersion = (
    import.meta.env.SANITY_API_VERSION ??
    process.env.SANITY_API_VERSION ??
    '2026-01-01'
  ).trim();
  const token = (import.meta.env.SANITY_API_TOKEN ?? process.env.SANITY_API_TOKEN ?? '').trim();
  return { projectId, dataset, apiVersion, token };
}

export function isSanityConfigured(env: SanityEnv = getSanityEnv()): boolean {
  return env.projectId.length > 0;
}

let cachedClient: SanityClient | null = null;
let cachedKey = '';

export function getSanityClient(env: SanityEnv = getSanityEnv()): SanityClient | null {
  if (!isSanityConfigured(env)) return null;
  const key = `${env.projectId}:${env.dataset}:${env.apiVersion}:${Boolean(env.token)}`;
  if (cachedClient && cachedKey === key) return cachedClient;

  cachedClient = createClient({
    projectId: env.projectId,
    dataset: env.dataset,
    apiVersion: env.apiVersion,
    perspective: 'published',
    // Builds run seconds after a publish webhook: read the live API, not the CDN's cached copy.
    useCdn: false,
    ...(env.token ? { token: env.token } : {}),
  });
  cachedKey = key;
  return cachedClient;
}

export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  clientOverride?: SanityClient | null,
): Promise<T | null> {
  const client = clientOverride === undefined ? getSanityClient() : clientOverride;
  if (!client) return null;
  try {
    return await client.fetch<T>(query, params);
  } catch (err) {
    console.error(
      '[sanity] Connection/query failed — falling back to local static data (live CMS integration is NOT active):',
      err instanceof Error ? err.message : err,
    );
    return null;
  }
}
