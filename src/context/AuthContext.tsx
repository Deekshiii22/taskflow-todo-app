import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  User as FirebaseUser,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  isFirebaseConfigured,
} from '../services/firebase';
import {
  ensureUserProfileAndDefaults,
  updateUserProfileRecord,
} from '../services/userService';
import { UserProfile } from '../types/user';

interface AuthContextValue {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  signInWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  registerWithEmail: (fullName: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserName: (displayName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function formatAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication -> Sign-in method). Please enable it there or use Google Sign-In.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const pendingDisplayNameRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const preferredName = pendingDisplayNameRef.current;
          pendingDisplayNameRef.current = undefined;
          const userProfile = await ensureUserProfileAndDefaults(firebaseUser, preferredName);
          setProfile(userProfile);
        } catch (err) {
          console.error('Failed to initialize user profile:', err);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (
    email: string,
    password: string,
    rememberMe = true
  ) => {
    if (!auth) throw new Error('Firebase is not configured.');
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const userProfile = await ensureUserProfileAndDefaults(cred.user);
    setProfile(userProfile);
  };

  const registerWithEmail = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    if (!auth) throw new Error('Firebase is not configured.');
    const trimmedName = fullName.trim();
    pendingDisplayNameRef.current = trimmedName;
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: trimmedName });
    const userProfile = await ensureUserProfileAndDefaults(cred.user, trimmedName);
    setProfile(userProfile);
  };

  const signInWithGoogle = async () => {
    if (!auth || !googleProvider) throw new Error('Firebase is not configured.');
    const cred = await signInWithPopup(auth, googleProvider);
    const userProfile = await ensureUserProfileAndDefaults(cred.user);
    setProfile(userProfile);
  };

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase is not configured.');
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  const updateUserName = async (displayName: string) => {
    if (!auth?.currentUser) throw new Error('No authenticated user.');
    const trimmed = displayName.trim();
    if (!trimmed) throw new Error('Name cannot be empty.');
    await updateProfile(auth.currentUser, { displayName: trimmed });
    await updateUserProfileRecord(auth.currentUser.uid, { displayName: trimmed });
    setProfile((prev) =>
      prev ? { ...prev, displayName: trimmed, updatedAt: new Date() } : prev
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isConfigured: isFirebaseConfigured,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        resetPassword,
        logout,
        updateUserName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
