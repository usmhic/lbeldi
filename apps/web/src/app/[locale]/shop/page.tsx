import { type Locale, PRODUCT_CATEGORIES } from '@lbeldi/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProductCard } from '@/components/cards';
import { Icon } from '@/components/icons';
import { Link } from '@/i18n/navigation';
import { publicApi } from '@/lib/api';

export default async function Shop({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { category, q } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();
  const products = await publicApi.products({ category, q });

  return (
    <div className="container-page space-y-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="h-section">{category ? t(`categories.${category}`) : t('nav.shop')}</h1>
        <form role="search" className="relative w-full max-w-sm">
          {category && <input type="hidden" name="category" value={category} />}
          <label htmlFor="q" className="sr-only">
            {t('common.search')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t('common.search')}
            className="input rounded-full pe-12"
          />
          <button
            type="submit"
            className="absolute inset-y-1 end-1 grid w-9 place-items-center rounded-full bg-ink text-white"
            aria-label={t('common.search')}
          >
            <Icon name="arrow" className="h-4 w-4" />
          </button>
        </form>
      </div>
      <nav aria-label={t('product.category')} className="-mx-4 overflow-x-auto px-4">
        <ul className="flex gap-2 pb-1">
          <li>
            <Link
              href="/shop"
              className={`chip whitespace-nowrap ${!category ? 'chip-active' : ''}`}
              aria-current={!category ? 'page' : undefined}
            >
              {t('common.all')}
            </Link>
          </li>
          {PRODUCT_CATEGORIES.map((c) => (
            <li key={c}>
              <Link
                href={{ pathname: '/shop', query: { category: c } }}
                className={`chip whitespace-nowrap ${category === c ? 'chip-active' : ''}`}
                aria-current={category === c ? 'page' : undefined}
              >
                {t(`categories.${c}`)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {products.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line py-16 text-center text-muted">
          {t('product.empty')}
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {products.items.map((p) => (
            <ProductCard key={p.id} product={p} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
