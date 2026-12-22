import type { MetadataRoute } from 'next';
import { LOCALES } from '@lbeldi/shared';
import { siteUrl } from '@/lib/sitemap';

export const dynamic = 'force-dynamic';

/** /robots.txt: public pages are open to search engines; account pages are not. */
export default function robots(): MetadataRoute.Robots {
  const accountPaths = [
    '/cart',
    '/checkout',
    '/orders',
    '/dashboard',
    '/admin',
    '/login',
    '/register',
  ];
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: LOCALES.flatMap((locale) => accountPaths.map((path) => `/${locale}${path}`)),
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
