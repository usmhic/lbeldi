'use client';

import type { Region } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { authApi, coopApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';
import { CooperativeFields } from './cooperative-fields';
import { FormError } from './field';
import { useSession } from './providers';

/** The way in for a seller: a short form for a buyer, and the right page for anyone else. */
export function OpenCooperative() {
  const t = useTranslations();
  const errorText = useErrorText();
  const router = useRouter();
  const { token, user, signIn } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user?.role !== 'BUYER' || !token) {
    return (
      <div className="card h-fit space-y-3 p-5 sm:p-6">
        {user ? (
          <Link href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="btn w-full">
            {t(user.role === 'ADMIN' ? 'nav.admin' : 'nav.dashboard')}
          </Link>
        ) : (
          <>
            <Link href="/register?type=cooperative" className="btn w-full">
              {t('sell.open')}
            </Link>
            <Link href="/login?next=/sell" className="btn-secondary w-full">
              {t('welcome.haveAccount')}
            </Link>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      className="card h-fit space-y-5 p-5 sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setBusy(true);
        setError(null);
        try {
          await coopApi.open(token, {
            name: String(data.get('cooperativeName')),
            region: String(data.get('region')) as Region,
          });
          signIn(token, await authApi.me(token));
          router.push('/dashboard');
        } catch (err) {
          setError(errorText(err));
          setBusy(false);
        }
      }}
    >
      <FormError message={error} />
      <CooperativeFields />
      <button type="submit" className="btn w-full" disabled={busy}>
        {t('sell.open')}
      </button>
      <p className="text-sm text-muted">{t('sell.openHint')}</p>
    </form>
  );
}
