import { describe, expect, it, vi } from 'vitest';
import type { SanityClient } from '@sanity/client';
import { isSanityConfigured, sanityFetch } from '../../src/lib/sanity';
import { fetchBlogPosts, fetchProjects, fetchReviews } from '../../src/lib/sanityContent';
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
});
