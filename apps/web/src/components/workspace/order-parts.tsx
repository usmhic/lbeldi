'use client';

import {
  type Locale,
  ORDER_TRANSITIONS,
  type OrderDto,
  type OrderStatus,
  type UpdateOrderStatusInput,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useId, useState } from 'react';
import { ConfirmDialog } from './confirm-dialog';

/** What was bought, by whom, and where it goes. */
export function OrderDetails({
  order,
  open,
  children,
}: {
  order: OrderDto;
  open?: boolean;
  children?: ReactNode;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { fullName, line1, line2, postalCode, city, country, phone } = order.shippingAddress;
  return (
    <details open={open} className="min-w-0 text-sm">
      <summary className="cursor-pointer font-medium">
        {order.reference}
        {order.buyer && (
          <span className="block text-xs font-normal break-all text-muted">
            {order.buyer.name} · <bdi>{order.buyer.email}</bdi>
          </span>
        )}
      </summary>
      <ul className="mt-2">
        {order.items.map((item) => (
          <li key={item.productId}>
            {item.quantity} × {localize(item.title, locale)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-muted">
        <bdi>
          {[fullName, line1, line2, [postalCode, city].filter(Boolean).join(' '), country, phone]
            .filter(Boolean)
            .join(', ')}
        </bdi>
      </p>
      {order.trackingNumber && (
        <p className="mt-1 text-muted">
          {t('dashboard.trackingNumber')}: <bdi>{order.trackingNumber}</bdi>
        </p>
      )}
      {children && <div className="mt-3">{children}</div>}
    </details>
  );
}

/** The next steps an order can take. Sending it asks for the tracking number; cancelling, whether it is meant. */
export function OrderActions({
  order,
  onMove,
}: {
  order: OrderDto;
  onMove: (input: UpdateOrderStatusInput) => Promise<unknown>;
}) {
  const t = useTranslations();
  const id = useId();
  const [tracking, setTracking] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const next = ORDER_TRANSITIONS[order.status].filter((status) => status !== 'CANCELLED');
  const canCancel = ORDER_TRANSITIONS[order.status].includes('CANCELLED');
  if (next.length === 0 && !canCancel) return null;

  const move = async (status: OrderStatus) => {
    setBusy(true);
    setFailed(false);
    try {
      await onMove({ status, trackingNumber: tracking.trim() || undefined });
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {next.includes('SHIPPED') && (
        <>
          <label className="sr-only" htmlFor={id}>
            {t('dashboard.trackingNumber')}
          </label>
          <input
            id={id}
            className="input max-w-56"
            dir="ltr"
            placeholder={t('dashboard.trackingNumber')}
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
          />
        </>
      )}
      {next.map((status) => (
        <button
          key={status}
          type="button"
          disabled={busy}
          className="btn"
          onClick={() => void move(status)}
        >
          {t('dashboard.advanceTo', { status: t(`orderStatus.${status}`) })}
        </button>
      ))}
      {canCancel && (
        <button
          type="button"
          disabled={busy}
          className="btn-ghost text-red-700"
          onClick={() => setCancelling(true)}
        >
          {t('dashboard.cancelOrder')}
        </button>
      )}
      {failed && (
        <p role="alert" className="w-full text-sm text-red-800">
          {t('dashboard.updateFailed')}
        </p>
      )}
      {cancelling && (
        <ConfirmDialog
          question={{
            title: `${t('dashboard.cancelOrder')}: ${order.reference}`,
            body: t('dashboard.cancelOrderHint'),
            action: t('dashboard.cancelOrder'),
            danger: true,
            run: () => onMove({ status: 'CANCELLED' }),
          }}
          onClose={() => setCancelling(false)}
        />
      )}
    </div>
  );
}
