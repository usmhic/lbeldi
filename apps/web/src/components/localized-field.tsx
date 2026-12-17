'use client';

import { LOCALES, LOCALE_LABELS, type LocalizedText, textDirection } from '@lbeldi/shared';

/** One text box per language, each in its own reading direction. */
export function LocalizedField({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: LocalizedText;
  onChange: (value: LocalizedText) => void;
  multiline?: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="label">{label}</legend>
      {LOCALES.map((locale) => {
        const common = {
          'aria-label': `${label} (${LOCALE_LABELS[locale]})`,
          dir: textDirection(locale),
          lang: locale,
          placeholder: LOCALE_LABELS[locale],
          className: 'input',
          value: value[locale] ?? '',
          onChange: (e: { target: { value: string } }) =>
            onChange({ ...value, [locale]: e.target.value }),
        };
        return multiline ? (
          <textarea key={locale} rows={4} {...common} />
        ) : (
          <input key={locale} {...common} />
        );
      })}
    </fieldset>
  );
}
