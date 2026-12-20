import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { ADMIN_EMAIL, UserProfile } from '../types';
import { auth, checkAdminMembership, googleProvider, syncUserProfile } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  authLoading: boolean;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  loginWithGoogle: () => Promise<User | null>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateLocalProfile: (partial: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const resolveUserState = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }

    // Check bootstrapped admin email or /admins/{uid} before flipping user state
    const isBootstrappedAdmin =
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      firebaseUser.emailVerified === true;
    const resolvedAdmin = isBootstrappedAdmin
      ? true
      : await checkAdminMembership(firebaseUser.uid);

    setUser(firebaseUser);
    setIsAdmin(resolvedAdmin);

    try {
      const synced = await syncUserProfile(
        firebaseUser.uid,
        firebaseUser.displayName || 'Mahasiswa StudyKit',
        firebaseUser.email || ''
      );
      setProfile(synced);
    } catch {
      setProfile({
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'Mahasiswa StudyKit',
        email: firebaseUser.email || '',
        whatsapp: '',
        role: 'customer',
      });
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      void resolveUserState(firebaseUser);
    });
    return unsubscribe;
  }, [resolveUserState]);

  const openAuthModal = useCallback((mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const loginWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await resolveUserState(result.user);
      setAuthModalOpen(false);
      return result.user;
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Gagal masuk dengan Google.';
      if (!msg.includes('popup-closed-by-user')) {
        throw error;
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [resolveUserState]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await resolveUserState(auth.currentUser);
    }
  }, [resolveUserState]);

  const updateLocalProfile = useCallback((partial: Partial<UserProfile>) => {
    setProfile((prev) => (prev ? { ...prev, ...partial } : prev));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        authLoading,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginWithGoogle,
        logout,
        refreshProfile,
        updateLocalProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
