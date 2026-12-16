import type { APIRoute } from 'astro';
import { projects } from '../data/projects';
import { serviceDetails } from '../data/services';

const staticPaths = ['/', '/about-us', '/projects', '/services', '/contactus', '/blog'];

export const GET: APIRoute = ({ site }) => {
  const origin = site ? site.toString().replace(/\/+$/, '') : '';
  const servicePaths = serviceDetails.map((s) => `/services/${s.slug}`);
  const verifiedProjects = projects
    .filter((p) => p.placeholder === false)
    .map((p) => `/projects/${p.slug}`);

  const urls = [...staticPaths, ...servicePaths, ...verifiedProjects];
  const entries = urls
    .map((path) => {
      const loc = path === '/' ? `${origin}/` : `${origin}${path}`;
      return `  <url><loc>${loc}</loc></url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
