'use client';

import { type Address, type CheckoutResponse, type Locale, formatMoney } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { Icon } from '@/components/icons';
import { OrderSummary } from '@/components/order-summary';
import { useSession, useShop } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Link } from '@/i18n/navigation';
import { buyerApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';

const FIELDS: {
  name: keyof Address;
  required?: boolean;
  autoComplete: string;
  ltr?: boolean;
  wide?: boolean;
}[] = [
  { name: 'fullName', required: true, autoComplete: 'name', wide: true },
  { name: 'line1', required: true, autoComplete: 'address-line1', wide: true },
  { name: 'line2', autoComplete: 'address-line2', wide: true },
  { name: 'city', required: true, autoComplete: 'address-level2' },
  { name: 'postalCode', autoComplete: 'postal-code', ltr: true },
  { name: 'country', required: true, autoComplete: 'country', ltr: true },
  { name: 'phone', autoComplete: 'tel', ltr: true },
];

export default function CheckoutPage() {
  const t = useTranslations();
  const errorText = useErrorText();
  const locale = useLocale() as Locale;
  const { token, ready } = useSession();
  const { cart, currency, clearCart, paymentProvider } = useShop();
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const testMode = paymentProvider === 'mock';

  if (!ready) return <p className="container-page py-16 text-muted">{t('common.loading')}</p>;
  if (done) {
    return (
      <div className="container-page py-20">
        <div className="card mx-auto max-w-lg space-y-4 p-10 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-olive-soft text-olive">
            <Icon name="check" className="h-7 w-7" />
          </span>
          <h1 className="text-2xl font-semibold">{t('checkout.success')}</h1>
          {done.map((ref) => (
            <p key={ref} className="text-sm text-muted">
              {t('checkout.orderRef', { ref })}
            </p>
          ))}
          <Link href="/orders" className="btn">
            {t('nav.orders')}
          </Link>
        </div>
      </div>
    );
  }
  if (!token) {
    return <SignInPrompt title={t('checkout.title')} message={t('checkout.signInFirst')} />;
  }
  if (cart.length === 0 && !pending) {
    return (
      <div className="container-page py-16 text-center md:py-24">
        <h1 className="mb-2 font-display text-2xl font-semibold">{t('checkout.title')}</h1>
        <p className="mb-8 text-muted">{t('cart.empty')}</p>
        <Link href="/shop" className="btn">
          {t('common.shopNow')}
        </Link>
      </div>
    );
  }

  async function placeOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const shippingAddress = Object.fromEntries(
      FIELDS.map((f) => [f.name, String(data.get(f.name) ?? '').trim()]).filter(([, v]) => v),
    ) as Address;
    shippingAddress.country = shippingAddress.country?.toUpperCase();
    setBusy(true);
    setError(null);
    try {
      const result = await buyerApi.checkout(token!, {
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        shippingAddress,
        displayCurrency: currency,
        locale,
      });
      if (result.payment.type === 'redirect' && result.payment.url) {
        window.location.href = result.payment.url;
        return;
      }
      setPending(result);
    } catch (err) {
      setError(errorText(err, { 409: 'errors.cartChanged' }));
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
        setError(t('checkout.failed'));
        setPending(null);
      }
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  const steps = [t('checkout.shipping'), t('checkout.payment')];
  const current = pending ? 1 : 0;

  return (
    <div className="container-page py-8 md:py-10">
      <h1 className="h-section mb-6">{t('checkout.title')}</h1>
      <ol className="mb-8 flex items-center gap-3 text-sm" aria-label={t('checkout.title')}>
        {steps.map((label, i) => (
          <li
            key={label}
            className="flex items-center gap-3"
            aria-current={i === current ? 'step' : undefined}
          >
            <span
              className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${i <= current ? 'bg-ink text-white' : 'border border-line bg-white text-muted'}`}
            >
              {i < current ? <Icon name="check" className="h-4 w-4" /> : i + 1}
            </span>
            <span className={i === current ? 'font-semibold' : 'text-muted'}>{label}</span>
            {i < steps.length - 1 && <span className="h-px w-10 bg-line" aria-hidden />}
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="notice mb-6 bg-red-50 text-red-800">
          {error}
        </p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        {pending ? (
          <section className="card h-fit space-y-5 p-6">
            <h2 className="text-lg font-semibold">{t('checkout.payment')}</h2>
            <p className="text-2xl font-semibold tabular-nums">
              {formatMoney(pending.totalMad, 'MAD', locale)}
            </p>
            <p className="notice bg-amber-50 text-amber-900">{t('checkout.testNotice')}</p>
            <button type="button" className="btn w-full" disabled={busy} onClick={pay}>
              <Icon name="lock" className="h-4 w-4" />
              {t('checkout.payNow')}
            </button>
          </section>
        ) : (
          <form onSubmit={placeOrder} className="card h-fit space-y-6 p-6" noValidate={false}>
            <h2 className="text-lg font-semibold">{t('checkout.shipping')}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <div key={f.name} className={f.wide ? 'sm:col-span-2' : ''}>
                  <label className="label" htmlFor={f.name}>
                    {t(`checkout.${f.name}`)}
                    {f.required && (
                      <span className="text-madder" aria-hidden>
                        {' '}
                        *
                      </span>
                    )}
                  </label>
                  <input
                    id={f.name}
                    name={f.name}
                    className="input"
                    required={f.required}
                    autoComplete={f.autoComplete}
                    maxLength={f.name === 'country' ? 2 : 200}
                    minLength={f.name === 'country' ? 2 : undefined}
                    dir={f.ltr ? 'ltr' : undefined}
                    type={f.name === 'phone' ? 'tel' : 'text'}
                  />
                </div>
              ))}
            </div>
            <p
              className={`notice flex gap-3 ${testMode ? 'bg-amber-50 text-amber-900' : 'bg-majorelle-soft text-majorelle'}`}
            >
              <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0" />
              {testMode ? t('checkout.testNotice') : t('checkout.securePayment')}
            </p>
            <button type="submit" className="btn w-full" disabled={busy}>
              {t('checkout.continueToPayment')}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </form>
        )}
        <OrderSummary showLines />
      </div>
    </div>
  );
}
