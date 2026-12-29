'use client';

import {
  type Locale,
  SELLER_STEPS,
  type SellerStep,
  formatTotal,
  localize,
  sellerSteps,
  sellerSummary,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCooperative } from '@/components/dashboard/cooperative-context';
import { FormError } from '@/components/field';
import { Icon } from '@/components/icons';
import { Badge, PageHeader, STATUS_TONE, Stat } from '@/components/workspace/parts';
import { Link } from '@/i18n/navigation';
import { coopApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

const loadShop = (token: string) => Promise.all([coopApi.orders(token), coopApi.products(token)]);

const STEP_TEXT = {
  profile: { title: 'stepProfile', hint: 'stepProfileHint', href: '/dashboard/profile' },
  story: { title: 'stepStory', hint: 'stepStoryHint', href: '/dashboard/story' },
  product: { title: 'stepProduct', hint: 'stepProductHint', href: '/dashboard/products?new=1' },
  verified: { title: 'stepVerified', hint: 'stepVerifiedHint', href: null },
} as const;

export default function DashboardPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { coop } = useCooperative();
  const { data, error } = useResource(loadShop);

  if (!data) return error ? <FormError message={error} /> : <p>{t('common.loading')}</p>;
  const [orders, products] = data;
  const steps = sellerSteps(coop, products);
  const { toPrepare, salesMad, onSale, lowStock } = sellerSummary(orders, products);

  return (
    <>
      <PageHeader title={t('dashboard.overview')}>
        {/* The public page exists once the cooperative is verified. */}
        {coop.status === 'VERIFIED' && (
          <Link href={`/cooperatives/${coop.slug}`} className="btn-secondary">
            {t('dashboard.viewPage')}
          </Link>
        )}
      </PageHeader>
      <FormError message={error} />
      {orders.length === 0 && SELLER_STEPS.some((step) => !steps[step]) && <Steps done={steps} />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label={t('workspace.sales30')} value={formatTotal(salesMad, locale)} />
        <Stat label={t('dashboard.toPrepare')} value={toPrepare.length} />
        <Stat label={t('dashboard.onSale')} value={onSale} />
      </div>
      <section className="card p-4 sm:p-5" aria-labelledby="to-prepare">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="to-prepare" className="font-semibold">
            {t('dashboard.toPrepare')}
          </h2>
          <Link href="/dashboard/orders" className="link">
            {t('dashboard.toOrders')}
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
        {toPrepare.length === 0 ? (
          <p className="text-sm text-muted">{t('dashboard.nothingToPrepare')}</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {toPrepare.slice(0, 5).map((order) => (
              <li key={order.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    {order.items
                      .map((item) => `${item.quantity} × ${localize(item.title, locale)}`)
                      .join(', ')}
                  </p>
                  <p className="text-xs text-muted">
                    {order.reference} · {order.shippingAddress.city}
                  </p>
                </div>
                <Badge tone={STATUS_TONE[order.status]}>{t(`orderStatus.${order.status}`)}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
      {lowStock.length > 0 && (
        <section className="card p-4 sm:p-5" aria-labelledby="low-stock">
          <h2 id="low-stock" className="mb-1 font-semibold">
            {t('dashboard.lowStock')}
          </h2>
          <ul className="divide-y divide-line text-sm">
            {lowStock.map((product) => (
              <li key={product.id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1 truncate">{localize(product.title, locale)}</span>
                <Badge tone={product.stock === 0 ? 'bad' : 'waiting'}>
                  {t('dashboard.stockLeft', { count: product.stock })}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** Leads a new cooperative to its first order, after which it knows the way. */
function Steps({ done }: { done: Record<SellerStep, boolean> }) {
  const t = useTranslations('dashboard');
  return (
    <section className="card p-4 sm:p-5" aria-labelledby="steps">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="steps" className="font-display text-lg font-semibold">
          {t('startTitle')}
        </h2>
        <p className="text-sm text-muted">
          {t('stepsDone', {
            done: SELLER_STEPS.filter((step) => done[step]).length,
            total: SELLER_STEPS.length,
          })}
        </p>
      </div>
      <ol className="divide-y divide-line">
        {SELLER_STEPS.map((step) => {
          const { title, hint, href } = STEP_TEXT[step];
          const row = (
            <>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${done[step] ? 'bg-olive text-white' : 'border-2 border-line'}`}
              >
                {done[step] && <Icon name="check" className="h-4 w-4" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-medium ${done[step] ? 'text-muted' : ''}`}>
                  {t(title)}
                </span>
                {!done[step] && <span className="block text-sm text-muted">{t(hint)}</span>}
              </span>
            </>
          );
          return (
            <li key={step} data-done={done[step]}>
              {href && !done[step] ? (
                <Link href={href} className="flex items-center gap-3 py-3 hover:text-madder">
                  {row}
                  <Icon name="arrow" className="h-4 w-4 shrink-0 text-muted" />
                </Link>
              ) : (
                <div className="flex items-center gap-3 py-3">{row}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
