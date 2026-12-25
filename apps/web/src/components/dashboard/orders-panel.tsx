'use client';

import {
  type Locale,
  ORDER_TRANSITIONS,
  type OrderDto,
  type OrderStatus,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { coopApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';
import { FormError } from './field';

export function OrdersPanel({ token }: { token: string }) {
  const t = useTranslations();
  const errorText = useErrorText();
  const locale = useLocale() as Locale;
  const [orders, setOrders] = useState<OrderDto[] | null>(null);
  const [tracking, setTracking] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(
    () =>
      coopApi
        .orders(token)
        .then(setOrders)
        .catch((e: unknown) => setError(errorText(e))),
    [token, errorText],
  );
  useEffect(() => void reload(), [reload]);

  async function move(order: OrderDto, status: OrderStatus) {
    setBusy(order.id);
    setError(null);
    try {
      await coopApi.updateOrder(token, order.id, {
        status,
        trackingNumber: tracking[order.id]?.trim() || undefined,
      });
      await reload();
    } catch {
      setError(t('dashboard.updateFailed'));
    } finally {
      setBusy(null);
    }
  }

  if (!orders) return error ? <FormError message={error} /> : <p>{t('common.loading')}</p>;
  if (orders.length === 0) return <p className="card p-6 text-muted">{t('dashboard.noOrders')}</p>;

  return (
    <div className="space-y-4">
      <FormError message={error} />
      {orders.map((order) => {
        const next = ORDER_TRANSITIONS[order.status];
        return (
          <article key={order.id} className="card space-y-3 p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <h3 className="font-semibold">{order.reference}</h3>
                <p className="text-xs text-muted">
                  {new Date(order.createdAt).toLocaleDateString(locale)} · {order.buyer?.name} ·{' '}
                  {order.shippingAddress.city}, {order.shippingAddress.country}
                </p>
              </div>
              <span className="h-fit rounded-full bg-wool-dark px-3 py-1 text-xs font-medium">
                {t(`orderStatus.${order.status}`)}
              </span>
            </div>
            <ul className="text-sm">
              {order.items.map((i) => (
                <li key={i.productId}>
                  {i.quantity} × {localize(i.title, locale)}
                </li>
              ))}
            </ul>
            <p className="text-sm font-semibold">{formatMoney(order.totalMad, 'MAD', locale)}</p>
            {order.trackingNumber && (
              <p className="text-xs text-muted" dir="auto">
                {t('dashboard.trackingNumber')}: {order.trackingNumber}
              </p>
            )}
            {next.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {next.includes('SHIPPED') && (
                  <input
                    className="input max-w-56"
                    dir="ltr"
                    aria-label={t('dashboard.trackingNumber')}
                    placeholder={t('dashboard.trackingNumber')}
                    value={tracking[order.id] ?? ''}
                    onChange={(e) => setTracking({ ...tracking, [order.id]: e.target.value })}
                  />
                )}
                {next.map((status) => (
                  <button
                    key={status}
                    type="button"
                    disabled={busy === order.id}
                    className={status === 'CANCELLED' ? 'btn-ghost text-red-700' : 'btn'}
                    onClick={() => void move(order, status)}
                  >
                    {t('dashboard.advanceTo', { status: t(`orderStatus.${status}`) })}
                  </button>
                ))}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
