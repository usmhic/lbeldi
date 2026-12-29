import type { MetadataRoute } from 'next';
import type { Paginated } from '@lbeldi/shared';
import { publicApi } from '@/lib/api';
import { siteUrl, sitemapEntries } from '@/lib/sitemap';

// Built on each request (and cached by the API calls), so new cooperatives appear without a rebuild.
export const dynamic = 'force-dynamic';

const MAX_PAGES = 50;

async function all<T>(fetchPage: (page: string) => Promise<Paginated<T>>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await fetchPage(String(page));
    items.push(...result.items);
    if (items.length >= result.total || result.items.length === 0) break;
  }
  return items;
}

/** /sitemap.xml: the public pages, cooperative stories and products, in every language. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: { path: string }[] = [
    { path: '' },
    { path: '/shop' },
    { path: '/cooperatives' },
    { path: '/sell' },
  ];
  try {
    const [cooperatives, products] = await Promise.all([
      all((page) => publicApi.cooperatives({ page })),
      all((page) => publicApi.products({ page })),
    ]);
    pages.push(...cooperatives.map((c) => ({ path: `/cooperatives/${c.slug}` })));
    pages.push(...products.map((p) => ({ path: `/products/${p.id}` })));
  } catch {
    // The API is down: still list the main pages rather than fail.
  }
  return sitemapEntries(siteUrl(), pages);
}
