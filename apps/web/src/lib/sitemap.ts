import { LOCALES } from '@lbeldi/shared';

/** The public address of the website, for links that search engines follow. */
export function siteUrl(): string {
  return (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  alternates: { languages: Record<string, string> };
}

/**
 * One entry per page, in English, with links to the same page in every language so search
 * engines show buyers the version in their own language.
 */
export function sitemapEntries(
  base: string,
  pages: { path: string; lastModified?: string }[],
): SitemapEntry[] {
  return pages.map(({ path, lastModified }) => ({
    url: `${base}/en${path}`,
    ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
    alternates: {
      languages: Object.fromEntries(LOCALES.map((locale) => [locale, `${base}/${locale}${path}`])),
    },
  }));
}
