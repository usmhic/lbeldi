'use client';

import { type Locale, type REGIONS } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { Link, useRouter } from '@/i18n/navigation';
import { authApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';
import { CooperativeFields } from './cooperative-fields';
import { Icon } from './icons';
import { useSession } from './providers';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const t = useTranslations();
  const errorText = useErrorText();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next');
  const { signIn } = useSession();
  const [accountType, setAccountType] = useState<'buyer' | 'cooperative'>(
    params.get('type') === 'cooperative' ? 'cooperative' : 'buyer',
  );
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
        errorText(
          err,
          mode === 'login'
            ? { 401: 'auth.invalid', 403: 'auth.suspended' }
            : { 409: 'errors.emailTaken' },
        ),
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
      <form onSubmit={submit} className="card space-y-5 p-5 sm:p-8">
        {error && (
          <p role="alert" className="notice bg-red-50 text-red-800">
            {error}
          </p>
        )}
        {mode === 'register' && (
          <>
            <fieldset>
              <legend className="label">{t('auth.accountType')}</legend>
              <div className="space-y-2">
                {(['buyer', 'cooperative'] as const).map((type) => (
                  <label
                    key={type}
                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-majorelle ${accountType === type ? 'border-madder bg-madder-soft' : 'border-line hover:border-ink/30'}`}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      className="sr-only"
                      checked={accountType === type}
                      onChange={() => setAccountType(type)}
                    />
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${accountType === type ? 'bg-madder text-white' : 'bg-wool-dark'}`}
                    >
                      <Icon name={type === 'buyer' ? 'cart' : 'store'} />
                    </span>
                    <span>
                      <span className="block font-semibold">{t(`auth.${type}`)}</span>
                      <span className="block text-sm text-muted">{t(`auth.${type}Hint`)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div>
              <label className="label" htmlFor="name">
                {t('auth.name')}
              </label>
              <input
                id="name"
                name="name"
                required
                maxLength={120}
                autoComplete="name"
                className="input"
              />
            </div>
            {accountType === 'cooperative' && <CooperativeFields />}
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
            aria-describedby={mode === 'register' ? 'password-hint' : undefined}
          />
          {mode === 'register' && (
            <p id="password-hint" className="mt-1.5 text-xs text-muted">
              {t('auth.passwordHint')}
            </p>
          )}
        </div>
        <button type="submit" className="btn w-full" disabled={busy}>
          {t('auth.submit')}
        </button>
        <Link
          href={{
            pathname: mode === 'login' ? '/register' : '/login',
            // Whoever changes their mind still lands on the page they came for.
            query: next ? { next } : {},
          }}
          className="flex min-h-11 items-center justify-center text-center text-sm font-medium text-majorelle hover:underline"
        >
          {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}
        </Link>
      </form>
    </div>
  );
}
