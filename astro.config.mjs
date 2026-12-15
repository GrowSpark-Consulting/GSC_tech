// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'https://gsc-tech.vercel.app');

export default defineConfig({
  site: siteUrl,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  /* The standalone /reviews page was removed on 2026-12-15 (reviews are now a carousel on Home,
   * Services, Projects and About). Old bookmarks and links land on the home page. */
  redirects: { '/reviews': '/' },
  vite: { plugins: [tailwindcss()] },
});
