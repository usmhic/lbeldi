import { type Locale, PRODUCT_CATEGORIES, localize } from '@lbeldi/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Cover } from '@/components/art';
import { CooperativeCard, ProductCard, SectionHeader } from '@/components/cards';
import { Icon, type IconName } from '@/components/icons';
import { Link } from '@/i18n/navigation';
import { publicApi } from '@/lib/api';

const TRUST: { icon: IconName; key: string }[] = [
  { icon: 'shield', key: 'home.trust1' },
  { icon: 'hands', key: 'home.trust2' },
  { icon: 'lock', key: 'home.trust3' },
  { icon: 'truck', key: 'home.trust4' },
];

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const [coops, products] = await Promise.all([
    publicApi.cooperatives().catch(() => ({ items: [] })),
    publicApi.products().catch(() => ({ items: [] })),
  ]);
  const spotlight = coops.items[0];
  // Real photos from cooperatives when they have some, generated patterns otherwise.
  const heroPhotos = [
    ...coops.items.map((c) => c.coverUrl),
    ...products.items.map((p) => p.images[0]),
  ].filter((src): src is string => Boolean(src));

  return (
    <div>
      <section className="container-page grid items-center gap-10 pt-8 pb-12 md:grid-cols-2 md:pt-20 md:pb-24">
        <div className="space-y-6">
          <p className="eyebrow">{t('home.heroEyebrow')}</p>
          <h1 className="h-display">{t('home.heroTitle')}</h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">{t('home.heroSubtitle')}</p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <Link href="/shop" className="btn">
              {t('common.shopNow')}
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link href="/cooperatives" className="btn-secondary">
              {t('home.featuredCoops')}
            </Link>
          </div>
        </div>
        <div className="relative hidden md:block">
          <div className="grid grid-cols-2 gap-4" aria-hidden>
            <Cover src={heroPhotos[0]} seed="hero-a" className="aspect-[4/5] rounded-3xl" />
            <div className="grid gap-4 pt-10">
              <Cover src={heroPhotos[1]} seed="hero-b" className="aspect-square rounded-3xl" />
              <Cover src={heroPhotos[2]} seed="hero-d" className="aspect-[4/3] rounded-3xl" />
            </div>
          </div>
          {spotlight && (
            <Link
              href={`/cooperatives/${spotlight.slug}`}
              className="absolute start-6 bottom-8 max-w-xs space-y-2 rounded-2xl border border-line bg-white/95 p-5 shadow-xl shadow-ink/10 backdrop-blur transition hover:-translate-y-0.5"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-majorelle">
                <Icon name="shield" className="h-4 w-4" />
                {t('common.verified')}
              </p>
              <p className="font-display text-lg font-semibold">{spotlight.name}</p>
              <p className="line-clamp-2 text-sm text-muted">
                {localize(spotlight.tagline, locale)}
              </p>
              <p className="inline-flex items-center gap-1 text-sm font-semibold text-madder">
                {t('common.viewStory')}
                <Icon name="arrow" className="h-4 w-4" />
              </p>
            </Link>
          )}
        </div>
      </section>

      <section aria-label={t('home.howTitle')} className="border-y border-line bg-white">
        <ul className="container-page grid grid-cols-2 gap-6 py-6 md:grid-cols-4">
          {TRUST.map(({ icon, key }) => (
            <li key={key} className="flex items-center gap-3 text-sm font-medium">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-madder-soft text-madder">
                <Icon name={icon} />
              </span>
              {t(key)}
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page space-y-8 py-12 md:py-20">
        <SectionHeader
          title={t('home.featuredCoops')}
          lead={t('home.coopsLead')}
          href="/cooperatives"
          linkLabel={t('common.seeAll')}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coops.items.slice(0, 3).map((coop) => (
            <CooperativeCard key={coop.id} coop={coop} locale={locale} />
          ))}
        </div>
      </section>

      <section className="container-page space-y-6 pb-16">
        <h2 className="h-section">{t('home.categoriesTitle')}</h2>
        <ul className="flex flex-wrap gap-2">
          {PRODUCT_CATEGORIES.map((c) => (
            <li key={c}>
              <Link href={{ pathname: '/shop', query: { category: c } }} className="chip">
                {t(`categories.${c}`)}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page space-y-8 pb-20">
        <SectionHeader
          title={t('home.featuredProducts')}
          href="/shop"
          linkLabel={t('common.seeAll')}
        />
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
          {products.items.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="space-y-10 rounded-3xl bg-ink px-6 py-12 text-white md:px-12">
          <h2 className="h-section">{t('home.howTitle')}</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {(['1', '2', '3'] as const).map((n) => (
              <div key={n} className="space-y-2">
                <p className="font-display text-3xl text-madder-soft/60">0{n}</p>
                <h3 className="text-lg font-semibold">{t(`home.how${n}Title`)}</h3>
                <p className="text-sm leading-relaxed text-white/70">{t(`home.how${n}Body`)}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-8">
            <div className="max-w-xl space-y-1">
              <p className="text-lg font-semibold">{t('home.forCoopsTitle')}</p>
              <p className="text-sm text-white/70">{t('home.forCoopsBody')}</p>
            </div>
            <Link
              href="/register?type=cooperative"
              className="btn w-full bg-white text-ink hover:bg-wool-dark sm:w-auto"
            >
              {t('home.forCoopsCta')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
