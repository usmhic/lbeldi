'use client';

import { errorMessageKey } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

/** Turns a failed request into a sentence in the visitor's language. */
export function useErrorText() {
  const t = useTranslations();
  return useCallback(
    (error: unknown, special?: Record<number, string>) => t(errorMessageKey(error, special)),
    [t],
  );
}
