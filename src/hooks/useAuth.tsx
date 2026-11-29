'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { trackIdentifyUser, trackResetUser } from '@/lib/analytics';

export interface UserProfile {
  uid: string;
  name?: string;
  email?: string;
  role?: string;
  university?: string;
  branch?: string;
  studyingYear?: string;
  isFoundingMember?: boolean;
  adFree?: boolean;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

interface AuthContextType {
  user: User | null;
  userData: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithGoogle: () => Promise<User>;
  signUp: (email: string, password: string, name: string) => Promise<User>;
  signOut: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
  signIn: async () => {
    throw new Error('Auth context not initialized');
  },
  signInWithGoogle: async () => {
    throw new Error('Auth context not initialized');
  },
  signUp: async () => {
    throw new Error('Auth context not initialized');
  },
  signOut: async () => {
    throw new Error('Auth context not initialized');
  },
  refreshUserData: async () => {
    throw new Error('Auth context not initialized');
  },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (uid: string) => {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const profile = snap.data() as UserProfile;
        setUserData(profile);
        try {
          if (profile.adFree) {
            localStorage.setItem('lb_ad_free', '1');
          } else {
            localStorage.removeItem('lb_ad_free');
          }
        } catch {}
      } else {
        setUserData(null);
        try { localStorage.removeItem('lb_ad_free'); } catch {}
      }
    } catch (err) {
      console.error('Error fetching user profile:', err);
      setUserData(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        document.cookie = 'lb_auth=1; path=/; max-age=31536000; SameSite=Lax';
        try { localStorage.setItem('lb_auth', '1'); } catch {}
        trackIdentifyUser(currentUser.uid, {
          email: currentUser.email,
          name: currentUser.displayName,
        });
        await fetchProfile(currentUser.uid);
      } else {
        document.cookie = 'lb_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
        try {
          localStorage.removeItem('lb_auth');
          localStorage.removeItem('lb_ad_free');
        } catch {}
        trackResetUser();
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshUserData = async () => {
    if (auth.currentUser) {
      await fetchProfile(auth.currentUser.uid);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      document.cookie = 'lb_auth=1; path=/; max-age=31536000; SameSite=Lax';
      try { localStorage.setItem('lb_auth', '1'); } catch {}
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const signUp = async (email: string, password: string, name: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      document.cookie = 'lb_auth=1; path=/; max-age=31536000; SameSite=Lax';
      try { localStorage.setItem('lb_auth', '1'); } catch {}
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    try {
      document.cookie = 'lb_auth=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax';
      try {
        localStorage.removeItem('lb_auth');
        localStorage.removeItem('lb_ad_free');
      } catch {}
      trackResetUser();
      await firebaseSignOut(auth);
      setUserData(null);
    } catch (error) {
      throw error;
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      document.cookie = 'lb_auth=1; path=/; max-age=31536000; SameSite=Lax';
      try { localStorage.setItem('lb_auth', '1'); } catch {}
      return userCredential.user;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    userData,
    loading,
    signIn,
    signInWithGoogle,
    signUp,
    signOut,
    refreshUserData,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
} 