import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations();
  return (
    <div className="container-page py-16 text-center md:py-24">
      <p className="mb-4 font-display text-6xl font-bold text-madder" aria-hidden>
        404
      </p>
      <h1 className="mb-2 font-display text-2xl font-semibold">{t('errors.notFoundTitle')}</h1>
      <p className="mx-auto mb-8 max-w-md text-muted">{t('errors.notFoundBody')}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn">
          {t('nav.home')}
        </Link>
        <Link href="/shop" className="btn-secondary">
          {t('nav.shop')}
        </Link>
      </div>
    </div>
  );
}
