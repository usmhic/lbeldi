'use client';

import { type Locale, formatMoney } from '@lbeldi/shared';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { FormError } from '@/components/field';
import { useSession } from '@/components/providers';
import { OrderActions, OrderDetails } from '@/components/workspace/order-parts';
import { Badge, Empty, PageHeader, STATUS_TONE } from '@/components/workspace/parts';
import { coopApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

export default function OrdersPage() {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const { token } = useSession();
  const { data: orders, error, reload } = useResource(coopApi.orders);

  return (
    <>
      <PageHeader title={t('dashboard.orders')} />
      <FormError message={error} />
      {!orders ? (
        !error && <p>{t('common.loading')}</p>
      ) : orders.length === 0 ? (
        <Empty>{t('dashboard.noOrders')}</Empty>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="card space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <OrderDetails order={order} open={order.status !== 'DELIVERED'} />
                <div className="flex items-center justify-between gap-3 max-sm:w-full sm:flex-col sm:items-end sm:gap-2">
                  <Badge tone={STATUS_TONE[order.status]}>{t(`orderStatus.${order.status}`)}</Badge>
                  <p className="font-semibold">{formatMoney(order.totalMad, 'MAD', locale)}</p>
                  <p className="text-xs text-muted">
                    {format.dateTime(new Date(order.createdAt), { dateStyle: 'medium' })}
                  </p>
                </div>
              </div>
              <OrderActions
                order={order}
                onMove={async (input) => {
                  await coopApi.updateOrder(token!, order.id, input);
                  await reload();
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
