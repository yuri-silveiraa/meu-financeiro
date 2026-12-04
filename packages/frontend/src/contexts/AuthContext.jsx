import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.getMe()
        .then(data => setUser(data.user))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (credential, consentAccepted = false) => {
    const data = await api.loginWithGoogle(credential, consentAccepted);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data;
  };

  const loginWithToken = async (token) => {
    localStorage.setItem('token', token);
    const data = await api.getMe();
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const data = await api.getMe();
      if (data?.user) {
        setUser(data.user);
        return data.user;
      }
    } catch (_err) {
      // ignora silenciosamente; erros 401 já são tratados em api.js
    }
    return null;
  }, []);

  const updateUserSaldo = useCallback((saldoAtual) => {
    if (typeof saldoAtual !== 'number' || Number.isNaN(saldoAtual)) return;
    setUser((prev) => (prev ? { ...prev, saldo_atual: saldoAtual } : prev));
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithToken, logout, refreshUser, updateUserSaldo }}>

      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
