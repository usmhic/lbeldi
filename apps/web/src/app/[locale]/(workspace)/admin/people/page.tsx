'use client';

import { type AdminUserDto, ROLES, type UpdateUserInput } from '@lbeldi/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { FormError } from '@/components/field';
import { useSession } from '@/components/providers';
import { ConfirmDialog, type Question } from '@/components/workspace/confirm-dialog';
import { DataTable } from '@/components/workspace/data-table';
import { FilterSelect, SearchBox, useFilters } from '@/components/workspace/filters';
import { Badge, Empty, PageHeader, Pager } from '@/components/workspace/parts';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

export default function AdminPeoplePage() {
  const t = useTranslations();
  const format = useFormatter();
  const { token, user: me } = useSession();
  const filters = useFilters();
  const [q, role, suspended, page] = ['q', 'role', 'suspended', 'page'].map(filters.get);
  const load = useCallback(
    (token: string) => adminApi.users(token, { q, role, suspended, page }),
    [q, role, suspended, page],
  );
  const { data, error, loading, reload } = useResource(load);
  const [question, setQuestion] = useState<Question | null>(null);

  const ask = (
    user: AdminUserDto,
    action: 'suspendUser' | 'makeAdmin' | 'removeAdmin' | 'restoreUser',
    change: UpdateUserInput,
  ) =>
    setQuestion({
      title: `${t(`admin.${action}`)}: ${user.name}`,
      body:
        action === 'suspendUser' || action === 'makeAdmin'
          ? t(`admin.${action}Body`, { name: user.name })
          : user.email,
      action: t(`admin.${action}`),
      danger: action === 'suspendUser' || action === 'removeAdmin',
      reasonLabel: t('workspace.reason'),
      run: async (note) => {
        await adminApi.updateUser(token!, user.id, { ...change, note });
        await reload();
      },
    });

  return (
    <>
      <PageHeader title={t('admin.users')} />
      <div className="flex flex-wrap gap-3">
        <SearchBox label={t('admin.searchUsers')} value={q} onChange={(q) => filters.set({ q })} />
        <FilterSelect
          label={t('admin.role')}
          value={role}
          options={ROLES.map((r) => ({ value: r, label: t(`roles.${r}`) }))}
          onChange={(role) => filters.set({ role })}
        />
        <FilterSelect
          label={t('dashboard.status')}
          value={suspended}
          options={[{ value: 'true', label: t('admin.suspendedUsers') }]}
          onChange={(suspended) => filters.set({ suspended })}
        />
      </div>
      <FormError message={error} />
      {!data ? (
        <p>{t('common.loading')}</p>
      ) : data.items.length === 0 ? (
        <Empty>{t('workspace.noMatch')}</Empty>
      ) : (
        <>
          <DataTable
            caption={t('admin.users')}
            rows={data.items}
            rowKey={(user) => user.id}
            busy={loading}
            columns={[
              {
                header: t('dashboard.name'),
                cell: (user) => (
                  <>
                    <p className="font-medium">
                      {user.name}
                      {user.id === me?.id && (
                        <span className="text-muted"> ({t('admin.you')})</span>
                      )}
                    </p>
                    <p className="text-xs break-all text-muted">
                      <bdi>{user.email}</bdi>
                    </p>
                  </>
                ),
              },
              {
                header: t('admin.role'),
                cell: (user) => (
                  <>
                    {user.cooperative?.name ?? t(`roles.${user.role}`)}
                    <span className="ms-2 inline-flex gap-1">
                      {user.role === 'ADMIN' && user.cooperative && (
                        <Badge>{t('roles.ADMIN')}</Badge>
                      )}
                      {user.suspendedAt && <Badge tone="bad">{t('coopStatus.SUSPENDED')}</Badge>}
                    </span>
                  </>
                ),
              },
              { header: t('admin.orders'), end: true, cell: (user) => user.orderCount },
              {
                header: t('admin.date'),
                cell: (user) => format.dateTime(new Date(user.createdAt), { dateStyle: 'medium' }),
              },
            ]}
            actions={(user) =>
              user.id === me?.id ? null : (
                <>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() =>
                      user.role === 'ADMIN'
                        ? ask(user, 'removeAdmin', { admin: false })
                        : ask(user, 'makeAdmin', { admin: true })
                    }
                  >
                    {t(user.role === 'ADMIN' ? 'admin.removeAdmin' : 'admin.makeAdmin')}
                  </button>
                  {user.suspendedAt ? (
                    <button
                      type="button"
                      className="btn-ghost text-olive"
                      onClick={() => ask(user, 'restoreUser', { suspended: false })}
                    >
                      {t('admin.restoreUser')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-ghost text-red-700"
                      onClick={() => ask(user, 'suspendUser', { suspended: true })}
                    >
                      {t('admin.suspendUser')}
                    </button>
                  )}
                </>
              )
            }
          />
          <Pager {...data} onChange={(page) => filters.set({ page: String(page) })} />
        </>
      )}
      {question && <ConfirmDialog question={question} onClose={() => setQuestion(null)} />}
    </>
  );
}
