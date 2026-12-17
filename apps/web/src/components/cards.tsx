import { type CooperativeSummaryDto, type Locale, type ProductDto, localize } from '@lbeldi/shared';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Cover } from './art';
import { Price } from './providers';

export async function VerifiedBadge({ status }: { status: string }) {
  const t = await getTranslations('common');
  if (status !== 'VERIFIED') {
    return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">{t('pending')}</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-majorelle/10 px-2.5 py-0.5 text-xs font-semibold text-majorelle">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
        <path d="M10 1l2.4 2.1 3.2-.3.6 3.1 2.8 1.6-1.3 2.9 1.3 2.9-2.8 1.6-.6 3.1-3.2-.3L10 19l-2.4-2.1-3.2.3-.6-3.1L1 12.5l1.3-2.9L1 6.5l2.8-1.6.6-3.1 3.2.3z" />
        <path d="M8.6 12.6l-2.3-2.3-1 1 3.3 3.3 6-6-1-1z" fill="white" />
      </svg>
      {t('verified')}
    </span>
  );
}

export async function CooperativeCard({ coop, locale }: { coop: CooperativeSummaryDto; locale: Locale }) {
  const t = await getTranslations();
  return (
    <Link href={`/cooperatives/${coop.slug}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Cover src={coop.coverUrl} seed={coop.slug} label={coop.coverUrl ? coop.name : undefined} className="h-40 w-full" />
      <div className="space-y-2 p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-semibold group-hover:text-clay">{coop.name}</h3>
          <VerifiedBadge status={coop.status} />
        </div>
        <p className="text-sm text-ink/70">{localize(coop.tagline, locale)}</p>
        <p className="text-xs text-ink/50">
          {t(`regions.${coop.region}`)}
          {coop.memberCount ? ` · ${t('common.members', { count: coop.memberCount })}` : ''}
          {coop.womenLed ? ` · ${t('common.womenLed')}` : ''}
        </p>
      </div>
    </Link>
  );
}

export async function ProductCard({ product, locale }: { product: ProductDto; locale: Locale }) {
  const title = localize(product.title, locale);
  return (
    <Link href={`/products/${product.id}`} className="card group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <Cover src={product.images[0]} seed={product.id} label={product.images[0] ? undefined : title} className="aspect-square w-full" />
      <div className="space-y-1 p-4">
        <h3 className="line-clamp-2 text-sm font-semibold group-hover:text-clay">{title}</h3>
        <p className="text-xs text-ink/60">{product.cooperative.name}</p>
        <Price amountMad={product.priceMad} className="block font-semibold text-clay" />
      </div>
    </Link>
  );
}
