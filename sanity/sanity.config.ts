import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './project';
import { schemaTypes } from './schemas';

/** Sanity Studio configuration. Run Studio commands from the `sanity/` directory. */
export default defineConfig({
  name: 'gsc-tech',
  title: 'Grow Spark Tech CMS',
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});
