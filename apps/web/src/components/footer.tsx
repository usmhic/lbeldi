import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { LogoMark } from './art';

export function Footer() {
  const t = useTranslations();
  return (
    <footer className="mt-16 md:mt-24 border-t border-line bg-white">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-8 py-10 md:grid-cols-[2fr_1fr_1fr] md:gap-10 md:py-12">
        <div className="col-span-2 max-w-sm space-y-3 md:col-span-1">
          <p className="flex items-center gap-2.5 text-ink">
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-xl font-bold">{t('common.appName')}</span>
          </p>
          <p className="text-sm leading-relaxed text-muted">{t('footer.about')}</p>
        </div>
        <nav aria-label={t('footer.shop')} className="space-y-1.5 text-sm">
          <p className="font-semibold">{t('footer.shop')}</p>
          <ul className="text-muted">
            <li>
              <Link href="/cooperatives" className="inline-block py-1.5 hover:text-ink">
                {t('nav.cooperatives')}
              </Link>
            </li>
            <li>
              <Link href="/shop" className="inline-block py-1.5 hover:text-ink">
                {t('nav.shop')}
              </Link>
            </li>
            <li>
              <Link href="/orders" className="inline-block py-1.5 hover:text-ink">
                {t('nav.orders')}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t('footer.forCoops')} className="space-y-1.5 text-sm">
          <p className="font-semibold">{t('footer.forCoops')}</p>
          <ul className="text-muted">
            <li>
              <Link
                href="/register?type=cooperative"
                className="inline-block py-1.5 hover:text-ink"
              >
                {t('footer.join')}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="inline-block py-1.5 hover:text-ink">
                {t('footer.dashboard')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-5 text-xs text-muted">
          {t('footer.rights', { year: new Date().getFullYear() })}
          {' · '}
          <a href="https://github.com/usmhic/lbeldi" className="underline hover:text-ink">
            {t('footer.source')}
          </a>
        </p>
      </div>
    </footer>
  );
}
