'use client';

import type { ProductDto } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Icon } from './icons';
import { useShop } from './providers';

export function QuantityStepper({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const t = useTranslations('cart');
  return (
    <div
      className="inline-flex h-11 items-center rounded-full border border-line bg-white"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-30"
        aria-label={t('decrease')}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <Icon name="minus" className="h-4 w-4" />
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        className="grid h-11 w-11 place-items-center rounded-full disabled:opacity-30"
        aria-label={t('increase')}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Icon name="plus" className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AddToCart({ product }: { product: ProductDto }) {
  const t = useTranslations();
  const { addToCart } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  if (product.stock <= 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <QuantityStepper
          value={quantity}
          max={product.stock}
          onChange={setQuantity}
          label={t('product.quantity')}
        />
        <button
          type="button"
          className="btn flex-1 sm:flex-none sm:px-10"
          onClick={() => {
            addToCart({
              productId: product.id,
              quantity,
              title: product.title as Record<string, string>,
              priceMad: product.priceMad,
              cooperativeSlug: product.cooperative.slug,
              cooperativeName: product.cooperative.name,
              image: product.images[0],
              stock: product.stock,
            });
            setAdded(true);
          }}
        >
          <Icon name="cart" className="h-4 w-4" />
          {t('common.addToCart')}
        </button>
      </div>
      <p aria-live="polite" className="min-h-5 text-sm">
        {added && (
          <span className="inline-flex items-center gap-2 text-olive">
            <Icon name="check" className="h-4 w-4" />
            {t('common.added')} ·{' '}
            <Link href="/cart" className="font-semibold underline underline-offset-2">
              {t('nav.cart')}
            </Link>
          </span>
        )}
      </p>
    </div>
  );
}
