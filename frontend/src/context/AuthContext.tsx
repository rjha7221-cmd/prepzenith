'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: string;
  streakCount: number;
  xpPoints: number;
  coins: number;
  level: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string, otp: string) => Promise<void>;
  sendOtp: (email: string, type?: string) => Promise<string>;
  loginWithOtp: (email: string, otp: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
  loginWithSocial: (email: string, fullName: string, provider: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  isProfileOpen: boolean;
  setIsProfileOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data);
        } catch (error) {
          console.error("Token validation failed, logging out", error);
          logout();
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);
      setLoading(false);
      router.push('/dashboard');
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  };

  const signup = async (email: string, password: string, fullName: string, otp: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/signup', { email, password, fullName, otp });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);
      setLoading(false);
      router.push('/dashboard');
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  };

  const sendOtp = async (email: string, type?: string): Promise<string> => {
    try {
      const response = await api.post('/auth/send-otp', { email, type });
      return response.data.message;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to send OTP');
    }
  };

  const loginWithOtp = async (email: string, otp: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/verify-otp', { email, otp });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);
      setLoading(false);
      router.push('/dashboard');
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.response?.data?.message || 'OTP verification failed');
    }
  };

  const loginWithSocial = async (email: string, fullName: string, provider: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/social-login', { email, fullName, provider });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);
      setLoading(false);
      
      const onboarded = localStorage.getItem('interviewai_onboarded');
      if (onboarded === 'true') {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.response?.data?.message || 'Social login failed');
    }
  };

  const loginWithGoogle = async (idToken: string) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/google-login', { idToken });
      const { token, user: userData } = response.data;
      localStorage.setItem('token', token);
      setUser(userData);
      setLoading(false);
      
      const onboarded = localStorage.getItem('interviewai_onboarded');
      if (onboarded === 'true') {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    } catch (error: any) {
      setLoading(false);
      throw new Error(error.response?.data?.message || 'Google login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setLoading(false);
    router.push('/login');
  };

  const refreshProfile = async () => {
    try {
      const response = await api.get('/auth/profile');
      setUser(response.data);
    } catch (error) {
      console.error("Error refreshing profile:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, sendOtp, loginWithOtp, logout, refreshProfile, loginWithSocial, loginWithGoogle, isProfileOpen, setIsProfileOpen }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
