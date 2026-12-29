'use client';

import {
  COOPERATIVE_STATUSES,
  type CooperativeStatus,
  type Locale,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Link } from '@/i18n/navigation';
import { type AdminCooperative, adminApi } from '@/lib/api';

export default function AdminPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { token, user, ready } = useSession();
  const [status, setStatus] = useState<CooperativeStatus>('PENDING');
  const [coops, setCoops] = useState<AdminCooperative[] | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [stats, setStats] = useState<Awaited<ReturnType<typeof adminApi.stats>> | null>(null);

  const reload = useCallback(async () => {
    if (!token) return;
    setCoops(await adminApi.cooperatives(token, status));
    setStats(await adminApi.stats(token));
  }, [token, status]);
  useEffect(() => {
    if (user?.role === 'ADMIN') void reload();
  }, [reload, user]);

  if (!ready) return <p>{t('common.loading')}</p>;
  if (!token || user?.role !== 'ADMIN') return <SignInPrompt title={t('admin.title')} />;

  const review = async (id: string, decision: 'VERIFIED' | 'REJECTED' | 'SUSPENDED') => {
    await adminApi.review(token, id, { decision, note: notes[id] || undefined });
    await reload();
  };

  return (
    <div className="space-y-6">
      <h1 className="h-section">{t('admin.title')}</h1>
      {stats && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[
            [t('coopStatus.VERIFIED'), stats.verifiedCooperatives],
            [t('coopStatus.PENDING'), stats.pendingCooperatives],
            [t('common.products'), stats.activeProducts],
            [t('orders.total'), formatMoney(stats.salesMad, 'MAD', locale)],
          ].map(([label, value]) => (
            <div key={String(label)} className="card p-4">
              <p className="text-xs text-muted">{label}</p>
              <p className="text-2xl font-semibold">{value}</p>
            </div>
          ))}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm">
        {t('admin.filter')}
        <select
          className="input max-w-48"
          value={status}
          onChange={(e) => setStatus(e.target.value as CooperativeStatus)}
        >
          {COOPERATIVE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`coopStatus.${s}`)}
            </option>
          ))}
        </select>
      </label>
      {coops?.length === 0 && <p className="text-muted">{t('admin.none')}</p>}
      {coops?.map((coop) => (
        <div key={coop.id} className="card space-y-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold">
                {/* Only verified cooperatives have a public page. */}
                {coop.status === 'VERIFIED' ? (
                  <Link
                    href={`/cooperatives/${coop.slug}`}
                    className="inline-block py-1 hover:text-madder"
                  >
                    {coop.name}
                  </Link>
                ) : (
                  coop.name
                )}
              </h2>
              <p className="text-xs text-muted">
                {t(`regions.${coop.region}`)} · {coop.owner.name} ·{' '}
                <span dir="ltr">{coop.owner.email}</span> · {t('common.products')}:{' '}
                {coop.productCount}
              </p>
            </div>
            <span className="rounded-full bg-wool-dark px-3 py-1 text-xs">
              {t(`coopStatus.${coop.status}`)}
            </span>
          </div>
          <p className="text-sm text-ink">
            {localize(coop.story, locale) || localize(coop.tagline, locale)}
          </p>
          <input
            className="input"
            aria-label={t('admin.note')}
            placeholder={t('admin.note')}
            value={notes[coop.id] ?? ''}
            onChange={(e) => setNotes({ ...notes, [coop.id]: e.target.value })}
          />
          <div className="flex flex-wrap gap-2">
            {coop.status !== 'VERIFIED' && (
              <button type="button" className="btn" onClick={() => review(coop.id, 'VERIFIED')}>
                {t('admin.approve')}
              </button>
            )}
            {coop.status === 'PENDING' && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => review(coop.id, 'REJECTED')}
              >
                {t('admin.reject')}
              </button>
            )}
            {coop.status === 'VERIFIED' && (
              <button
                type="button"
                className="btn-ghost text-red-700"
                onClick={() => review(coop.id, 'SUSPENDED')}
              >
                {t('admin.suspend')}
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
