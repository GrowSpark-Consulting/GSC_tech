export default {
  api: {
    projectId: process.env.SANITY_PROJECT_ID ?? process.env.PUBLIC_SANITY_PROJECT_ID ?? '',
    dataset: process.env.SANITY_DATASET ?? 'production',
  },
};
