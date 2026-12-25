'use client';

import { type Locale, type OrderDto, formatMoney, localize } from '@lbeldi/shared';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useSession } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Link } from '@/i18n/navigation';
import { buyerApi } from '@/lib/api';

export default function OrdersPage() {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const { token, ready } = useSession();
  const [orders, setOrders] = useState<OrderDto[] | null>(null);

  useEffect(() => {
    if (token)
      buyerApi
        .orders(token)
        .then(setOrders)
        .catch(() => setOrders([]));
  }, [token]);

  if (!ready) return <p>{t('common.loading')}</p>;
  if (!token) return <SignInPrompt title={t('orders.title')} />;
  if (!orders) return <p>{t('common.loading')}</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="h-section">{t('orders.title')}</h1>
      {orders.length === 0 && (
        <div className="rounded-2xl border border-dashed border-line px-6 py-12 text-center">
          <p className="mb-6 text-muted">{t('orders.empty')}</p>
          <Link href="/shop" className="btn">
            {t('common.shopNow')}
          </Link>
        </div>
      )}
      {orders.map((order) => (
        <div key={order.id} className="card space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{t('checkout.orderRef', { ref: order.reference })}</p>
              <p className="text-xs text-muted">
                {order.cooperative.name} ·{' '}
                {t('orders.placedOn', {
                  date: format.dateTime(new Date(order.createdAt), { dateStyle: 'medium' }),
                })}
              </p>
            </div>
            <span className="rounded-full bg-wool-dark px-3 py-1 text-xs font-medium">
              {t(`orderStatus.${order.status}`)}
            </span>
          </div>
          <ul className="text-sm text-ink">
            {order.items.map((i) => (
              <li key={i.productId}>
                {i.quantity} × {localize(i.title, locale)}
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-sm">
            <span>
              {order.trackingNumber ? t('orders.tracking', { number: order.trackingNumber }) : ''}
            </span>
            <span className="font-semibold">
              {t('orders.total')}: {formatMoney(order.totalMad, 'MAD', locale)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
