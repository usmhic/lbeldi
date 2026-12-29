'use client';

import { CURRENCIES, type Currency, LOCALES, LOCALE_LABELS, type Locale } from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter as useNextRouter } from 'next/navigation';
import { useId } from 'react';
import { usePathname, useRouter } from '@/i18n/navigation';
import { useShop } from './providers';

// A page can show these more than once (wide screens, tablets, the phone menu), so each copy needs
// its own id for its label to work.

export function LanguageSelect() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const id = useId();
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {t('common.language')}
      </label>
      <select
        id={id}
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
    </>
  );
}

function CurrencySelect() {
  const t = useTranslations();
  const router = useNextRouter();
  const { currency, setCurrency } = useShop();
  const id = useId();
  return (
    <>
      <label className="sr-only" htmlFor={id}>
        {t('common.currency')}
      </label>
      <select
        id={id}
        className="select"
        value={currency}
        onChange={(e) => {
          setCurrency(e.target.value as Currency);
          router.refresh();
        }}
      >
        {CURRENCIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </>
  );
}

export function Preferences({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <LanguageSelect />
      <CurrencySelect />
    </div>
  );
}
