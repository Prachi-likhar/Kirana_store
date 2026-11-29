import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, getAccessToken, getRefreshToken, setTokens } from '../api/client';
import type { AuthUser, BusinessType, LanguageCode, ShopProfile } from '../api/types';
import i18n from '../i18n';

interface AuthContextValue {
  user: AuthUser | null;
  shop: ShopProfile | null;
  loading: boolean;
  login: (phone: string, pin: string) => Promise<void>;
  registerShop: (input: {
    shopName: string;
    ownerName: string;
    phone: string;
    pin: string;
    businessType: BusinessType;
    language?: LanguageCode;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [shop, setShop] = useState<ShopProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  async function refreshProfile() {
    if (!getAccessToken()) {
      setUser(null);
      setShop(null);
      setLoading(false);
      return;
    }
    try {
      const res = await apiRequest<{ user: AuthUser; shop?: ShopProfile }>('/me');
      setUser(res.data.user);
      setShop(res.data.shop || null);
      if (res.data.user.language) {
        await i18n.changeLanguage(res.data.user.language);
      }
    } catch {
      setTokens(null, null);
      setUser(null);
      setShop(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshProfile();
  }, []);

  async function login(phone: string, pin: string) {
    const res = await apiRequest<{
      user: AuthUser;
      accessToken: string;
      refreshToken: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, pin }),
    });
    setTokens(res.data.accessToken, res.data.refreshToken);
    await refreshProfile();
  }

  async function registerShop(input: {
    shopName: string;
    ownerName: string;
    phone: string;
    pin: string;
    businessType: BusinessType;
    language?: LanguageCode;
  }) {
    const res = await apiRequest<{
      user: AuthUser;
      shop: ShopProfile;
      accessToken: string;
      refreshToken: string;
    }>('/auth/register-shop', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.user);
    setShop(res.data.shop);
  }

  async function logout() {
    const rt = getRefreshToken();
    if (rt) {
      try {
        await apiRequest('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken: rt }) });
      } catch {
        // Ignore logout errors
      }
    }
    setTokens(null, null);
    setUser(null);
    setShop(null);
  }

  return (
    <AuthContext.Provider value={{ user, shop, loading, login, registerShop, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
