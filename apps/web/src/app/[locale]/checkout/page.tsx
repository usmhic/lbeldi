'use client';

import { type Address, type CheckoutResponse, type Locale, formatMoney } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { useSession, useShop } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { buyerApi } from '@/lib/api';
import { subtotalMad } from '@/lib/cart';

const FIELDS: (keyof Address)[] = ['fullName', 'line1', 'line2', 'city', 'postalCode', 'country', 'phone'];

export default function CheckoutPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { token, ready } = useSession();
  const { cart, price, currency, clearCart } = useShop();
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!ready) return <p>{t('common.loading')}</p>;
  if (done) {
    return (
      <div className="card mx-auto max-w-lg space-y-3 p-8 text-center">
        <p className="font-serif text-2xl font-bold text-olive">{t('checkout.success')}</p>
        {done.map((ref) => <p key={ref} className="text-sm">{t('checkout.orderRef', { ref })}</p>)}
        <Link href="/orders" className="btn">{t('nav.orders')}</Link>
      </div>
    );
  }
  if (!token) {
    return (
      <div className="py-16 text-center">
        <p className="mb-6">{t('checkout.signInFirst')}</p>
        <Link href={{ pathname: '/login', query: { next: '/checkout' } }} className="btn">{t('nav.login')}</Link>
      </div>
    );
  }
  if (cart.length === 0 && !pending) {
    return <p className="py-16 text-center text-ink/60">{t('cart.empty')}</p>;
  }

  async function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const shippingAddress = Object.fromEntries(
      FIELDS.map((f) => [f, String(data.get(f) ?? '').trim()]).filter(([, v]) => v),
    ) as Address;
    shippingAddress.country = shippingAddress.country?.toUpperCase();
    setBusy(true);
    setError(null);
    try {
      const result = await buyerApi.checkout(token!, {
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        shippingAddress,
        displayCurrency: currency,
      });
      if (result.payment.type === 'redirect' && result.payment.url) {
        window.location.href = result.payment.url;
        return;
      }
      setPending(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    if (!pending) return;
    setBusy(true);
    try {
      const result = await buyerApi.confirm(token!, pending.checkoutId);
      if (result.status === 'SUCCEEDED') {
        clearCart();
        setDone(result.orders.map((o) => o.reference));
      } else {
        setError(t('common.error'));
        setPending(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="font-serif text-3xl font-bold">{t('checkout.title')}</h1>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {pending ? (
        <div className="card space-y-4 p-6">
          <p className="text-lg font-semibold">{formatMoney(pending.totalMad, 'MAD', locale)}</p>
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{t('checkout.testNotice')}</p>
          <button type="button" className="btn w-full" disabled={busy} onClick={pay}>{t('checkout.payNow')}</button>
        </div>
      ) : (
        <form onSubmit={placeOrder} className="card space-y-4 p-6">
          <h2 className="font-semibold">{t('checkout.shipping')}</h2>
          {FIELDS.map((f) => (
            <div key={f}>
              <label className="label" htmlFor={f}>{t(`checkout.${f}`)}</label>
              <input
                id={f}
                name={f}
                className="input"
                required={['fullName', 'line1', 'city', 'country'].includes(f)}
                maxLength={f === 'country' ? 2 : 200}
                dir={f === 'phone' || f === 'country' || f === 'postalCode' ? 'ltr' : undefined}
              />
            </div>
          ))}
          <div className="flex justify-between border-t border-ink/10 pt-4 font-semibold">
            <span>{t('cart.subtotal')}</span>
            <span>{price(subtotalMad(cart))}</span>
          </div>
          <button type="submit" className="btn w-full" disabled={busy}>{t('checkout.placeOrder')}</button>
        </form>
      )}
    </div>
  );
}
