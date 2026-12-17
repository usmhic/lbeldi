'use client';

import { type Locale, REGIONS } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { ApiError, authApi } from '@/lib/api';
import { useSession } from './providers';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const next = useSearchParams().get('next');
  const { signIn } = useSession();
  const [accountType, setAccountType] = useState<'buyer' | 'cooperative'>('buyer');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === 'login'
          ? await authApi.login({ email: data.email, password: data.password })
          : await authApi.register({
              email: data.email,
              password: data.password,
              name: data.name,
              accountType,
              locale,
              ...(accountType === 'cooperative'
                ? {
                    cooperativeName: data.cooperativeName,
                    region: data.region as (typeof REGIONS)[number],
                  }
                : {}),
            });
      signIn(result.token, result.user);
      const home =
        result.user.role === 'COOP_OWNER'
          ? '/dashboard'
          : result.user.role === 'ADMIN'
            ? '/admin'
            : '/';
      router.push(next && next.startsWith('/') && !next.startsWith('//') ? next : home);
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? t('auth.invalid')
          : err instanceof Error
            ? err.message
            : t('common.error'),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 py-6">
      <h1 className="h-section text-center">
        {t(mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle')}
      </h1>
      <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
        {error && (
          <p role="alert" className="notice bg-red-50 text-red-800">
            {error}
          </p>
        )}
        {mode === 'register' && (
          <>
            <fieldset>
              <legend className="label">{t('auth.accountType')}</legend>
              <div className="flex gap-3">
                {(['buyer', 'cooperative'] as const).map((type) => (
                  <label
                    key={type}
                    className={`chip min-h-11 flex-1 cursor-pointer justify-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-majorelle ${accountType === type ? 'chip-active' : ''}`}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      className="sr-only"
                      checked={accountType === type}
                      onChange={() => setAccountType(type)}
                    />
                    {t(`auth.${type}`)}
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="name">
                {t('auth.name')}
              </label>
              <input id="name" name="name" required className="input" />
            </div>
            {accountType === 'cooperative' && (
              <>
                <div>
                  <label className="label" htmlFor="cooperativeName">
                    {t('auth.cooperativeName')}
                  </label>
                  <input
                    id="cooperativeName"
                    name="cooperativeName"
                    required
                    minLength={2}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="region">
                    {t('auth.region')}
                  </label>
                  <select id="region" name="region" required className="input">
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {t(`regions.${r}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
          </>
        )}
        <div>
          <label className="label" htmlFor="email">
            {t('auth.email')}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="input"
            dir="ltr"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            {t('auth.password')}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={mode === 'register' ? 8 : 1}
            className="input"
            dir="ltr"
          />
        </div>
        <button type="submit" className="btn w-full" disabled={busy}>
          {t('auth.submit')}
        </button>
        <Link
          href={mode === 'login' ? '/register' : '/login'}
          className="block text-center text-sm font-medium text-majorelle"
        >
          {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}
        </Link>
      </form>
    </div>
  );
}
