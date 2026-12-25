'use client';

import { useState } from 'react';
import { useErrorText } from '@/lib/use-error-text';

/** Runs a save, tracking busy, saved and error states for a form. */
export function useSaver<T>(save: () => Promise<T>, onSaved: (value: T) => void) {
  const errorText = useErrorText();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setSaved(false);
    setError(null);
    try {
      onSaved(await save());
      setSaved(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, saved, error, run };
}
