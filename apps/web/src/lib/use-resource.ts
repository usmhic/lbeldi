'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@/components/providers';
import { useErrorText } from './use-error-text';

/**
 * Loads something for the signed-in person. It keeps the last answer while a new one is on its way,
 * and drops answers that arrive late. `load` must be stable (wrap it in `useCallback`).
 */
export function useResource<T>(load: (token: string) => Promise<T>) {
  const { token } = useSession();
  const errorText = useErrorText();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (!token) return;
    const mine = ++latest.current;
    setLoading(true);
    try {
      const answer = await load(token);
      if (mine !== latest.current) return;
      setData(answer);
      setError(null);
    } catch (e) {
      if (mine === latest.current) setError(errorText(e));
    } finally {
      if (mine === latest.current) setLoading(false);
    }
  }, [load, token, errorText]);
  useEffect(() => void reload(), [reload]);

  return { data, setData, error, loading, reload };
}
