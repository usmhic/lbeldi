export const LOCALES = ['en', 'fr', 'es', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const RTL_LOCALES: readonly Locale[] = ['ar'];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  fr: 'Français',
  es: 'Español',
  ar: 'العربية',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export function isRtl(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale);
}

export function textDirection(locale: Locale): 'rtl' | 'ltr' {
  return isRtl(locale) ? 'rtl' : 'ltr';
}

/**
 * Text written by a cooperative in one or more languages.
 * Cooperatives fill what they can; readers get the best available fallback.
 */
export type LocalizedText = Partial<Record<Locale, string>>;

const FALLBACK_ORDER: readonly Locale[] = ['en', 'fr', 'es', 'ar'];

export function localize(text: LocalizedText | null | undefined, locale: Locale): string {
  if (!text) return '';
  const direct = text[locale];
  if (direct && direct.trim()) return direct;
  for (const fallback of FALLBACK_ORDER) {
    const value = text[fallback];
    if (value && value.trim()) return value;
  }
  return '';
}
