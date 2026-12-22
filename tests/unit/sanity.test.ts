import { describe, expect, it, vi } from 'vitest';
import type { SanityClient } from '@sanity/client';
import { isSanityConfigured, sanityFetch } from '../../src/lib/sanity';
import { fetchBlogPosts, fetchProjects, fetchReviews, mapProject, type SanityProjectDoc } from '../../src/lib/sanityContent';
import { projects as localProjects } from '../../src/data/projects';
import { reviews as localReviews } from '../../src/data/reviews';
import { schemaTypes } from '../../sanity/schemas';

describe('sanity integration', () => {
  it('registers all three schemas (project, review, post)', () => {
    expect(schemaTypes.map((s) => s.name)).toEqual(['project', 'review', 'post']);
  });

  it('is unconfigured by default when SANITY_PROJECT_ID is not set', () => {
    expect(isSanityConfigured({ projectId: '', dataset: 'production', apiVersion: '2026-01-01', token: '' })).toBe(false);
    expect(isSanityConfigured({ projectId: 'abc123', dataset: 'production', apiVersion: '2026-01-01', token: '' })).toBe(true);
  });

  it('logs connection failures clearly and returns null rather than pretending live data succeeded', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const failingClient = {
      fetch: vi.fn().mockRejectedValue(new Error('Network timeout')),
    } as unknown as SanityClient;

    const result = await sanityFetch('*[_type == "project"]', {}, failingClient);
    expect(result).toBeNull();
    expect(errSpy).toHaveBeenCalledWith(
      expect.stringContaining('live CMS integration is NOT active'),
      'Network timeout',
    );
    errSpy.mockRestore();
  });

  it('falls back cleanly to local projects, reviews, and empty blog posts when unconfigured', async () => {
    expect(await sanityFetch('*[_type == "project"]')).toBeNull();
    expect(await fetchProjects()).toEqual(localProjects);
    expect(await fetchReviews()).toEqual(localReviews);
    expect(await fetchBlogPosts()).toEqual([]);
  });

  /** The documents scripts/migrate-projects-to-sanity.ts creates; GROQ returns null for absent fields. */
  const migrated = localProjects.map((p) => ({
    _id: `project-${p.slug}`,
    slug: p.slug,
    name: p.name,
    timeline: p.timeline ?? null,
    description: p.description,
    industry: p.industry,
    type: p.type,
    app: p.app,
    externalUrl: p.websiteUrl ?? null,
    coverImageUrl: null,
    missionTitle: p.caseStudy?.missionTitle || null,
    mission: p.caseStudy?.mission.length ? p.caseStudy.mission : null,
  })) as unknown as SanityProjectDoc[];

  it('all 12 migrated projects map back to the existing website records, screenshots included', () => {
    expect(migrated).toHaveLength(12);
    expect(migrated.map(mapProject)).toEqual(localProjects);
  });

  it('an uploaded cover image replaces the local screenshot', () => {
    const image = mapProject({ ...migrated[0], coverImageUrl: 'https://cdn.sanity.io/x.webp', coverImageWidth: 10, coverImageHeight: 5 }, 0).image;
    expect(image).toEqual({ src: 'https://cdn.sanity.io/x.webp', alt: 'BoutiqueWare', width: 10, height: 5 });
  });

  it('a project that exists only in Sanity never shows the template case-study copy', () => {
    const p = mapProject({ _id: 'abc', slug: 'new', name: 'New' }, 12);
    expect(p.caseStudy).toEqual({ placeholder: true, missionTitle: '', mission: [], blocks: [{ kind: 'image', layout: 'single' }] });
  });
});
