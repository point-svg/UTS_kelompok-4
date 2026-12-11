import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { getStoredToken, setStoredToken } from '../utils/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [tenantProfile, setTenantProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      setUser(res.data.user);
      setTenantProfile(res.data.tenantProfile || null);
    } catch {
      setStoredToken('');
      setUser(null);
      setTenantProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (email, password) => {
    const res = await api.login({ email, password });
    const { token, user: loggedUser, tenantProfile: profile } = res.data;
    setStoredToken(token);
    setUser(loggedUser);
    setTenantProfile(profile || null);
    return loggedUser;
  };

  const logout = () => {
    setStoredToken('');
    setUser(null);
    setTenantProfile(null);
  };

  const refreshProfile = async () => {
    const res = await api.getMe();
    setUser(res.data.user);
    setTenantProfile(res.data.tenantProfile || null);
  };

  const getHomeRoute = (role = user?.role) => {
    if (role === 'owner') return '/owner/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'tenant') return '/tenant/dashboard';
    return '/login';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        tenantProfile,
        loading,
        isAuthenticated: Boolean(user),
        login,
        logout,
        refreshProfile,
        getHomeRoute,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
};
