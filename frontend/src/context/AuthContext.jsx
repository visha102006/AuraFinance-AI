import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest, getAuthToken, setAuthToken, removeAuthToken, getCurrentUserLocal, setCurrentUserLocal, removeCurrentUserLocal } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getCurrentUserLocal());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    if (token) {
      apiRequest('/auth/profile')
        .then(res => {
          if (res.success && res.user) {
            setUser(res.user);
            setCurrentUserLocal(res.user);
          }
        })
        .catch(() => {
          logout();
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', 'POST', { email, password });
    if (res.success && res.token) {
      setAuthToken(res.token);
      setCurrentUserLocal(res.user);
      setUser(res.user);
    }
    return res;
  };

  const register = async (name, email, password, role = 'user') => {
    const res = await apiRequest('/auth/register', 'POST', { name, email, password, role });
    if (res.success && res.token) {
      setAuthToken(res.token);
      setCurrentUserLocal(res.user);
      setUser(res.user);
    }
    return res;
  };

  const logout = () => {
    removeAuthToken();
    removeCurrentUserLocal();
    setUser(null);
  };

  const updateUserState = (updatedUser) => {
    setUser(updatedUser);
    setCurrentUserLocal(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUserState }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
