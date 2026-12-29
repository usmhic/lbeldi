'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useSession, useShop } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { buyerApi } from '@/lib/api';

const MAX_CHECKS = 10;

/**
 * Where hosted-payment providers send the buyer back. Some providers (CMI) report
 * the result to our server separately, so we check a few times while it arrives.
 */
function Return() {
  const t = useTranslations();
  const checkoutId = useSearchParams().get('checkout');
  const { token, ready } = useSession();
  const { clearCart } = useShop();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !token || !checkoutId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = (attempt: number) => {
      buyerApi
        .confirm(token, checkoutId)
        .then((r) => {
          if (cancelled) return;
          if (r.status === 'PENDING' && attempt < MAX_CHECKS) {
            timer = setTimeout(() => check(attempt + 1), 2000);
            return;
          }
          setStatus(r.status);
          if (r.status === 'SUCCEEDED') clearCart();
        })
        .catch(() => !cancelled && setStatus('FAILED'));
    };
    check(1);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, token, checkoutId]);

  const message =
    status === null
      ? t('checkout.checking')
      : status === 'SUCCEEDED'
        ? t('checkout.success')
        : status === 'PENDING'
          ? t('checkout.stillPending')
          : t('checkout.failed');

  return (
    <div className="container-page max-w-md py-20 text-center" role="status" aria-live="polite">
      <h1 className="mb-8 text-xl font-medium">{message}</h1>
      {status !== null && (
        <Link href={status === 'FAILED' ? '/cart' : '/orders'} className="btn">
          {status === 'FAILED' ? t('nav.cart') : t('nav.orders')}
        </Link>
      )}
    </div>
  );
}

export default function ReturnPage() {
  return (
    <Suspense>
      <Return />
    </Suspense>
  );
}
