import { describe, expect, it } from 'vitest';
import { sitemapEntries } from './sitemap';

describe('sitemapEntries', () => {
  it('lists each page with its four language versions', () => {
    const [home, story] = sitemapEntries('https://lbeldi.example', [
      { path: '' },
      { path: '/cooperatives/tamount-argan', lastModified: '2026-12-01T10:00:00.000Z' },
    ]);

    expect(home.url).toBe('https://lbeldi.example/en');
    expect(home.lastModified).toBeUndefined();
    expect(story.url).toBe('https://lbeldi.example/en/cooperatives/tamount-argan');
    expect(story.lastModified).toEqual(new Date('2026-12-01T10:00:00.000Z'));
    expect(story.alternates.languages).toEqual({
      en: 'https://lbeldi.example/en/cooperatives/tamount-argan',
      fr: 'https://lbeldi.example/fr/cooperatives/tamount-argan',
      es: 'https://lbeldi.example/es/cooperatives/tamount-argan',
      ar: 'https://lbeldi.example/ar/cooperatives/tamount-argan',
    });
  });
});
