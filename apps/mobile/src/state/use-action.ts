import { errorMessageKey } from '@lbeldi/shared';
import { useState } from 'react';
import { haptics } from '@/device/haptics';
import { useStore } from './store';

/** What happens after a tap on a button: it is busy, then the phone taps back, or a message says why not. */
export function useAction() {
  const { t } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** `messages` has the texts for the answers that mean something special here, by HTTP status. */
  const run = async (action: () => Promise<unknown>, messages?: Record<number, string>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      haptics.success();
    } catch (e) {
      haptics.error();
      setError(t(errorMessageKey(e, messages)));
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}
