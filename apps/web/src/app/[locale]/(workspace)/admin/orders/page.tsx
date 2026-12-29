'use client';

import { type Locale, ORDER_STATUSES, formatMoney } from '@lbeldi/shared';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { FormError } from '@/components/field';
import { OrderActions, OrderDetails } from '@/components/workspace/order-parts';
import { DataTable } from '@/components/workspace/data-table';
import { FilterSelect, SearchBox, useFilters } from '@/components/workspace/filters';
import { Badge, Empty, PageHeader, Pager, STATUS_TONE } from '@/components/workspace/parts';
import { useSession } from '@/components/providers';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

export default function AdminOrdersPage() {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const { token } = useSession();
  const filters = useFilters();
  const [q, status, late, page] = ['q', 'status', 'late', 'page'].map(filters.get);
  const load = useCallback(
    (token: string) => adminApi.orders(token, { q, status, late, page }),
    [q, status, late, page],
  );
  const { data, error, loading, reload } = useResource(load);

  return (
    <>
      <PageHeader title={t('admin.orders')} />
      <div className="flex flex-wrap gap-3">
        <SearchBox label={t('admin.searchOrders')} value={q} onChange={(q) => filters.set({ q })} />
        <FilterSelect
          label={t('dashboard.status')}
          value={late ? 'late' : status}
          options={[
            ...ORDER_STATUSES.map((s) => ({ value: s as string, label: t(`orderStatus.${s}`) })),
            { value: 'late', label: t('admin.late') },
          ]}
          onChange={(value) =>
            filters.set(
              value === 'late'
                ? { late: 'true', status: undefined }
                : { status: value, late: undefined },
            )
          }
        />
      </div>
      <FormError message={error} />
      {!data ? (
        <p>{t('common.loading')}</p>
      ) : data.items.length === 0 ? (
        <Empty>{t('workspace.noMatch')}</Empty>
      ) : (
        <>
          <DataTable
            caption={t('admin.orders')}
            rows={data.items}
            rowKey={(order) => order.id}
            busy={loading}
            columns={[
              {
                header: t('admin.details'),
                cell: (order) => (
                  <OrderDetails order={order}>
                    <OrderActions
                      order={order}
                      onMove={async (input) => {
                        await adminApi.moveOrder(token!, order.id, input);
                        await reload();
                      }}
                    />
                  </OrderDetails>
                ),
              },
              { header: t('roles.COOP_OWNER'), cell: (order) => order.cooperative.name },
              {
                header: t('admin.date'),
                cell: (order) =>
                  format.dateTime(new Date(order.createdAt), { dateStyle: 'medium' }),
              },
              {
                header: t('dashboard.status'),
                cell: (order) => (
                  <Badge tone={STATUS_TONE[order.status]}>{t(`orderStatus.${order.status}`)}</Badge>
                ),
              },
              {
                header: t('orders.total'),
                end: true,
                cell: (order) => (
                  <span className="font-semibold whitespace-nowrap">
                    {formatMoney(order.totalMad, 'MAD', locale)}
                  </span>
                ),
              },
            ]}
          />
          <Pager {...data} onChange={(page) => filters.set({ page: String(page) })} />
        </>
      )}
    </>
  );
}
