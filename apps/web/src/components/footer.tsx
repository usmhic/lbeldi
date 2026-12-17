import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { StarMark } from './art';

export function Footer() {
  const t = useTranslations();
  return (
    <footer className="mt-24 border-t border-line bg-white">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm space-y-3">
          <p className="flex items-center gap-2 text-clay">
            <StarMark className="h-6 w-6" />
            <span className="font-serif text-xl font-semibold">{t('common.appName')}</span>
          </p>
          <p className="text-sm leading-relaxed text-muted">{t('footer.about')}</p>
        </div>
        <nav aria-label={t('footer.shop')} className="space-y-3 text-sm">
          <p className="font-semibold">{t('footer.shop')}</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/cooperatives" className="hover:text-ink">
                {t('nav.cooperatives')}
              </Link>
            </li>
            <li>
              <Link href="/shop" className="hover:text-ink">
                {t('nav.shop')}
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-ink">
                {t('nav.orders')}
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label={t('footer.forCoops')} className="space-y-3 text-sm">
          <p className="font-semibold">{t('footer.forCoops')}</p>
          <ul className="space-y-2 text-muted">
            <li>
              <Link href="/register" className="hover:text-ink">
                {t('footer.join')}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-ink">
                {t('footer.dashboard')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-5 text-xs text-muted">
          {t('footer.rights', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
