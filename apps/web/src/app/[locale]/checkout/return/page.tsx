'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useSession, useShop } from '@/components/providers';
import { Link } from '@/i18n/navigation';
import { buyerApi } from '@/lib/api';

/** Where hosted-payment providers send the buyer back. */
function Return() {
  const t = useTranslations();
  const checkoutId = useSearchParams().get('checkout');
  const { token, ready } = useSession();
  const { clearCart } = useShop();
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !token || !checkoutId) return;
    buyerApi
      .confirm(token, checkoutId)
      .then((r) => {
        setStatus(r.status);
        if (r.status === 'SUCCEEDED') clearCart();
      })
      .catch(() => setStatus('FAILED'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, token, checkoutId]);

  if (!status) return <p>{t('common.loading')}</p>;
  return (
    <div className="py-16 text-center">
      <p className="mb-6 text-xl">{status === 'SUCCEEDED' ? t('checkout.success') : t('common.error')}</p>
      <Link href="/orders" className="btn">{t('nav.orders')}</Link>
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
