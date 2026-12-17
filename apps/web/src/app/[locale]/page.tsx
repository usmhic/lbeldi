import type { Locale } from '@lbeldi/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CooperativeCard, ProductCard } from '@/components/cards';
import { Link } from '@/i18n/navigation';
import { publicApi } from '@/lib/api';

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const [coops, products] = await Promise.all([
    publicApi.cooperatives().catch(() => ({ items: [] })),
    publicApi.products().catch(() => ({ items: [] })),
  ]);

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl bg-clay px-8 py-16 text-white md:px-14">
        <div className="max-w-2xl space-y-5">
          <h1 className="font-serif text-4xl font-bold leading-tight md:text-5xl">{t('home.heroTitle')}</h1>
          <p className="text-lg text-white/85">{t('home.heroSubtitle')}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/cooperatives" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-clay">
              {t('home.featuredCoops')}
            </Link>
            <Link href="/shop" className="rounded-full border border-white/60 px-5 py-2.5 text-sm font-semibold">
              {t('common.shopNow')}
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-bold">{t('home.featuredCoops')}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coops.items.slice(0, 6).map((coop) => (
            <CooperativeCard key={coop.id} coop={coop} locale={locale} />
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-bold">{t('home.featuredProducts')}</h2>
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {products.items.slice(0, 8).map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        {(['1', '2', '3'] as const).map((n) => (
          <div key={n} className="card p-6">
            <h3 className="mb-2 font-serif text-lg font-semibold text-majorelle">{t(`home.how${n}Title`)}</h3>
            <p className="text-sm text-ink/70">{t(`home.how${n}Body`)}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
