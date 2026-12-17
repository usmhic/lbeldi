import { useTranslations } from 'next-intl';

export function Footer() {
  const t = useTranslations('common');
  return (
    <footer className="mt-16 border-t border-ink/10 py-8 text-center text-sm text-ink/60">
      <p className="font-serif text-lg text-clay">{t('appName')}</p>
      <p>{t('tagline')}</p>
    </footer>
  );
}
