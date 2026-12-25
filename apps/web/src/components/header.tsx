'use client';

import { CURRENCIES, type Currency, LOCALES, LOCALE_LABELS, type Locale } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter as useNextRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LogoMark } from './art';
import { Icon } from './icons';
import { useSession, useShop } from './providers';

function Preferences({ className = '' }: { className?: string }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const nextRouter = useNextRouter();
  const { currency, setCurrency } = useShop();
  // The header renders this in up to three places (wide screens, tablets, the phone menu), so
  // each copy needs its own ids for its labels to work.
  const id = useId();
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className="sr-only" htmlFor={`${id}-locale`}>
        {t('common.language')}
      </label>
      <select
        id={`${id}-locale`}
        className="select"
        value={locale}
        onChange={(e) => router.replace(pathname, { locale: e.target.value as Locale })}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l} lang={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
      <label className="sr-only" htmlFor={`${id}-currency`}>
        {t('common.currency')}
      </label>
      <select
        id={`${id}-currency`}
        className="select"
        value={currency}
        onChange={(e) => {
          setCurrency(e.target.value as Currency);
          nextRouter.refresh();
        }}
      >
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Header() {
  const t = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const leave = () => {
    signOut();
    router.push('/');
  };
  const { cart } = useShop();
  const [open, setOpen] = useState(false);
  const count = cart.reduce((n, l) => n + l.quantity, 0);

  useEffect(() => setOpen(false), [pathname]);

  const links = [
    { href: '/cooperatives', label: t('nav.cooperatives') },
    { href: '/shop', label: t('nav.shop') },
    ...(user ? [{ href: '/orders', label: t('nav.orders') }] : []),
    ...(user?.role === 'COOP_OWNER' ? [{ href: '/dashboard', label: t('nav.dashboard') }] : []),
    ...(user?.role === 'ADMIN' ? [{ href: '/admin', label: t('nav.admin') }] : []),
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-wool/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>
      <div className="container-page flex h-16 items-center gap-3 lg:gap-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-ink"
          aria-label={t('common.appName')}
        >
          <LogoMark className="h-9 w-9" />
          <span className="font-display text-2xl font-bold tracking-tight rtl:tracking-normal">
            {t('common.appName')}
          </span>
        </Link>

        <nav aria-label={t('common.menu')} className="hidden items-center md:flex lg:gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap transition lg:px-3 hover:bg-wool-dark ${isActive(l.href) ? 'text-madder' : 'text-ink'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <Preferences className="hidden lg:flex" />
          <Link
            href="/cart"
            className="btn-ghost relative"
            aria-label={`${t('nav.cart')} (${count})`}
          >
            <Icon name="cart" className="h-6 w-6" />
            {count > 0 && (
              <span className="absolute -top-0.5 end-0 grid h-5 min-w-5 place-items-center rounded-full bg-madder px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <button
              type="button"
              className="btn-ghost hidden whitespace-nowrap lg:inline-flex"
              onClick={leave}
            >
              {t('nav.logout')}
            </button>
          ) : (
            <Link href="/login" className="btn-secondary hidden md:inline-flex">
              <Icon name="user" className="h-4 w-4" />
              {t('nav.login')}
            </Link>
          )}
          <button
            type="button"
            className="btn-ghost md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={t('common.menu')}
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'close' : 'menu'} className="h-6 w-6" />
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-wool md:hidden">
          <nav aria-label={t('common.menu')} className="container-page flex flex-col py-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? 'page' : undefined}
                className={`rounded-xl px-3 py-3 text-base font-medium hover:bg-wool-dark ${isActive(l.href) ? 'text-madder' : ''}`}
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <button
                type="button"
                className="rounded-xl px-3 py-3 text-start text-base font-medium hover:bg-wool-dark"
                onClick={leave}
              >
                {t('nav.logout')}
              </button>
            ) : (
              <Link
                href="/login"
                className="rounded-xl px-3 py-3 text-base font-medium hover:bg-wool-dark"
              >
                {t('nav.login')}
              </Link>
            )}
            <Preferences className="px-3 pt-3 pb-2" />
          </nav>
        </div>
      )}
      <div className="hidden border-t border-line md:block lg:hidden">
        <div className="container-page flex items-center justify-end gap-3 py-2">
          <Preferences />
          {user && (
            <button type="button" className="btn-ghost" onClick={leave}>
              {t('nav.logout')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
