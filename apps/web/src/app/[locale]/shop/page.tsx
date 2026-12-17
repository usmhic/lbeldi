import { type Locale, PRODUCT_CATEGORIES } from '@lbeldi/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProductCard } from '@/components/cards';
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
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold">{t('nav.shop')}</h1>
      <form className="flex flex-wrap gap-3">
        {category && <input type="hidden" name="category" value={category} />}
        <input name="q" defaultValue={q} placeholder={t('common.search')} className="input max-w-sm" />
        <button className="btn" type="submit">{t('common.search')}</button>
      </form>
      <div className="flex flex-wrap gap-2">
        <Link href="/shop" className={`btn-ghost ${!category ? 'bg-sand-dark' : ''}`}>{t('common.all')}</Link>
        {PRODUCT_CATEGORIES.map((c) => (
          <Link key={c} href={{ pathname: '/shop', query: { category: c } }} className={`btn-ghost ${category === c ? 'bg-sand-dark' : ''}`}>
            {t(`categories.${c}`)}
          </Link>
        ))}
      </div>
      {products.items.length === 0 ? (
        <p className="text-ink/60">{t('product.empty')}</p>
      ) : (
        <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
          {products.items.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
        </div>
      )}
    </div>
  );
}
