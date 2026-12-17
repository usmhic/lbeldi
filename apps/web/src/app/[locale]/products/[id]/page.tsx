import { type Locale, localize } from '@lbeldi/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AddToCart } from '@/components/add-to-cart';
import { Cover } from '@/components/art';
import { VerifiedBadge } from '@/components/cards';
import { Price } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { ApiError, publicApi } from '@/lib/api';

type Params = Promise<{ locale: Locale; id: string }>;

async function load(id: string) {
  try {
    return await publicApi.product(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, id } = await params;
  const product = await load(id);
  return { title: localize(product.title, locale), description: localize(product.description, locale) };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [product, t] = await Promise.all([load(id), getTranslations()]);
  const title = localize(product.title, locale);
  const howItsMade = localize(product.howItsMade, locale);

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-3">
        <Cover src={product.images[0]} seed={product.id} label={product.images[0] ? undefined : title} className="aspect-square w-full rounded-2xl" />
        {product.images.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {product.images.slice(1).map((src) => <Cover key={src} src={src} seed={src} className="aspect-square w-full rounded-lg" />)}
          </div>
        )}
      </div>
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-sm text-ink/60">{t(`categories.${product.category}`)}</p>
          <h1 className="font-serif text-3xl font-bold">{title}</h1>
          <Price amountMad={product.priceMad} className="block text-2xl font-semibold text-clay" />
          <p className="text-sm text-ink/60">
            {product.stock > 0 ? t('product.inStock', { count: product.stock }) : t('product.outOfStock')}
            {product.weightGrams ? ` · ${t('product.weight', { grams: product.weightGrams })}` : ''}
          </p>
        </div>
        <AddToCart product={product} />
        {localize(product.description, locale) && (
          <p className="whitespace-pre-line text-ink/80">{localize(product.description, locale)}</p>
        )}
        {howItsMade && (
          <div className="rounded-2xl bg-sand-dark/60 p-5">
            <h2 className="mb-2 font-serif text-lg font-semibold">{t('product.howItsMade')}</h2>
            <p className="whitespace-pre-line text-sm text-ink/80">{howItsMade}</p>
          </div>
        )}
        <Link href={`/cooperatives/${product.cooperative.slug}`} className="card flex items-center justify-between gap-4 p-5 hover:shadow-md">
          <div>
            <p className="text-xs text-ink/60">{t('product.madeBy')}</p>
            <p className="font-serif text-lg font-semibold">{product.cooperative.name}</p>
            <p className="text-xs text-ink/60">{t(`regions.${product.cooperative.region}`)}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <VerifiedBadge status={product.cooperative.status} />
            <span className="text-sm font-medium text-clay">{t('common.viewStory')}</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
