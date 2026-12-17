'use client';

import type { ProductDto } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useShop } from './providers';

export function AddToCart({ product }: { product: ProductDto }) {
  const t = useTranslations('common');
  const { addToCart } = useShop();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  if (product.stock <= 0) return null;

  return (
    <div className="flex items-center gap-3">
      <input
        type="number"
        min={1}
        max={product.stock}
        value={quantity}
        onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
        className="input w-20"
      />
      <button
        type="button"
        className="btn"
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
        {added ? t('added') : t('addToCart')}
      </button>
    </div>
  );
}
