import type { Locale } from '../locales';
import { ar } from './ar';
import { en, type Messages } from './en';
import { es } from './es';
import { fr } from './fr';

export type { Messages };

export const MESSAGES: Record<Locale, Messages> = { en, fr, es, ar };

/** Look up "section.key" and fill {placeholders}. Used by the mobile app; the web app uses next-intl. */
export function translate(
  locale: Locale,
  key: string,
  values: Record<string, string | number> = {},
): string {
  const [section, name] = key.split('.') as [keyof Messages, string];
  const table = MESSAGES[locale][section] as Record<string, string> | undefined;
  const fallback = MESSAGES.en[section] as Record<string, string> | undefined;
  const template = table?.[name] ?? fallback?.[name] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    k in values ? String(values[k]) : `{${k}}`,
  );
}
