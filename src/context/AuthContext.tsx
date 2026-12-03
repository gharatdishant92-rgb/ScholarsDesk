import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider, testConnection } from '../lib/firebase';
import { getOrCreateAdminSettings } from '../services/settingsService';
import { AdminSettings } from '../types/student';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  settings: AdminSettings | null;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const loadSettings = useCallback(async (currentUser: User) => {
    try {
      const profile = await getOrCreateAdminSettings(
        currentUser.uid,
        currentUser.email || 'admin@campus.edu',
        currentUser.displayName || 'Administrator'
      );
      setSettings(profile);
    } catch (err) {
      console.error('Failed to load admin settings:', err);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        await loadSettings(nextUser);
      } else {
        setSettings(null);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, [loadSettings]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing authentication.');
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to sign in with Google.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setSettings(null);
  }, []);

  const refreshSettings = useCallback(async () => {
    if (user) {
      await loadSettings(user);
    }
  }, [user, loadSettings]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        settings,
        authError,
        signingIn,
        signInWithGoogle,
        logout,
        refreshSettings,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
