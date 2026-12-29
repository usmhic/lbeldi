'use client';

import {
  type AdminCooperativeDto,
  COOPERATIVE_STATUSES,
  type Locale,
  type ReviewCooperativeInput,
  localize,
} from '@lbeldi/shared';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { Cover } from '@/components/art';
import { FormError } from '@/components/field';
import { useSession } from '@/components/providers';
import { ConfirmDialog, type Question } from '@/components/workspace/confirm-dialog';
import { FilterSelect, SearchBox, useFilters } from '@/components/workspace/filters';
import { Badge, Empty, PageHeader, STATUS_TONE } from '@/components/workspace/parts';
import { Link } from '@/i18n/navigation';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

type Decision = ReviewCooperativeInput['decision'];

/** What an admin can decide next, and how it is asked. */
const DECISIONS = {
  VERIFIED: { action: 'approve', body: 'verifyBody', danger: false },
  REJECTED: { action: 'reject', body: 'rejectBody', danger: true },
  SUSPENDED: { action: 'suspend', body: 'suspendBody', danger: true },
} as const;
const NEXT: Record<AdminCooperativeDto['status'], Decision[]> = {
  PENDING: ['VERIFIED', 'REJECTED'],
  VERIFIED: ['SUSPENDED'],
  REJECTED: ['VERIFIED'],
  SUSPENDED: ['VERIFIED'],
};

export default function AdminCooperativesPage() {
  const t = useTranslations();
  const { token } = useSession();
  const filters = useFilters();
  const [q, status] = [filters.get('q'), filters.get('status')];
  const load = useCallback(
    (token: string) => adminApi.cooperatives(token, { q, status }),
    [q, status],
  );
  const { data, error, loading, reload } = useResource(load);
  const [question, setQuestion] = useState<Question | null>(null);

  const ask = (coop: AdminCooperativeDto, decision: Decision) => {
    const { action, body, danger } = DECISIONS[decision];
    setQuestion({
      title: `${t(`admin.${action}`)}: ${coop.name}`,
      body: t(`admin.${body}`, { name: coop.name }),
      action: t(`admin.${action}`),
      danger,
      reasonLabel: t('admin.note'),
      run: async (note) => {
        await adminApi.review(token!, coop.id, { decision, note });
        await reload();
      },
    });
  };

  return (
    <>
      <PageHeader title={t('admin.cooperatives')} />
      <div className="flex flex-wrap gap-3">
        <SearchBox
          label={t('admin.searchCooperatives')}
          value={q}
          onChange={(q) => filters.set({ q })}
        />
        <FilterSelect
          label={t('dashboard.status')}
          value={status}
          options={COOPERATIVE_STATUSES.map((s) => ({ value: s, label: t(`coopStatus.${s}`) }))}
          onChange={(status) => filters.set({ status })}
        />
      </div>
      <FormError message={error} />
      {!data ? (
        <p>{t('common.loading')}</p>
      ) : data.length === 0 ? (
        <Empty>{status === 'PENDING' && !q ? t('admin.none') : t('workspace.noMatch')}</Empty>
      ) : (
        <div className={`space-y-4 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {data.map((coop) => (
            <CooperativeCard key={coop.id} coop={coop}>
              {NEXT[coop.status].map((decision) => (
                <button
                  key={decision}
                  type="button"
                  className={decision === 'VERIFIED' ? 'btn' : 'btn-secondary text-red-700'}
                  onClick={() => ask(coop, decision)}
                >
                  {t(`admin.${DECISIONS[decision].action}`)}
                </button>
              ))}
            </CooperativeCard>
          ))}
        </div>
      )}
      {question && <ConfirmDialog question={question} onClose={() => setQuestion(null)} />}
    </>
  );
}

/** Everything the team needs to decide about one cooperative. */
function CooperativeCard({
  coop,
  children,
}: {
  coop: AdminCooperativeDto;
  children: React.ReactNode;
}) {
  const t = useTranslations();
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const facts = [
    [t('auth.region'), [coop.city, t(`regions.${coop.region}`)].filter(Boolean).join(', ')],
    [t('auth.email'), coop.owner.email],
    [t('checkout.phone'), coop.phone],
    [t('dashboard.memberCount'), coop.memberCount],
    [t('dashboard.foundedYear'), coop.foundedYear],
    [t('coop.certifications'), coop.certifications.join(', ')],
    [t('common.products'), coop.productCount],
  ].filter(([, value]) => value !== null && value !== '');
  return (
    <article className="card space-y-4 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Cover
          src={coop.logoUrl}
          seed={coop.id}
          className="h-12 w-12 shrink-0 overflow-hidden rounded-xl"
        />
        <div className="min-w-0 flex-1">
          {/* Admins can open the page of a cooperative that the public cannot see yet. */}
          <h2 className="font-display text-lg font-semibold">
            {coop.status === 'VERIFIED' ? (
              <Link href={`/cooperatives/${coop.slug}`} className="hover:text-madder">
                {coop.name}
              </Link>
            ) : (
              coop.name
            )}
          </h2>
          <p className="text-sm text-muted">
            {coop.owner.name} ·{' '}
            {t('admin.joined', {
              date: format.dateTime(new Date(coop.createdAt), { dateStyle: 'medium' }),
            })}
          </p>
        </div>
        <Badge tone={STATUS_TONE[coop.status]}>{t(`coopStatus.${coop.status}`)}</Badge>
      </div>
      <p className="text-sm">{localize(coop.story, locale) || localize(coop.tagline, locale)}</p>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="break-words">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
      {coop.reviewNote && <p className="notice bg-wool-dark">{coop.reviewNote}</p>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </article>
  );
}
