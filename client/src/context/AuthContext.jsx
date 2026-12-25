import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UNAUTHORIZED_EVENT, apiRequest } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading, ready or error

  const loadUser = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setStatus('ready');
    } catch (error) {
      setUser(null);
      // 401 only means nobody is logged in. Anything else is a real problem.
      setStatus(error.status === 401 ? 'ready' : 'error');
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // An expired session sends the user back to the login page.
  useEffect(() => {
    const clearUser = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, clearUser);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      retry: loadUser,
      async login(details) {
        const data = await apiRequest('/auth/login', { method: 'POST', body: details });
        setUser(data.user);
      },
      async register(details) {
        const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
        const data = await apiRequest('/auth/register', {
          method: 'POST',
          body: { ...details, timeZone },
        });
        setUser(data.user);
      },
      async updateSettings(details) {
        const data = await apiRequest('/settings', { method: 'PATCH', body: details });
        setUser(data.user);
      },
      async logout() {
        await apiRequest('/auth/logout', { method: 'POST' });
        setUser(null);
      },
    }),
    [user, status, loadUser],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  return useContext(AuthContext);
}
