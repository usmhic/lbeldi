'use client';

import { PRODUCT_CATEGORIES, PRODUCT_STATUSES, type ProductInput } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LocalizedField } from '@/components/localized-field';
import { Field, FormError } from '@/components/field';
import { ImageListField } from './image-field';
import { useErrorText } from '@/lib/use-error-text';

export const emptyProduct: ProductInput = {
  title: {},
  description: {},
  howItsMade: {},
  category: 'argan',
  priceMad: 10000,
  stock: 10,
  images: [],
  status: 'DRAFT',
};

export function ProductEditor({
  initial,
  isNew,
  onSave,
  onCancel,
}: {
  initial: ProductInput;
  isNew: boolean;
  onSave: (p: ProductInput) => Promise<void>;
  onCancel: () => void;
}) {
  const t = useTranslations();
  const errorText = useErrorText();
  const [p, setP] = useState(initial);
  const [price, setPrice] = useState((initial.priceMad / 100).toString());
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      className="card space-y-6 p-5 sm:p-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setBusy(true);
        try {
          await onSave({ ...p, priceMad: Math.round(Number(price) * 100) });
        } catch (err) {
          setError(errorText(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div className="space-y-1">
        <h2 className="font-display text-xl font-semibold">
          {t(isNew ? 'dashboard.newProductTitle' : 'dashboard.editProductTitle')}
        </h2>
        <p className="text-sm text-muted">{t('dashboard.translateHint')}</p>
      </div>
      <FormError message={error} />
      <LocalizedField
        label={t('dashboard.titleLabel')}
        value={p.title}
        onChange={(title) => setP({ ...p, title })}
      />
      <ImageListField
        label={t('dashboard.photos')}
        hint={t('dashboard.photosHint')}
        value={p.images}
        onChange={(images) => setP({ ...p, images })}
      />
      <LocalizedField
        label={t('dashboard.descriptionLabel')}
        value={p.description}
        onChange={(description) => setP({ ...p, description })}
        multiline
      />
      <LocalizedField
        label={t('dashboard.howItsMadeLabel')}
        value={p.howItsMade}
        onChange={(howItsMade) => setP({ ...p, howItsMade })}
        multiline
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label={t('product.category')}>
          {(f) => (
            <select
              {...f}
              className="input"
              value={p.category}
              onChange={(e) => setP({ ...p, category: e.target.value as ProductInput['category'] })}
            >
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {t(`categories.${c}`)}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label={t('dashboard.priceMad')}>
          {(f) => (
            <input
              {...f}
              className="input"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          )}
        </Field>
        <Field label={t('dashboard.stock')}>
          {(f) => (
            <input
              {...f}
              className="input"
              type="number"
              inputMode="numeric"
              min="0"
              value={p.stock}
              onChange={(e) => setP({ ...p, stock: Number(e.target.value) })}
              required
            />
          )}
        </Field>
        <Field label={t('dashboard.status')}>
          {(f) => (
            <select
              {...f}
              className="input"
              value={p.status}
              onChange={(e) => setP({ ...p, status: e.target.value as ProductInput['status'] })}
            >
              {PRODUCT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`productStatus.${s}`)}
                </option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn" disabled={busy}>
          {t('common.save')}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          {t('common.cancel')}
        </button>
      </div>
    </form>
  );
}
