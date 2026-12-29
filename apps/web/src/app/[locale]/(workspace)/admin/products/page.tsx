'use client';

import {
  type Locale,
  PRODUCT_STATUSES,
  type ProductDto,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useState } from 'react';
import { Cover } from '@/components/art';
import { FormError } from '@/components/field';
import { useSession } from '@/components/providers';
import { ConfirmDialog, type Question } from '@/components/workspace/confirm-dialog';
import { DataTable } from '@/components/workspace/data-table';
import { FilterSelect, SearchBox, useFilters } from '@/components/workspace/filters';
import { Badge, Empty, PageHeader, Pager, STATUS_TONE } from '@/components/workspace/parts';
import { adminApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

export default function AdminProductsPage() {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const { token } = useSession();
  const filters = useFilters();
  const [q, status, hidden, page] = ['q', 'status', 'hidden', 'page'].map(filters.get);
  const load = useCallback(
    (token: string) => adminApi.products(token, { q, status, hidden, page }),
    [q, status, hidden, page],
  );
  const { data, error, loading, reload } = useResource(load);
  const [question, setQuestion] = useState<Question | null>(null);

  const change = async (product: ProductDto, hidden: boolean, reason?: string) => {
    await adminApi.hideProduct(token!, product.id, { hidden, reason });
    await reload();
  };
  const askToHide = (product: ProductDto) => {
    const name = localize(product.title, locale);
    setQuestion({
      title: `${t('admin.hide')}: ${name}`,
      body: t('admin.hideBody', { name }),
      action: t('admin.hide'),
      danger: true,
      reasonLabel: t('workspace.reason'),
      run: (reason) => change(product, true, reason),
    });
  };

  return (
    <>
      <PageHeader title={t('admin.products')} />
      <div className="flex flex-wrap gap-3">
        <SearchBox
          label={t('admin.searchProducts')}
          value={q}
          onChange={(q) => filters.set({ q })}
        />
        <FilterSelect
          label={t('dashboard.status')}
          value={hidden ? 'hidden' : status}
          options={[
            ...PRODUCT_STATUSES.map((s) => ({
              value: s as string,
              label: t(`productStatus.${s}`),
            })),
            { value: 'hidden', label: t('admin.hidden') },
          ]}
          onChange={(value) =>
            filters.set(
              value === 'hidden'
                ? { hidden: 'true', status: undefined }
                : { status: value, hidden: undefined },
            )
          }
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
            caption={t('admin.products')}
            rows={data.items}
            rowKey={(product) => product.id}
            busy={loading}
            columns={[
              {
                header: t('dashboard.titleLabel'),
                cell: (product) => (
                  <div className="flex items-center gap-3">
                    <Cover
                      src={product.images[0]}
                      seed={product.id}
                      className="h-12 w-12 shrink-0 overflow-hidden rounded-lg"
                    />
                    <div className="min-w-0">
                      <p className="font-medium">{localize(product.title, locale)}</p>
                      <p className="text-xs text-muted">{product.cooperative.name}</p>
                    </div>
                  </div>
                ),
              },
              {
                header: t('dashboard.status'),
                cell: (product) =>
                  product.hidden ? (
                    <>
                      <Badge tone="bad">{t('admin.hidden')}</Badge>
                      {product.hiddenReason && (
                        <p className="mt-1 text-xs text-muted">{product.hiddenReason}</p>
                      )}
                    </>
                  ) : (
                    <Badge tone={STATUS_TONE[product.status]}>
                      {t(`productStatus.${product.status}`)}
                    </Badge>
                  ),
              },
              { header: t('dashboard.stock'), end: true, cell: (product) => product.stock },
              {
                header: t('dashboard.priceMad'),
                end: true,
                cell: (product) => formatMoney(product.priceMad, 'MAD', locale),
              },
            ]}
            actions={(product) =>
              product.hidden ? (
                <button
                  type="button"
                  className="btn-ghost text-olive"
                  onClick={() => void change(product, false)}
                >
                  {t('admin.show')}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-ghost text-red-700"
                  onClick={() => askToHide(product)}
                >
                  {t('admin.hide')}
                </button>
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
