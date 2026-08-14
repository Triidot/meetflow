import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('meetflow_token');
    if (token) {
      api.getCurrentUser()
        .then(res => {
          setUser(res.user);
          setProfile(res.profile);
        })
        .catch(err => {
          console.warn('Session expired or invalid:', err);
          localStorage.removeItem('meetflow_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.login(email, password);
    localStorage.setItem('meetflow_token', data.token);
    setUser(data.user);
    const me = await api.getCurrentUser();
    setProfile(me.profile);
    return data;
  };

  const googleLogin = async (googleUserData) => {
    const data = await api.googleLogin(googleUserData);
    localStorage.setItem('meetflow_token', data.token);
    setUser(data.user);
    const me = await api.getCurrentUser();
    setProfile(me.profile);
    return data;
  };

  const register = async (name, email, password) => {
    const data = await api.register(name, email, password);
    localStorage.setItem('meetflow_token', data.token);
    setUser(data.user);
    const me = await api.getCurrentUser();
    setProfile(me.profile);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('meetflow_token');
    setUser(null);
    setProfile(null);
  };

  const updateProfile = async (updatedData) => {
    const res = await api.updateProfile(updatedData);
    setUser(res.user);
    setProfile(res.profile);
    return res;
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      login,
      googleLogin,
      register,
      logout,
      updateProfile,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
