'use client';

import { useState } from 'react';

/** Runs a save, tracking busy, saved and error states for a form. */
export function useSaver<T>(save: () => Promise<T>, onSaved: (value: T) => void) {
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
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, saved, error, run };
}
