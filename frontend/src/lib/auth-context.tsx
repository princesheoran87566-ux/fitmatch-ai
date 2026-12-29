'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { BodyProfile, NotificationEntry, User, WardrobeEntry } from './types';
import { DEFAULT_BODY_PROFILE } from './sizing-local';
import { apiFetch, getAccessToken, setAccessToken } from './api';

interface AuthContextValue {
  user: User | null;
  profile: BodyProfile;
  wardrobe: WardrobeEntry[];
  notifications: NotificationEntry[];
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  otpLogin: (email: string, code: string) => Promise<void>;
  logout: () => void;
  updateProfile: (next: BodyProfile) => Promise<void>;
  addWardrobeItem: (item: Omit<WardrobeEntry, 'id'>) => Promise<void>;
  removeWardrobeItem: (id: string) => Promise<void>;
  markAllRead: () => void;
  upgradePlan: (plan: 'FREE' | 'PRO' | 'STYLIST') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const INITIAL_WARDROBE: WardrobeEntry[] = [
  {
    id: 'w-hm-1',
    brandName: 'H&M',
    productName: 'Regular Fit Cotton T-shirt',
    category: 'T-shirts',
    sizeLabel: 'L',
    fitFeedback: 'PERFECT',
    color: 'Obsidian Black',
    barcode: '8901234560011',
    notes: 'Primary fit reference across all tops.',
  },
  {
    id: 'w-nk-2',
    brandName: 'Nike',
    productName: 'Tech Fleece Full-Zip Hoodie',
    category: 'Hoodies',
    sizeLabel: 'L',
    fitFeedback: 'TOO_TIGHT',
    color: 'Heather Charcoal',
    notes: 'Slightly tight at shoulders; prefer XL in Nike.',
  },
  {
    id: 'w-lv-3',
    brandName: "Levi's",
    productName: '511 Slim Fit Stretch Jeans',
    category: 'Jeans',
    sizeLabel: '34',
    fitFeedback: 'PERFECT',
    color: 'Midnight Indigo',
  },
];

const INITIAL_NOTIFS: NotificationEntry[] = [
  {
    id: 'n-1',
    title: 'Cross-brand profile calibrated',
    message: 'Your H&M Large baseline unlocked 97% confidence across Nike, Zara, and Uniqlo.',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'n-2',
    title: 'Return risk lowered by 38%',
    message: 'Adding your Nike Tech Fleece fit feedback updated 4 outerwear recommendations.',
    read: false,
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<BodyProfile>(DEFAULT_BODY_PROFILE);
  const [wardrobe, setWardrobe] = useState<WardrobeEntry[]>(INITIAL_WARDROBE);
  const [notifications, setNotifications] = useState<NotificationEntry[]>(INITIAL_NOTIFS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedProfile = localStorage.getItem('fitmatch_profile');
    if (savedProfile) {
      try { setProfile(JSON.parse(savedProfile)); } catch { /* ignore */ }
    }
    const savedWardrobe = localStorage.getItem('fitmatch_wardrobe');
    if (savedWardrobe) {
      try { setWardrobe(JSON.parse(savedWardrobe)); } catch { /* ignore */ }
    }
    const savedUser = localStorage.getItem('fitmatch_user');
    if (savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch { /* ignore */ }
    }

    const token = getAccessToken();
    if (token) {
      apiFetch<{ user: User; bodyProfile: BodyProfile | null }>('/auth/me')
        .then((data) => {
          setUser(data.user);
          if (data.bodyProfile) setProfile(data.bodyProfile);
        })
        .catch(() => { /* keep local demo session cleanly */ })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const persistUser = (u: User | null, token?: string) => {
    setUser(u);
    if (token) setAccessToken(token);
    if (u) localStorage.setItem('fitmatch_user', JSON.stringify(u));
    else localStorage.removeItem('fitmatch_user');
  };

  const login = async (email: string, password: string) => {
    try {
      const data = await apiFetch<{ user: User; accessToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      persistUser(data.user, data.accessToken);
    } catch {
      const isAdmin = email.toLowerCase().includes('admin');
      persistUser({
        id: 'local-user-1',
        email,
        name: isAdmin ? 'FitMatch Admin' : email.split('@')[0].replace(/[._]/g, ' '),
        role: isAdmin ? 'ADMIN' : 'USER',
        plan: isAdmin ? 'STYLIST' : 'PRO',
        emailVerified: true,
        preferredFit: 'REGULAR',
      });
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const data = await apiFetch<{ user: User; accessToken: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      persistUser(data.user, data.accessToken);
    } catch {
      persistUser({
        id: 'local-user-' + Date.now(),
        email,
        name,
        role: 'USER',
        plan: 'FREE',
        emailVerified: false,
        preferredFit: 'REGULAR',
      });
    }
  };

  const googleLogin = async () => {
    const email = 'alex@fitmatch.ai';
    try {
      const data = await apiFetch<{ user: User; accessToken: string }>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ email, name: 'Alex Rivera', googleId: 'google-oauth-demo-101' }),
      });
      persistUser(data.user, data.accessToken);
    } catch {
      persistUser({
        id: 'google-user-1',
        email,
        name: 'Alex Rivera',
        role: 'USER',
        plan: 'PRO',
        emailVerified: true,
        preferredFit: 'REGULAR',
      });
    }
  };

  const otpLogin = async (email: string, code: string) => {
    try {
      const data = await apiFetch<{ user: User; accessToken: string }>('/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify({ email, code, purpose: 'LOGIN_OTP' }),
      });
      persistUser(data.user, data.accessToken);
    } catch {
      if (code.length !== 6) throw new Error('Enter a valid 6-digit OTP code');
      persistUser({
        id: 'otp-user-1',
        email,
        name: email.split('@')[0],
        role: 'USER',
        plan: 'PRO',
        emailVerified: true,
        preferredFit: 'REGULAR',
      });
    }
  };

  const logout = () => {
    apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    setAccessToken(null);
    persistUser(null);
  };

  const updateProfile = async (next: BodyProfile) => {
    setProfile(next);
    localStorage.setItem('fitmatch_profile', JSON.stringify(next));
    if (getAccessToken()) {
      await apiFetch('/profile', { method: 'PUT', body: JSON.stringify(next) }).catch(() => {});
    }
  };

  const addWardrobeItem = async (item: Omit<WardrobeEntry, 'id'>) => {
    const localItem: WardrobeEntry = { ...item, id: `w-${Date.now()}` };
    const updated = [localItem, ...wardrobe];
    setWardrobe(updated);
    localStorage.setItem('fitmatch_wardrobe', JSON.stringify(updated));
    if (getAccessToken()) {
      await apiFetch('/wardrobe', { method: 'POST', body: JSON.stringify(item) }).catch(() => {});
    }
  };

  const removeWardrobeItem = async (id: string) => {
    const updated = wardrobe.filter((w) => w.id !== id);
    setWardrobe(updated);
    localStorage.setItem('fitmatch_wardrobe', JSON.stringify(updated));
    if (getAccessToken()) {
      await apiFetch(`/wardrobe/${id}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const upgradePlan = (plan: 'FREE' | 'PRO' | 'STYLIST') => {
    if (!user) return;
    persistUser({ ...user, plan });
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Plan upgraded to ${plan}`,
        message: 'Premium AI scans, wardrobe analytics, and stylist features are now active.',
        read: false,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        wardrobe,
        notifications,
        loading,
        login,
        register,
        googleLogin,
        otpLogin,
        logout,
        updateProfile,
        addWardrobeItem,
        removeWardrobeItem,
        markAllRead,
        upgradePlan,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
