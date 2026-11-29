'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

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

  const fetchProfile = async (jwtToken: string) => {
    try {
      const res = await fetch('/api/v1/auth/me', {
        headers: { Authorization: `Bearer ${jwtToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        await fetchSubscription(jwtToken);
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const fetchSubscription = async (jwtToken: string) => {
    try {
      const res = await fetch('/api/v1/billing/subscription', {
        headers: { Authorization: `Bearer ${jwtToken}` }
      });
      if (res.ok) {
        const subData = await res.json();
        setSubscription(subData);
      }
    } catch {
      // Ignore background error
    }
  };

  useEffect(() => {
    const savedToken = localStorage.getItem('lumine_jwt');
    if (savedToken) {
      setToken(savedToken);
      fetchProfile(savedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  const login = async (jwtToken: string) => {
    setToken(jwtToken);
    localStorage.setItem('lumine_jwt', jwtToken);
    await fetchProfile(jwtToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setSubscription(null);
    localStorage.removeItem('lumine_jwt');
  };

  const refreshSubscription = async () => {
    if (token) {
      await fetchSubscription(token);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, subscription, login, logout, refreshSubscription, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
