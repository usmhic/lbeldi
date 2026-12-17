import { type Locale, REGIONS } from '@lbeldi/shared';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CooperativeCard } from '@/components/cards';
import { publicApi } from '@/lib/api';

export default async function Cooperatives({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ region?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { region, q } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();
  const coops = await publicApi.cooperatives({ region, q });

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-bold">{t('nav.cooperatives')}</h1>
      <form className="flex flex-wrap gap-3">
        <input name="q" defaultValue={q} placeholder={t('common.search')} className="input max-w-xs" />
        <select name="region" defaultValue={region ?? ''} className="input max-w-xs">
          <option value="">{t('common.all')}</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>{t(`regions.${r}`)}</option>
          ))}
        </select>
        <button className="btn" type="submit">{t('common.search')}</button>
      </form>
      {coops.items.length === 0 ? (
        <p className="text-ink/60">{t('coop.empty')}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {coops.items.map((coop) => (
            <CooperativeCard key={coop.id} coop={coop} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
