import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get('/users/profile');
      setUser(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load profile, clearing token:', err.message);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      loadProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      const res = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
      return res.data;
    } catch (err) {
      const msg = API.formatError(err);
      setError(msg);
      throw new Error(msg);
    }
  };

  const register = async (name, email, password) => {
    try {
      setError(null);
      const res = await API.post('/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data);
      return res.data;
    } catch (err) {
      const msg = API.formatError(err);
      setError(msg);
      throw new Error(msg);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const updateProfile = async (data) => {
    try {
      const res = await API.put('/users/profile', data);
      setUser(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ...res.data,
          friends: prev.friends, // Preserve populated fields
          notifications: prev.notifications
        };
      });
      return res.data;
    } catch (err) {
      const msg = API.formatError(err);
      throw new Error(msg);
    }
  };

  const readNotifications = async () => {
    try {
      await API.put('/users/notifications');
      setUser(prev => {
        if (!prev) return null;
        const updatedNotifications = prev.notifications.map(n => ({ ...n, read: true }));
        return { ...prev, notifications: updatedNotifications };
      });
    } catch (err) {
      console.error('Failed to mark notifications read:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      error, 
      login, 
      register, 
      logout, 
      updateProfile, 
      readNotifications, 
      loadProfile,
      setUser 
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
