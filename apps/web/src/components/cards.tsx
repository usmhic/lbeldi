import { type CooperativeSummaryDto, type Locale, type ProductDto, localize } from '@lbeldi/shared';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Cover } from './art';
import { Icon } from './icons';
import { Price } from './providers';

export async function VerifiedBadge({
  status,
  compact = false,
}: {
  status: string;
  compact?: boolean;
}) {
  const t = await getTranslations('common');
  if (status !== 'VERIFIED') {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
        {t('pending')}
      </span>
    );
  }
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-majorelle-soft px-2.5 py-1 text-xs font-semibold text-majorelle"
      title={t('verified')}
    >
      <Icon name="shield" className="h-3.5 w-3.5" />
      {compact ? <span className="sr-only">{t('verified')}</span> : t('verified')}
    </span>
  );
}

export async function CooperativeCard({
  coop,
  locale,
  heading: Heading = 'h3',
}: {
  coop: CooperativeSummaryDto;
  locale: Locale;
  /** h2 on pages where the cards come right after the title, so no level is skipped. */
  heading?: 'h2' | 'h3';
}) {
  const t = await getTranslations();
  return (
    <Link
      href={`/cooperatives/${coop.slug}`}
      className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:shadow-lg hover:shadow-ink/5"
    >
      <Cover
        src={coop.coverUrl}
        seed={coop.slug}
        className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.02]"
      />
      <div className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <Heading className="font-display text-xl font-semibold leading-snug">{coop.name}</Heading>
          <VerifiedBadge status={coop.status} compact />
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted">
          {localize(coop.tagline, locale)}
        </p>
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <Icon name="pin" className="h-4 w-4" />
          {t(`regions.${coop.region}`)}
          {coop.memberCount ? ` · ${t('common.members', { count: coop.memberCount })}` : ''}
        </p>
      </div>
    </Link>
  );
}

export async function ProductCard({
  product,
  locale,
  heading: Heading = 'h3',
}: {
  product: ProductDto;
  locale: Locale;
  heading?: 'h2' | 'h3';
}) {
  const t = await getTranslations('product');
  const title = localize(product.title, locale);
  const soldOut = product.stock <= 0;
  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <Cover
          src={product.images[0]}
          seed={product.id}
          alt={title}
          className="aspect-square w-full transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className="space-y-1 px-1 pt-3">
        <p className="flex items-center gap-1 text-xs text-muted">
          {product.cooperative.name}
          {product.cooperative.status === 'VERIFIED' && (
            <Icon name="shield" className="h-3.5 w-3.5 shrink-0 text-majorelle" />
          )}
        </p>
        <Heading className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-madder">
          {title}
        </Heading>
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
          <Price amountMad={product.priceMad} className={soldOut ? 'text-muted' : undefined} />
          {soldOut && <span className="text-red-700">{t('outOfStock')}</span>}
        </p>
      </div>
    </Link>
  );
}

export function SectionHeader({
  title,
  lead,
  href,
  linkLabel,
}: {
  title: string;
  lead?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl space-y-2">
        <h2 className="h-section">{title}</h2>
        {lead && <p className="text-muted">{lead}</p>}
      </div>
      {href && (
        <Link href={href} className="link">
          {linkLabel}
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
