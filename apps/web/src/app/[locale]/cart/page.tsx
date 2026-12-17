'use client';

import { type Locale, formatMoney, localize } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { Cover } from '@/components/art';
import { useShop } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { groupByCooperative, subtotalMad } from '@/lib/cart';

export default function CartPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { cart, price, updateQuantity, currency } = useShop();
  const total = subtotalMad(cart);
  const groups = groupByCooperative(cart);

  if (cart.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="mb-6 text-ink/60">{t('cart.empty')}</p>
        <Link href="/shop" className="btn">{t('common.shopNow')}</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold">{t('cart.title')}</h1>
        {groups.size > 1 && <p className="text-sm text-ink/60">{t('cart.splitNotice')}</p>}
        {[...groups].map(([coopName, lines]) => (
          <section key={coopName} className="card divide-y divide-ink/5">
            <h2 className="px-5 py-3 font-semibold">{coopName}</h2>
            {lines.map((line) => (
              <div key={line.productId} className="flex items-center gap-4 px-5 py-4">
                <Cover src={line.image} seed={line.productId} className="h-16 w-16 shrink-0 rounded-lg" />
                <div className="flex-1">
                  <Link href={`/products/${line.productId}`} className="font-medium hover:text-clay">
                    {localize(line.title, locale)}
                  </Link>
                  <p className="text-sm text-ink/60">{price(line.priceMad)}</p>
                </div>
                <input
                  aria-label={t('cart.quantity')}
                  type="number"
                  min={0}
                  max={line.stock}
                  value={line.quantity}
                  onChange={(e) => updateQuantity(line.productId, Number(e.target.value) || 0)}
                  className="input w-20"
                />
                <button type="button" className="text-sm text-ink/50 hover:text-clay" onClick={() => updateQuantity(line.productId, 0)}>
                  {t('cart.remove')}
                </button>
              </div>
            ))}
          </section>
        ))}
      </div>
      <aside className="card h-fit space-y-4 p-6">
        <div className="flex justify-between font-semibold">
          <span>{t('cart.subtotal')}</span>
          <span>{price(total)}</span>
        </div>
        {currency !== 'MAD' && (
          <p className="text-xs text-ink/60">{t('cart.chargedInMad', { amount: formatMoney(total, 'MAD', locale) })}</p>
        )}
        <Link href="/checkout" className="btn w-full">{t('cart.checkout')}</Link>
      </aside>
    </div>
  );
}
