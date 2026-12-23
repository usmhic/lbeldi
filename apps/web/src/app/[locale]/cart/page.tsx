'use client';

import { type Locale, localize } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { QuantityStepper } from '@/components/add-to-cart';
import { Cover } from '@/components/art';
import { Icon } from '@/components/icons';
import { OrderSummary } from '@/components/order-summary';
import { useShop } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { groupByCooperative } from '@/lib/cart';

export default function CartPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { cart, price, updateQuantity } = useShop();
  const groups = groupByCooperative(cart);

  if (cart.length === 0) {
    return (
      <div className="container-page py-24 text-center">
        <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-madder-soft text-madder">
          <Icon name="cart" className="h-7 w-7" />
        </span>
        <h1 className="mb-2 text-2xl font-semibold">{t('cart.title')}</h1>
        <p className="mb-8 text-muted">{t('cart.empty')}</p>
        <Link href="/shop" className="btn">
          {t('common.shopNow')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="h-section mb-8">{t('cart.title')}</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {groups.size > 1 && (
            <p className="notice bg-majorelle-soft text-majorelle">{t('cart.splitNotice')}</p>
          )}
          {[...groups].map(([coopName, lines]) => (
            <section key={coopName} className="card">
              <h2 className="flex items-center gap-2 border-b border-line px-5 py-4 text-sm font-semibold">
                <Icon name="shield" className="h-4 w-4 text-majorelle" />
                {coopName}
              </h2>
              <ul className="divide-y divide-line">
                {lines.map((line) => (
                  <li
                    key={line.productId}
                    className="flex flex-wrap items-center gap-4 px-5 py-5 sm:flex-nowrap"
                  >
                    <Cover
                      src={line.image}
                      seed={line.productId}
                      className="h-20 w-20 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        href={`/products/${line.productId}`}
                        className="font-medium hover:text-madder"
                      >
                        {localize(line.title, locale)}
                      </Link>
                      <p className="text-sm text-muted tabular-nums">{price(line.priceMad)}</p>
                    </div>
                    {/* On phones the controls take their own row under the photo and title. */}
                    <div className="flex w-full items-center gap-3 sm:w-auto">
                      <QuantityStepper
                        value={line.quantity}
                        max={line.stock}
                        onChange={(q) => updateQuantity(line.productId, q)}
                        label={`${t('cart.quantity')}: ${localize(line.title, locale)}`}
                      />
                      <p className="ms-auto w-24 text-end font-semibold tabular-nums sm:ms-0">
                        {price(line.priceMad * line.quantity)}
                      </p>
                      <button
                        type="button"
                        className="btn-ghost text-muted"
                        aria-label={`${t('cart.remove')}: ${localize(line.title, locale)}`}
                        onClick={() => updateQuantity(line.productId, 0)}
                      >
                        <Icon name="trash" className="h-5 w-5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-madder"
          >
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            {t('cart.continueShopping')}
          </Link>
        </div>
        <OrderSummary>
          <Link href="/checkout" className="btn w-full">
            <Icon name="lock" className="h-4 w-4" />
            {t('cart.checkout')}
          </Link>
        </OrderSummary>
      </div>
    </div>
  );
}
