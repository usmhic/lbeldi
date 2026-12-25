'use client';

import { useTranslations } from 'next-intl';

/** Shown when a page cannot be built, most often because the API does not answer. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations();
  return (
    <div className="container-page py-16 text-center md:py-24" role="alert">
      <h1 className="mb-2 font-display text-2xl font-semibold">{t('errors.title')}</h1>
      <p className="mx-auto mb-8 max-w-md text-muted">{t('errors.body')}</p>
      <button type="button" className="btn" onClick={reset}>
        {t('common.retry')}
      </button>
    </div>
  );
}
