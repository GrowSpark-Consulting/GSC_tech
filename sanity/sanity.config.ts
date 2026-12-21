import { schemaTypes } from './schemas';

/**
 * Sanity Studio v3 configuration.
 * Set SANITY_PROJECT_ID (and optionally SANITY_DATASET, default "production") before running
 * `npx sanity dev` or `npx sanity deploy` from the `sanity/` directory.
 */
export const sanityConfig = {
  name: 'gsc-tech',
  title: 'Grow Spark Tech CMS',
  projectId: process.env.SANITY_PROJECT_ID ?? process.env.PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.SANITY_DATASET ?? 'production',
  schema: {
    types: schemaTypes,
  },
};

export default sanityConfig;
