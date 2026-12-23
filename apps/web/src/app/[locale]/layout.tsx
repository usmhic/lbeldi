// Fonts ship with the site (no third-party requests). Browsers only download the scripts a page uses.
import '@fontsource-variable/bricolage-grotesque/wght.css';
import '@fontsource-variable/noto-sans-arabic/wght.css';
import '@fontsource-variable/reem-kufi/wght.css';
import '../globals.css';
import { type Locale, textDirection } from '@lbeldi/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { Providers } from '@/components/providers';
import { routing } from '@/i18n/routing';
import { publicApiUrl } from '@/lib/api';
import { getDisplayCurrency, getShopSettings } from '@/lib/currency-server';
import { siteUrl } from '@/lib/sitemap';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'common' });
  return {
    title: { default: `${t('appName')} · ${t('tagline')}`, template: `%s · ${t('appName')}` },
    description: t('tagline'),
    metadataBase: new URL(siteUrl()),
    openGraph: { siteName: t('appName'), description: t('tagline'), locale },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [currency, { rates, paymentProvider }] = await Promise.all([
    getDisplayCurrency(),
    getShopSettings(),
  ]);

  return (
    <html lang={locale} dir={textDirection(locale as Locale)}>
      <body className="min-h-screen font-sans text-[15px] antialiased">
        <script
          // Tells browser code where the API is, from runtime configuration.
          dangerouslySetInnerHTML={{
            __html: `window.__LBELDI_API_URL__=${JSON.stringify(publicApiUrl()).replace(/</g, '\\u003c')};`,
          }}
        />
        <NextIntlClientProvider>
          <Providers
            locale={locale as Locale}
            currency={currency}
            rates={rates}
            paymentProvider={paymentProvider}
          >
            <div className="flex min-h-screen flex-col">
              <Header />
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
