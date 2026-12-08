import { createContext, useContext, useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('accessToken');
    
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    const { user: userData, accessToken } = response.data.data;
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    return userData;
  };

  const loginWithPasscode = async (passcode) => {
    const response = await api.post('/auth/passcode-login', { passcode });
    const { user: userData, accessToken } = response.data.data;
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    return userData;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      queryClient.clear(); // never leak cached data to the next user on a shared device
      setUser(null);
    }
  };

  const hasPermission = (permission) => {
    return user?.permissions?.includes(permission);
  };

  const hasRole = (roleName) => {
    return user?.roleName === roleName;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-primary">Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, loginWithPasscode, logout, hasPermission, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
