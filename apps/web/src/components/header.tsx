'use client';

import { CURRENCIES, type Currency, LOCALES, LOCALE_LABELS, type Locale } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter as useNextRouter } from 'next/navigation';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useSession, useShop } from './providers';

export function Header() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const nextRouter = useNextRouter();
  const { user, signOut } = useSession();
  const { cart, currency, setCurrency } = useShop();
  const count = cart.reduce((n, l) => n + l.quantity, 0);

  return (
    <header className="border-b border-ink/10 bg-sand/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
        <Link href="/" className="font-serif text-2xl font-bold text-clay">
          {t('common.appName')}
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link href="/cooperatives" className="hover:text-clay">{t('nav.cooperatives')}</Link>
          <Link href="/shop" className="hover:text-clay">{t('nav.shop')}</Link>
          {user?.role === 'COOP_OWNER' && <Link href="/dashboard" className="hover:text-clay">{t('nav.dashboard')}</Link>}
          {user?.role === 'ADMIN' && <Link href="/admin" className="hover:text-clay">{t('nav.admin')}</Link>}
          {user && <Link href="/orders" className="hover:text-clay">{t('nav.orders')}</Link>}
        </nav>
        <div className="ms-auto flex flex-wrap items-center gap-3 text-sm">
          <select
            aria-label={t('common.language')}
            className="rounded-md border border-ink/20 bg-white px-2 py-1"
            value={locale}
            onChange={(e) => router.replace(pathname, { locale: e.target.value as Locale })}
          >
            {LOCALES.map((l) => (
              <option key={l} value={l}>{LOCALE_LABELS[l]}</option>
            ))}
          </select>
          <select
            aria-label={t('common.currency')}
            className="rounded-md border border-ink/20 bg-white px-2 py-1"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value as Currency);
              nextRouter.refresh();
            }}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <Link href="/cart" className="btn-ghost">
            {t('nav.cart')}
            {count > 0 && <span className="rounded-full bg-clay px-2 text-xs text-white">{count}</span>}
          </Link>
          {user ? (
            <button type="button" className="btn-ghost" onClick={() => { signOut(); router.push('/'); }}>
              {t('nav.logout')}
            </button>
          ) : (
            <Link href="/login" className="btn">{t('nav.login')}</Link>
          )}
        </div>
      </div>
    </header>
  );
}
