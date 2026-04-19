// Authentication Context & Provider
// Simulates OAuth login with Google, Facebook, Microsoft providers.
// In production, this would use Firebase Auth, Auth0, or similar.

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { AuthProvider, type User, DEFAULT_RATING } from '../types/user';
import { saveToStorage, loadFromStorage, removeFromStorage, STORAGE_KEYS } from './storage';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (provider: AuthProvider, displayName?: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
});

// Generate a pseudo-random avatar color from user ID
function generateAvatar(id: string): string {
  const colors = ['#E74C3C', '#3498DB', '#2ECC71', '#9B59B6', '#F39C12', '#1ABC9C', '#E67E22', '#2C3E50'];
  let hash = 0;
  for (const ch of id) hash = ((hash << 5) - hash + ch.charCodeAt(0)) | 0;
  return colors[Math.abs(hash) % colors.length];
}

function generateUserId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Simulated provider profile data
const PROVIDER_PROFILES: Record<AuthProvider, { namePrefix: string; domain: string }> = {
  [AuthProvider.Google]: { namePrefix: 'G', domain: 'gmail.com' },
  [AuthProvider.Facebook]: { namePrefix: 'F', domain: 'facebook.com' },
  [AuthProvider.Microsoft]: { namePrefix: 'M', domain: 'outlook.com' },
  [AuthProvider.Guest]: { namePrefix: 'Guest', domain: 'guest.local' },
};

export function AuthProviderComponent({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  // Load saved user on mount
  useEffect(() => {
    const saved = loadFromStorage<User>(STORAGE_KEYS.USER);
    if (saved) setUser(saved);
  }, []);

  const login = useCallback((provider: AuthProvider, displayName?: string) => {
    const id = generateUserId();
    const profile = PROVIDER_PROFILES[provider];
    const name = displayName || `${profile.namePrefix}Player${Math.floor(Math.random() * 9999)}`;

    const newUser: User = {
      id,
      displayName: name,
      email: `${name.toLowerCase().replace(/\s/g, '.')}@${profile.domain}`,
      avatar: generateAvatar(id),
      provider,
      createdAt: new Date().toISOString(),
      rating: DEFAULT_RATING,
      matchesPlayed: 0,
      matchesWon: 0,
      matchesLost: 0,
      matchesDrawn: 0,
      peakRating: DEFAULT_RATING,
    };

    setUser(newUser);
    saveToStorage(STORAGE_KEYS.USER, newUser);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    removeFromStorage(STORAGE_KEYS.USER);
  }, []);

  const updateUser = useCallback((updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...updates };
      if (updated.rating > updated.peakRating) {
        updated.peakRating = updated.rating;
      }
      saveToStorage(STORAGE_KEYS.USER, updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext value={{
      user,
      isAuthenticated: user !== null,
      login,
      logout,
      updateUser,
    }}>
      {children}
    </AuthContext>
  );
}

export function useAuth(): AuthContextType {
  return useContext(AuthContext);
}
