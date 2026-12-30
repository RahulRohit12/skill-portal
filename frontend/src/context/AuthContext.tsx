import React, { createContext, useContext, useState, useEffect } from 'react';
import api, { clearApiCache } from '../api/client';
import { User } from '../types';

interface StudentRegisterInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  college: string;
  courseId: number;
}

interface GoogleAuthResult {
  needsOnboarding: boolean;
  email?: string;
  fullName?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginStudent: (identifier: string, password: string) => Promise<void>;
  loginAdmin: (identifier: string, password: string) => Promise<void>;
  registerStudent: (payload: StudentRegisterInput) => Promise<void>;
  loginWithGoogle: (payload: {
    idToken: string;
    phone?: string;
    college?: string;
    courseId?: number;
  }) => Promise<GoogleAuthResult>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('access_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user_info');
    const savedToken = localStorage.getItem('access_token');
    if (savedUser && savedToken) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch (e) {
        localStorage.removeItem('user_info');
        localStorage.removeItem('access_token');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLoginSuccess = (data: { accessToken: string; refreshToken: string; user: User }) => {
    clearApiCache();
    localStorage.setItem('access_token', data.accessToken);
    localStorage.setItem('refresh_token', data.refreshToken);
    localStorage.setItem('user_info', JSON.stringify(data.user));
    setToken(data.accessToken);
    setUser(data.user);
  };

  const loginStudent = async (identifier: string, password: string) => {
    const res = await api.post('/auth/student/login', { identifier: identifier.trim(), password });
    handleLoginSuccess(res.data.data);
  };

  const loginAdmin = async (identifier: string, password: string) => {
    const res = await api.post('/auth/admin/login', { identifier: identifier.trim(), password });
    handleLoginSuccess(res.data.data);
  };

  const registerStudent = async (payload: StudentRegisterInput) => {
    const res = await api.post('/auth/register', payload);
    handleLoginSuccess(res.data.data);
  };

  const loginWithGoogle = async (payload: {
    idToken: string;
    phone?: string;
    college?: string;
    courseId?: number;
  }): Promise<GoogleAuthResult> => {
    const res = await api.post('/auth/google', payload);
    const data = res.data?.data;
    if (data && !data.needsOnboarding && data.auth) {
      handleLoginSuccess(data.auth);
      return { needsOnboarding: false };
    }
    return {
      needsOnboarding: true,
      email: data?.email,
      fullName: data?.fullName,
      avatarUrl: data?.avatarUrl,
    };
  };

  const logout = () => {
    clearApiCache();
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_info');
    setToken(null);
    setUser(null);
  };

  const updateUser = (updated: Partial<User>) => {
    if (!user) return;
    const newUser = { ...user, ...updated };
    setUser(newUser);
    localStorage.setItem('user_info', JSON.stringify(newUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        loginStudent,
        loginAdmin,
        registerStudent,
        loginWithGoogle,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
