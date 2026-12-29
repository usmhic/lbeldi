'use client';

import { ORDER_STATUSES } from '@lbeldi/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { FormError } from '@/components/field';
import { useFilters } from '@/components/workspace/filters';
import { Empty, PageHeader, Pager } from '@/components/workspace/parts';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

/** Who did what, newest first. Nobody can edit it. */
export default function AdminActivityPage() {
  const t = useTranslations();
  const format = useFormatter();
  const filters = useFilters();
  const page = filters.get('page');
  const load = useCallback((token: string) => adminApi.activity(token, { page }), [page]);
  const { data, error } = useResource(load);
  // The log keeps the order's new status as its note.
  const noteOf = (note: string) => {
    const status = ORDER_STATUSES.find((s) => s === note);
    return status ? t(`orderStatus.${status}`) : note;
  };

  return (
    <>
      <PageHeader title={t('admin.activity')} />
      <FormError message={error} />
      {!data ? (
        !error && <p>{t('common.loading')}</p>
      ) : data.total === 0 ? (
        <Empty>{t('admin.noActivity')}</Empty>
      ) : (
        <>
          <ol className="card divide-y divide-line text-sm">
            {data.items.map((entry) => (
              <li key={entry.id} className="space-y-1 px-4 py-3 sm:px-5">
                <p>
                  <bdi className="font-medium break-all">{entry.actorEmail}</bdi>{' '}
                  {t(`audit.${entry.action}`)}{' '}
                  <bdi className="font-medium break-words">{entry.label}</bdi>
                </p>
                {entry.note && <p className="text-muted">{noteOf(entry.note)}</p>}
                <p className="text-xs text-muted">
                  {format.dateTime(new Date(entry.createdAt), {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </li>
            ))}
          </ol>
          <Pager {...data} onChange={(page) => filters.set({ page: String(page) })} />
        </>
      )}
    </>
  );
}
