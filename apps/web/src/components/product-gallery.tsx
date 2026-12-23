'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Cover } from './art';

/** The main photo of a product, with thumbnails that switch it. */
export function ProductGallery({
  images,
  seed,
  alt,
}: {
  images: string[];
  seed: string;
  alt: string;
}) {
  const t = useTranslations('common');
  const [current, setCurrent] = useState(0);
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-3xl border border-line">
        <Cover src={images[current]} seed={seed} alt={alt} className="aspect-square w-full" />
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-pressed={i === current}
                aria-label={t('photoOf', { n: i + 1, total: images.length })}
                className={`block w-full overflow-hidden rounded-xl border-2 transition ${i === current ? 'border-madder' : 'border-transparent opacity-80 hover:opacity-100'}`}
              >
                <Cover src={src} seed={src} className="aspect-square w-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
