import { useCallback, useState } from 'react';

// Runs a button's request, tracking whether it is busy or has failed.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (task) => {
    setError(null);
    setBusy(true);
    try {
      await task();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }, []);

  return { busy, error, run };
}
