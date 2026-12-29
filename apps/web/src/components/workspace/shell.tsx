'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef } from 'react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { LogoMark } from '../art';
import { Icon, type IconName } from '../icons';
import { LanguageSelect } from '../preferences';
import { useSession } from '../providers';

export interface WorkspaceLink {
  href: string;
  label: string;
  icon: IconName;
  /** Things that wait on that page. */
  count?: number;
}

/**
 * The frame of the pages where people work: the cooperative's dashboard and the admin panel.
 * The sections are a sidebar on wide screens and a row that scrolls sideways on phones.
 */
export function WorkspaceShell({
  title,
  links,
  children,
}: {
  title: string;
  /** The first one is the overview, and only active on its own page. */
  links: WorkspaceLink[];
  children: ReactNode;
}) {
  const t = useTranslations();
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useSession();
  const current = useRef<HTMLAnchorElement>(null);
  const isActive = (href: string) =>
    pathname === href || (href !== links[0].href && pathname.startsWith(`${href}/`));

  // On a phone, keep the section one is in within sight.
  useEffect(() => {
    // `void`: new browsers answer with a promise, which React would take for a clean-up function.
    void current.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-40 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        {t('common.skipToContent')}
      </a>
      <header className="sticky top-0 z-30 border-line bg-white max-lg:border-b lg:flex lg:h-screen lg:flex-col lg:border-e">
        <div className="flex h-16 items-center gap-3 px-4 lg:h-auto lg:px-5 lg:pt-6 lg:pb-5">
          <Link href={links[0].href} className="flex min-w-0 items-center gap-3 text-ink">
            <LogoMark className="h-9 w-9 shrink-0" />
            <bdi className="line-clamp-2 font-display text-base leading-tight font-bold lg:text-lg">
              {title}
            </bdi>
          </Link>
          <div className="ms-auto flex items-center gap-1 lg:hidden">
            <LanguageSelect />
            <button
              type="button"
              className="btn-ghost"
              aria-label={t('nav.logout')}
              onClick={() => {
                signOut();
                router.push('/');
              }}
            >
              <Icon name="leave" />
            </button>
          </div>
        </div>
        <nav
          aria-label={t('workspace.sections')}
          className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none] lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {links.map(({ href, label, icon, count }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                ref={active ? current : undefined}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition ${active ? 'bg-madder-soft text-madder' : 'text-ink hover:bg-wool-dark'}`}
              >
                <Icon name={icon} className="h-5 w-5 shrink-0" />
                {label}
                {count ? (
                  <span className="ms-auto grid h-5 min-w-5 place-items-center rounded-full bg-madder px-1.5 text-[11px] font-bold text-white">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden space-y-1 border-t border-line p-3 lg:block">
          <Link href="/" className="btn-ghost w-full justify-start">
            <Icon name="globe" className="h-5 w-5" />
            {t('workspace.viewShop')}
          </Link>
          <button
            type="button"
            className="btn-ghost w-full justify-start"
            onClick={() => {
              signOut();
              router.push('/');
            }}
          >
            <Icon name="leave" className="h-5 w-5" />
            {t('nav.logout')}
          </button>
          <div className="px-1 pt-2">
            <LanguageSelect />
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
        {children}
      </main>
    </div>
  );
}
