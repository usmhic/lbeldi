'use client';

import { type Locale, formatMoney, localize } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { subtotalMad } from '@/lib/cart';
import { Cover } from './art';
import { useShop } from './providers';

/** Cart totals shown beside the cart and the checkout form. */
export function OrderSummary({
  children,
  showLines = false,
}: {
  children?: ReactNode;
  showLines?: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { cart, price, currency } = useShop();
  const total = subtotalMad(cart);
  return (
    <aside className="card h-fit space-y-5 p-6 lg:sticky lg:top-24" aria-label={t('cart.summary')}>
      <h2 className="text-lg font-semibold">{t('cart.summary')}</h2>
      {showLines && (
        <ul className="space-y-3">
          {cart.map((line) => (
            <li key={line.productId} className="flex items-center gap-3 text-sm">
              <span className="relative">
                <Cover src={line.image} seed={line.productId} className="h-12 w-12 rounded-lg" />
                <span className="absolute -end-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white">
                  {line.quantity}
                </span>
              </span>
              <span className="min-w-0 flex-1 truncate">{localize(line.title, locale)}</span>
              <span className="font-medium tabular-nums">
                {price(line.priceMad * line.quantity)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <dl className="space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">{t('cart.subtotal')}</dt>
          <dd className="tabular-nums">{price(total)}</dd>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <dt>{t('cart.total')}</dt>
          <dd className="tabular-nums">{price(total)}</dd>
        </div>
      </dl>
      {currency !== 'MAD' && (
        <p className="text-xs leading-relaxed text-muted">
          {t('cart.chargedInMad', { amount: formatMoney(total, 'MAD', locale) })}
        </p>
      )}
      <p className="text-xs leading-relaxed text-muted">{t('cart.shippingNote')}</p>
      {children}
    </aside>
  );
}
