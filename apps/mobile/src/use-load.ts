import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data for a screen and keeps the last good result while it reloads. `load` must be stable
 * (wrap it in `useCallback`); a new `load` starts over, and answers that arrive late are dropped.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const run = useCallback(async () => {
    const mine = ++latest.current;
    try {
      const result = await load();
      if (mine !== latest.current) return;
      setData(result);
      setFailed(false);
    } catch {
      if (mine === latest.current) setFailed(true);
    }
  }, [load]);

  useEffect(() => {
    void run();
    // Whatever is still on its way no longer matters once this screen or `load` is gone.
    const requests = latest;
    return () => {
      requests.current++;
    };
  }, [run]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await run();
    setRefreshing(false);
  }, [run]);

  return { data, failed, refreshing, refresh, reload: run };
}
