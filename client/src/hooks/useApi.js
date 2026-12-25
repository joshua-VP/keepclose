import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';

// Loads data for a page. Earlier data stays visible while a new path loads.
export function useApi(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true; // Ignore replies that arrive after the path has changed.
    setState((previous) => ({ ...previous, error: null, loading: true }));

    apiRequest(path).then(
      (data) => current && setState({ data, error: null, loading: false }),
      (error) => current && setState({ data: null, error, loading: false }),
    );
    return () => {
      current = false;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}
