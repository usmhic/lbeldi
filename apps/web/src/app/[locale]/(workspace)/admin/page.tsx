'use client';

import { type Locale, formatTotal } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { FormError } from '@/components/field';
import { PageHeader, Stat, Waiting } from '@/components/workspace/parts';
import { SalesChart } from '@/components/workspace/sales-chart';
import { Link } from '@/i18n/navigation';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

export default function AdminOverviewPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { data, error } = useResource(adminApi.overview);
  const money = (mad: number) => formatTotal(mad, locale);

  if (!data) return error ? <FormError message={error} /> : <p>{t('common.loading')}</p>;

  const { waiting, sales, newUsers, totals } = data;
  const work = [
    {
      count: waiting.cooperatives,
      label: t('admin.waitingCooperatives'),
      href: '/admin/cooperatives?status=PENDING',
      icon: 'store',
    },
    {
      count: waiting.lateOrders,
      label: t('admin.waitingLate'),
      href: '/admin/orders?late=true',
      icon: 'clock',
    },
    {
      count: waiting.hiddenProducts,
      label: t('admin.hiddenProducts'),
      href: '/admin/products?hidden=true',
      icon: 'eyeOff',
    },
    {
      count: waiting.suspendedUsers,
      label: t('admin.suspendedUsers'),
      href: '/admin/people?suspended=true',
      icon: 'user',
    },
  ] as const;
  const open = work.filter(({ count }) => count > 0);

  return (
    <>
      <PageHeader title={t('admin.overview')} />
      <FormError message={error} />
      <section aria-labelledby="waiting" className="space-y-3">
        <h2 id="waiting" className="font-semibold">
          {t('admin.waiting')}
        </h2>
        {open.length === 0 ? (
          <p className="notice bg-olive-soft text-olive">{t('admin.nothingWaiting')}</p>
        ) : (
          <ul className="card divide-y divide-line overflow-hidden">
            {open.map((item) => (
              <Waiting key={item.href} {...item} />
            ))}
          </ul>
        )}
      </section>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          label={t('workspace.sales30')}
          value={money(sales.salesMad)}
          note={t('workspace.before', { value: money(sales.previousSalesMad) })}
        />
        <Stat
          label={t('workspace.orders30')}
          value={sales.orders}
          note={t('workspace.before', { value: sales.previousOrders })}
        />
        <Stat
          label={t('admin.newUsers')}
          value={newUsers.count}
          note={t('workspace.before', { value: newUsers.previousCount })}
        />
        <Stat label={t('admin.onSale')} value={totals.products} />
      </div>
      <SalesChart days={data.days} />
      {data.topCooperatives.length > 0 && (
        <section aria-labelledby="top" className="card p-4 sm:p-5">
          <h2 id="top" className="mb-2 font-semibold">
            {t('admin.top')}
          </h2>
          <ol className="divide-y divide-line text-sm">
            {data.topCooperatives.map((coop) => (
              <li key={coop.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                <Link
                  href={`/cooperatives/${coop.slug}`}
                  className="min-w-0 flex-1 font-medium hover:text-madder"
                >
                  {coop.name}
                </Link>
                <span className="text-muted">
                  {t('workspace.orderCount', { count: coop.orders })}
                </span>
                <span className="font-semibold tabular-nums">{money(coop.salesMad)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}
