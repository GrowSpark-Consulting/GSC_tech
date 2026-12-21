import { sanityFetch } from './sanity';
import { projects as localProjects, type ProjectRecord } from '../data/projects';
import { reviews as localReviews, type Review } from '../data/reviews';

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string;
  author?: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  body: string[];
}

interface SanityProjectDoc {
  _id: string;
  slug?: string;
  name: string;
  timeline?: string;
  description?: string;
  industry?: string[];
  type?: string[];
  app?: string[];
  externalUrl?: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  coverImageWidth?: number;
  coverImageHeight?: number;
  missionTitle?: string;
  mission?: string[];
}

interface SanityReviewDoc {
  _id: string;
  name: string;
  date?: string;
  publishedAt?: string;
  rating?: number;
  text: string;
  avatarUrl?: string;
  avatarAlt?: string;
  sourceUrl?: string;
  publicationApproved?: boolean;
}

interface SanityPostDoc {
  _id: string;
  slug?: string;
  title: string;
  excerpt?: string;
  publishedAt?: string;
  author?: string;
  coverImageUrl?: string;
  coverImageAlt?: string;
  body?: string[] | string;
}

const PROJECTS_QUERY = `*[_type == "project"] | order(order asc, _createdAt desc) {
  _id,
  "slug": slug.current,
  name,
  timeline,
  description,
  industry,
  type,
  app,
  externalUrl,
  "coverImageUrl": coverImage.asset->url,
  "coverImageAlt": coverImage.alt,
  "coverImageWidth": coverImage.asset->metadata.dimensions.width,
  "coverImageHeight": coverImage.asset->metadata.dimensions.height,
  missionTitle,
  mission
}`;

const REVIEWS_QUERY = `*[_type == "review" && publicationApproved == true] | order(publishedAt desc, _createdAt desc) {
  _id,
  name,
  date,
  publishedAt,
  rating,
  text,
  "avatarUrl": avatar.asset->url,
  "avatarAlt": avatar.alt,
  sourceUrl,
  publicationApproved
}`;

const POSTS_QUERY = `*[_type == "post" && defined(slug.current)] | order(publishedAt desc, _createdAt desc) {
  _id,
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  author,
  "coverImageUrl": coverImage.asset->url,
  "coverImageAlt": coverImage.alt,
  body
}`;

export async function fetchProjects(): Promise<ProjectRecord[]> {
  const docs = await sanityFetch<SanityProjectDoc[]>(PROJECTS_QUERY);
  if (!docs || docs.length === 0) return localProjects;

  return docs
    .filter((d) => Boolean(d.slug && d.name))
    .map((d, i) => ({
      id: d._id,
      number: i + 1,
      slug: d.slug!,
      name: d.name,
      timeline: d.timeline,
      description: d.description ?? '',
      industry: (d.industry ?? []) as ProjectRecord['industry'],
      type: (d.type?.length ? d.type : ['Business Platform']) as ProjectRecord['type'],
      app: (d.app?.length ? d.app : ['Web']) as ProjectRecord['app'],
      websiteUrl: d.externalUrl,
      ...(d.coverImageUrl
        ? {
            image: {
              src: d.coverImageUrl,
              alt: d.coverImageAlt ?? d.name,
              width: d.coverImageWidth ?? 1280,
              height: d.coverImageHeight ?? 720,
            },
          }
        : {}),
      placeholder: false,
      ...(d.mission?.length
        ? {
            caseStudy: {
              missionTitle: d.missionTitle ?? 'The problem',
              mission: d.mission,
              blocks: [{ kind: 'mission' as const }],
            },
          }
        : {}),
    }));
}

export async function fetchReviews(): Promise<Review[]> {
  const docs = await sanityFetch<SanityReviewDoc[]>(REVIEWS_QUERY);
  if (!docs || docs.length === 0) return localReviews;

  return docs.map((d) => {
    const rawRating = Math.round(d.rating ?? 5);
    const clamped = Math.min(5, Math.max(1, rawRating)) as 1 | 2 | 3 | 4 | 5;
    return {
      id: d._id,
      name: d.name,
      date: d.date ?? (d.publishedAt ? new Date(d.publishedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'Recent'),
      datetime: d.publishedAt,
      rating: clamped,
      text: d.text,
      ...(d.avatarUrl ? { avatar: { src: d.avatarUrl, alt: d.avatarAlt ?? d.name } } : {}),
      source: { platform: 'google' as const, url: d.sourceUrl },
      placeholder: false,
      publicationApproved: true,
    };
  });
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const docs = await sanityFetch<SanityPostDoc[]>(POSTS_QUERY);
  if (!docs || docs.length === 0) return [];

  return docs
    .filter((d) => Boolean(d.slug && d.title))
    .map((d) => ({
      id: d._id,
      slug: d.slug!,
      title: d.title,
      excerpt: d.excerpt ?? '',
      publishedAt: d.publishedAt ?? '',
      author: d.author,
      coverImageUrl: d.coverImageUrl,
      coverImageAlt: d.coverImageAlt ?? d.title,
      body: Array.isArray(d.body)
        ? d.body
        : typeof d.body === 'string'
          ? d.body.split(/\n\n+/).filter(Boolean)
          : [],
    }));
}
