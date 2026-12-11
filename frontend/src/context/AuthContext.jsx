import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { apiErrorMessage } from '../services/api';

const AuthContext = createContext(null);
const storageKey = 'skillorbit_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    setAuthError('');
    const token = localStorage.getItem(storageKey);
    if (!token) { setUser(null); setIsLoading(false); return; }
    try { const response = await api.get('/auth/me'); setUser(response.data.data.user); }
    catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem(storageKey);
        setUser(null);
      } else {
        setAuthError(apiErrorMessage(error));
      }
    }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadUser(); }, [loadUser]);

  const saveSession = (data) => { localStorage.setItem(storageKey, data.token); setUser(data.user); setAuthError(''); };
  const login = async (payload) => { const response = await api.post('/auth/login', payload); saveSession(response.data.data); return response.data; };
  const register = async (payload) => { const response = await api.post('/auth/register', payload); saveSession(response.data.data); return response.data; };
  const updateProfile = async (payload) => { const response = await api.put('/users/me', payload); setUser(response.data.data.user); return response.data; };
  const logout = () => { localStorage.removeItem(storageKey); setUser(null); setAuthError(''); };

  return <AuthContext.Provider value={{ user, isLoading, authError, retryAuth: loadUser, login, register, logout, updateProfile }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; };
