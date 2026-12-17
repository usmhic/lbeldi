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
    <div className="container-page space-y-8 py-10">
      <div className="max-w-2xl space-y-2">
        <h1 className="h-section">{t('nav.cooperatives')}</h1>
        <p className="text-muted">{t('home.coopsLead')}</p>
      </div>
      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-64">
          <label htmlFor="q" className="label">
            {t('common.search')}
          </label>
          <input id="q" name="q" type="search" defaultValue={q} className="input" />
        </div>
        <div className="w-full sm:w-64">
          <label htmlFor="region" className="label">
            {t('coop.region')}
          </label>
          <select id="region" name="region" defaultValue={region ?? ''} className="input">
            <option value="">{t('common.all')}</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {t(`regions.${r}`)}
              </option>
            ))}
          </select>
        </div>
        <button className="btn" type="submit">
          {t('common.search')}
        </button>
      </form>
      {coops.items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line py-16 text-center text-muted">
          {t('coop.empty')}
        </p>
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
