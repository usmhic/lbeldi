'use client';

import {
  type Locale,
  type ProductDto,
  type ProductInput,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { Cover } from '@/components/art';
import { coopApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';
import { FormError } from './field';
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

export function ProductsPanel({ token }: { token: string }) {
  const t = useTranslations();
  const errorText = useErrorText();
  const locale = useLocale() as Locale;
  const [products, setProducts] = useState<ProductDto[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id?: string; data: ProductInput } | null>(null);
  const reload = useCallback(
    () =>
      coopApi
        .products(token)
        .then(setProducts)
        .catch((e: unknown) => setError(errorText(e))),
    [token, errorText],
  );
  useEffect(() => void reload(), [reload]);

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
    <div className="space-y-4">
      <button type="button" className="btn" onClick={() => setEditing({ data: emptyProduct })}>
        {t('dashboard.newProduct')}
      </button>
      <FormError message={error} />
      {products === null ? (
        <p className="text-muted">{t('common.loading')}</p>
      ) : products.length === 0 ? (
        <p className="card p-6 text-muted">{t('dashboard.noProducts')}</p>
      ) : (
        <ul className="card divide-y divide-line">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 px-4 py-3 sm:px-5">
              <Cover src={p.images[0]} seed={p.id} className="h-14 w-14 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{localize(p.title, locale)}</p>
                <p className="text-xs text-muted">
                  {formatMoney(p.priceMad, 'MAD', locale)} · {t('dashboard.stock')}: {p.stock} ·{' '}
                  {t(`productStatus.${p.status}`)}
                </p>
              </div>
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
    </div>
  );
}
