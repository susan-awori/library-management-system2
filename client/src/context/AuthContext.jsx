import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('open_shelf_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('open_shelf_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const result = await api.post('/auth/login', { email, password });
    localStorage.setItem('open_shelf_token', result.accessToken);
    setUser(result.user);
    return result.user;
  };

  const register = async (name, email, password) => {
    const result = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('open_shelf_token', result.accessToken);
    setUser(result.user);
    return result.user;
  };

  const logout = () => {
    localStorage.removeItem('open_shelf_token');
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
