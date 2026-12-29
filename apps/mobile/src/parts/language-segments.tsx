import { LOCALES, LOCALE_LABELS, type Locale } from '@lbeldi/shared';
import { Segments } from '@/ui';

const OPTIONS = LOCALES.map((value) => ({ value, label: LOCALE_LABELS[value] }));

/** The app's four languages side by side, each in its own words. */
export function LanguageSegments(props: { value: Locale; onChange: (locale: Locale) => void }) {
  return <Segments options={OPTIONS} {...props} />;
}
