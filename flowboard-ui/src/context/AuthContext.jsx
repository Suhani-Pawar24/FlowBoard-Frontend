import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  loginUser as apiLogin,
  registerUser as apiRegister,
  logoutUser as apiLogout,
  saveAuth,
  getStoredUser,
  getStoredToken,
  clearAuth,
  isAuthenticated as checkAuth,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [token, setToken] = useState(getStoredToken);
  const [loading, setLoading] = useState(false);

  const authenticated = !!token && !!user;

  // Sync state from storage on mount
  useEffect(() => {
    const storedUser = getStoredUser();
    const storedToken = getStoredToken();
    if (storedUser && storedToken) {
      setUser(storedUser);
      setToken(storedToken);
    }
  }, []);

  const login = useCallback(async (email, password, rememberMe = true) => {
    setLoading(true);
    try {
      const res = await apiLogin({ email, password });
      // res = { message, data: { token, userId, email, role } }
      const loginData = res.data;
      saveAuth(loginData, rememberMe);
      setUser({ userId: loginData.userId, email: loginData.email, role: loginData.role });
      setToken(loginData.token);
      return loginData;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (userData) => {
    setLoading(true);
    try {
      const res = await apiRegister(userData);
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const email = user?.email;
    clearAuth();
    setUser(null);
    setToken(null);
    if (email) {
      await apiLogout(email);
    }
  }, [user]);

  const value = {
    user,
    token,
    loading,
    authenticated,
    login,
    register,
    logout,
    setUser,
    setToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
