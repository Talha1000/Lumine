'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setAuthToken } from '../lib/api';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: string;
  preferred_language: string;
  preferred_theme: string;
  is_active: boolean;
}

export interface UserSubscriptionInfo {
  plan_id: string;
  status: string;
  credits_remaining: number;
  current_period_start: string;
  current_period_end: string;
  plan: {
    id: string;
    name: string;
    monthly_price_usd: number;
    monthly_credits: number;
    max_projects: number;
    allowed_export_formats: string[];
    features: string[];
  };
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  subscription: UserSubscriptionInfo | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
  refreshSubscription: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  subscription: null,
  login: async () => {},
  logout: () => {},
  refreshSubscription: async () => {},
  isLoading: true,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<UserSubscriptionInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setSubscription(null);
    setAuthToken(null);
  }, []);

  const fetchSubscription = useCallback(async () => {
    try {
      const subData = await api.get<UserSubscriptionInfo>('/api/v1/billing/subscription');
      setSubscription(subData);
    } catch {
      // Ignore background error
    }
  }, []);

  const fetchProfile = useCallback(async () => {
    try {
      const data = await api.get<UserProfile>('/api/v1/auth/me');
      setUser(data);
      await fetchSubscription();
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [fetchSubscription, logout]);

  useEffect(() => {
    const savedToken = localStorage.getItem('lumine_jwt');
    if (savedToken) {
      setToken(savedToken);
      fetchProfile();
    } else {
      setIsLoading(false);
    }

    const handleSessionExpired = () => {
      logout();
    };

    window.addEventListener('lumine:session_expired', handleSessionExpired);
    return () => {
      window.removeEventListener('lumine:session_expired', handleSessionExpired);
    };
  }, [fetchProfile, logout]);

  const login = async (jwtToken: string) => {
    setToken(jwtToken);
    setAuthToken(jwtToken);
    await fetchProfile();
  };

  const refreshSubscription = async () => {
    if (token) {
      await fetchSubscription();
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, subscription, login, logout, refreshSubscription, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
