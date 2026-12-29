'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LogoMark } from './art';
import { Icon } from './icons';
import { Preferences } from './preferences';
import { useSession, useShop } from './providers';

/** Where each kind of account does its work. A buyer has none yet, and can open one. */
const WORKSPACES = {
  BUYER: { href: '/sell', label: 'nav.sell' },
  COOP_OWNER: { href: '/dashboard', label: 'nav.dashboard' },
  ADMIN: { href: '/admin', label: 'nav.admin' },
} as const;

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
    ...(user ? [WORKSPACES[user.role]].map(({ href, label }) => ({ href, label: t(label) })) : []),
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
