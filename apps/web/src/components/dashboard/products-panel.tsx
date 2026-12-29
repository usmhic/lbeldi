'use client';

import {
  type Locale,
  type ProductDto,
  type ProductInput,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Cover } from '@/components/art';
import { FormError } from '@/components/field';
import { Badge, Empty, PageHeader, STATUS_TONE } from '@/components/workspace/parts';
import { coopApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';
import { useResource } from '@/lib/use-resource';
import { useCooperative } from './cooperative-context';
import { ProductEditor, emptyProduct } from './product-editor';

const toInput = (p: ProductDto): ProductInput => ({
  title: p.title,
  description: p.description,
  howItsMade: p.howItsMade,
  category: p.category,
  priceMad: p.priceMad,
  stock: p.stock,
  weightGrams: p.weightGrams,
  images: p.images,
  status: p.status,
});

export function ProductsPanel() {
  const t = useTranslations();
  const errorText = useErrorText();
  const locale = useLocale() as Locale;
  const { token } = useCooperative();
  const { data: products, error: loadError, reload } = useResource(coopApi.products);
  const [failed, setError] = useState<string | null>(null);
  const error = failed ?? loadError;
  // The first steps link straight to an empty form.
  const startsNew = useSearchParams().has('new');
  const [editing, setEditing] = useState<{ id?: string; data: ProductInput } | null>(
    startsNew ? { data: emptyProduct } : null,
  );

  if (editing) {
    return (
      <ProductEditor
        initial={editing.data}
        isNew={!editing.id}
        onCancel={() => setEditing(null)}
        onSave={async (data) => {
          if (editing.id) await coopApi.updateProduct(token, editing.id, data);
          else await coopApi.createProduct(token, data);
          setEditing(null);
          await reload();
        }}
      />
    );
  }

  return (
    <>
      <PageHeader title={t('dashboard.products')}>
        <button type="button" className="btn" onClick={() => setEditing({ data: emptyProduct })}>
          {t('dashboard.newProduct')}
        </button>
      </PageHeader>
      <FormError message={error} />
      {products === null ? (
        !error && <p className="text-muted">{t('common.loading')}</p>
      ) : products.length === 0 ? (
        <Empty>{t('dashboard.noProducts')}</Empty>
      ) : (
        <ul className="card divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 px-4 py-3 sm:px-5">
              <Cover src={p.images[0]} seed={p.id} className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{localize(p.title, locale)}</p>
                <p className="text-xs text-muted">
                  {formatMoney(p.priceMad, 'MAD', locale)} · {t('dashboard.stock')}: {p.stock}
                </p>
                {p.hidden && (
                  <p className="mt-1 text-xs text-red-800">
                    {t('dashboard.hiddenNotice', { reason: p.hiddenReason ?? '' })}
                  </p>
                )}
              </div>
              <Badge tone={p.hidden ? 'bad' : STATUS_TONE[p.status]}>
                {p.hidden ? t('admin.hidden') : t(`productStatus.${p.status}`)}
              </Badge>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setEditing({ id: p.id, data: toInput(p) })}
                >
                  {t('common.edit')}
                </button>
                <button
                  type="button"
                  className="btn-ghost text-red-700"
                  onClick={async () => {
                    if (!window.confirm(t('dashboard.confirmDelete'))) return;
                    try {
                      await coopApi.deleteProduct(token, p.id);
                      await reload();
                    } catch (e) {
                      setError(errorText(e));
                    }
                  }}
                >
                  {t('common.delete')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
