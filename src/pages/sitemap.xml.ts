import type { APIRoute } from 'astro';
import { serviceDetails } from '../data/services';
import { fetchBlogPosts, fetchProjects } from '../lib/sanityContent';

const staticPaths = ['/', '/about-us', '/projects', '/services', '/contactus', '/blog'];

export const GET: APIRoute = async ({ site }) => {
  const [projects, posts] = await Promise.all([fetchProjects(), fetchBlogPosts()]);
  const origin = site ? site.toString().replace(/\/+$/, '') : '';
  const servicePaths = serviceDetails.map((s) => `/services/${s.slug}`);
  const verifiedProjects = projects
    .filter((p) => p.placeholder === false)
    .map((p) => `/projects/${p.slug}`);

  const urls = [...staticPaths, ...servicePaths, ...verifiedProjects, ...posts.map((p) => `/blog/${p.slug}`)];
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
