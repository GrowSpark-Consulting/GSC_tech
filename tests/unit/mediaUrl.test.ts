import { describe, expect, it } from 'vitest';
import { resolveMediaUrl } from '../../src/config/site';

describe('resolveMediaUrl', () => {
  it('returns the local path when baseUrl is unset or blank', () => {
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', undefined)).toBe('/media/video/waves-loop.mp4');
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', '')).toBe('/media/video/waves-loop.mp4');
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', '   ')).toBe('/media/video/waves-loop.mp4');
  });

  it('joins an external HTTPS base URL without double slashes', () => {
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', 'https://media.example.com')).toBe(
      'https://media.example.com/media/video/waves-loop.mp4',
    );
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', 'https://media.example.com/')).toBe(
      'https://media.example.com/media/video/waves-loop.mp4',
    );
    expect(resolveMediaUrl('media/video/waves-loop-poster.jpg', 'https://media.example.com///')).toBe(
      'https://media.example.com/media/video/waves-loop-poster.jpg',
    );
  });

  it('preserves already-absolute HTTP(S) URLs unchanged', () => {
    const direct = 'https://cdn.example.com/custom/waves-loop.mp4';
    expect(resolveMediaUrl(direct, 'https://media.example.com')).toBe(direct);
    expect(resolveMediaUrl(direct, undefined)).toBe(direct);
  });

  it('ignores non-HTTP(S) base URLs and falls back to the local path', () => {
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', 'ftp://media.example.com')).toBe(
      '/media/video/waves-loop.mp4',
    );
    expect(resolveMediaUrl('/media/video/waves-loop.mp4', 'not-a-url')).toBe('/media/video/waves-loop.mp4');
  });
});
