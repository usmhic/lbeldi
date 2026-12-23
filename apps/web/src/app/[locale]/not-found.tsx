import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('nav');
  return (
    <div className="container-page py-24 text-center">
      <p className="text-5xl font-display">404</p>
      <Link href="/" className="btn mt-6">
        {t('home')}
      </Link>
    </div>
  );
}
