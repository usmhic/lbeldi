import { type Locale, localize } from '@lbeldi/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AddToCart } from '@/components/add-to-cart';
import { Cover } from '@/components/art';
import { VerifiedBadge } from '@/components/cards';
import { Icon } from '@/components/icons';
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
  return {
    title: localize(product.title, locale),
    description: localize(product.description, locale),
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const [product, t] = await Promise.all([load(id), getTranslations()]);
  const title = localize(product.title, locale);
  const description = localize(product.description, locale);
  const howItsMade = localize(product.howItsMade, locale);

  return (
    <div className="container-page py-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/shop" className="hover:text-ink">
              {t('nav.shop')}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link
              href={{ pathname: '/shop', query: { category: product.category } }}
              className="hover:text-ink"
            >
              {t(`categories.${product.category}`)}
            </Link>
          </li>
        </ol>
      </nav>
      <div className="grid gap-10 md:grid-cols-2 lg:gap-16">
        <div className="space-y-3">
          <div className="overflow-hidden rounded-3xl border border-line">
            <Cover
              src={product.images[0]}
              seed={product.id}
              alt={title}
              className="aspect-square w-full"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1).map((src) => (
                <Cover
                  key={src}
                  src={src}
                  seed={src}
                  alt={title}
                  className="aspect-square w-full rounded-xl"
                />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <Link
              href={`/cooperatives/${product.cooperative.slug}`}
              className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink"
            >
              {product.cooperative.name}
              <VerifiedBadge status={product.cooperative.status} compact />
            </Link>
            <h1 className="font-serif text-3xl leading-tight font-semibold md:text-4xl">{title}</h1>
            <Price amountMad={product.priceMad} className="block text-2xl font-semibold" />
            <p
              className={`text-sm font-medium ${product.stock > 0 ? 'text-olive' : 'text-red-700'}`}
            >
              {product.stock > 0
                ? t('product.inStock', { count: product.stock })
                : t('product.outOfStock')}
              {product.weightGrams ? (
                <span className="text-muted">
                  {' '}
                  · {t('product.weight', { grams: product.weightGrams })}
                </span>
              ) : null}
            </p>
          </div>

          <AddToCart product={product} />

          <ul className="space-y-2 border-y border-line py-5 text-sm text-muted">
            <li className="flex items-center gap-3">
              <Icon name="lock" className="h-5 w-5 text-ink" />
              {t('product.secureNote')}
            </li>
            <li className="flex items-center gap-3">
              <Icon name="truck" className="h-5 w-5 text-ink" />
              {t('product.shipsFrom', { region: t(`regions.${product.cooperative.region}`) })}
            </li>
          </ul>

          {description && <p className="leading-relaxed whitespace-pre-line">{description}</p>}

          {howItsMade && (
            <section className="space-y-2 rounded-2xl bg-sand-dark/60 p-6">
              <h2 className="font-serif text-lg font-semibold">{t('product.howItsMade')}</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line text-muted">{howItsMade}</p>
            </section>
          )}

          <Link
            href={`/cooperatives/${product.cooperative.slug}`}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition hover:shadow-lg hover:shadow-ink/5"
          >
            <Cover seed={product.cooperative.slug} className="h-14 w-14 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted">{t('product.aboutMaker')}</p>
              <p className="font-serif text-lg font-semibold">{product.cooperative.name}</p>
              <p className="text-sm font-medium text-clay">{t('common.viewStory')}</p>
            </div>
            <Icon
              name="arrow"
              className="h-5 w-5 text-muted transition group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </div>
  );
}
