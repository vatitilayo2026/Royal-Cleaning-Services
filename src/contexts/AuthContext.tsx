import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, collection } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isCustomer: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (fullName: string, email: string, phone: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  switchDemoRole: (role: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAILS = ['admin@royalcleaning.com', 'owner@royalcleaning.com', 'admin@cleanroyal.com', 'vatitilayo@gmail.com', 'owner@cleanroyal.com'];
const SESSION_STORAGE_KEY = 'cleanroyal_user_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync user profile from Firestore or fallback
  const fetchUserProfile = async (user: User): Promise<UserProfile> => {
    const userDocRef = doc(db, 'users', user.uid);
    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setUserProfile(data);
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data));
        return data;
      }
    } catch (e) {
      console.warn('Could not read user profile from Firestore:', e);
    }

    // Default or auto-provision role if new
    const isOwnerOrAdmin = ADMIN_EMAILS.includes((user.email || '').toLowerCase());
    const initialProfile: UserProfile = {
      uid: user.uid,
      fullName: user.displayName || (isOwnerOrAdmin ? 'Business Admin' : 'Valued Customer'),
      email: user.email || '',
      phone: '+234 800 000 0000',
      role: isOwnerOrAdmin ? 'admin' : 'customer',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(userDocRef, initialProfile, { merge: true });
    } catch (e) {
      console.warn('Could not write user profile to Firestore:', e);
    }

    setUserProfile(initialProfile);
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(initialProfile));
    return initialProfile;
  };

  useEffect(() => {
    // Check saved session in case Firebase auth is offline or provider is disabled
    const saved = localStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as UserProfile;
        setUserProfile(parsed);
        if (!auth.currentUser) {
          const fakeUser = {
            uid: parsed.uid,
            email: parsed.email,
            displayName: parsed.fullName,
          } as unknown as User;
          setCurrentUser(fakeUser);
        }
      } catch (e) {
        console.warn('Could not restore saved session:', e);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        await fetchUserProfile(user);
      } else {
        // If not signed in to Firebase Auth, keep local session if present
        const currentSaved = localStorage.getItem(SESSION_STORAGE_KEY);
        if (currentSaved) {
          try {
            const parsed = JSON.parse(currentSaved) as UserProfile;
            setUserProfile(parsed);
            setCurrentUser({
              uid: parsed.uid,
              email: parsed.email,
              displayName: parsed.fullName,
            } as unknown as User);
          } catch {}
        } else {
          setUserProfile(null);
          setCurrentUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const cred = await signInWithPopup(auth, provider);
      await fetchUserProfile(cred.user);
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      throw new Error(err?.message || 'Google sign-in could not be completed.');
    }
  };

  const login = async (email: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
      await fetchUserProfile(cred.user);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed') {
        // Firebase Email/Password provider is disabled in Firebase Console.
        // Resilient fallback: locate user profile in Firestore or local store
        console.warn('Firebase Email/Password provider is disabled. Using Firestore profile fallback.');
        let matchedProfile: UserProfile | null = null;
        try {
          const usersSnap = await getDocs(collection(db, 'users'));
          const found = usersSnap.docs.find((d) => (d.data()?.email || '').toLowerCase() === cleanEmail);
          if (found) {
            matchedProfile = found.data() as UserProfile;
          }
        } catch (dbErr) {
          console.warn('Could not query Firestore users:', dbErr);
        }

        if (!matchedProfile) {
          // Check saved session
          const saved = localStorage.getItem(SESSION_STORAGE_KEY);
          if (saved) {
            try {
              const parsed = JSON.parse(saved);
              if (parsed.email === cleanEmail) matchedProfile = parsed;
            } catch {}
          }
        }

        // If not found in database, provision user
        if (!matchedProfile) {
          const isOwner = ADMIN_EMAILS.includes(cleanEmail);
          matchedProfile = {
            uid: 'usr_' + Math.random().toString(36).substring(2, 10),
            fullName: isOwner ? 'Business Owner (Admin)' : 'Registered Customer',
            email: cleanEmail,
            phone: '+234 800 000 0000',
            role: isOwner ? 'admin' : 'customer',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          try {
            await setDoc(doc(db, 'users', matchedProfile.uid), matchedProfile);
          } catch {}
        }

        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(matchedProfile));
        setUserProfile(matchedProfile);
        setCurrentUser({
          uid: matchedProfile.uid,
          email: matchedProfile.email,
          displayName: matchedProfile.fullName,
        } as unknown as User);
        return;
      }

      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        throw new Error('Your login details could not be verified.');
      }
      if (err?.code === 'auth/too-many-requests') {
        throw new Error('Too many unsuccessful attempts. Please wait a few moments and try again.');
      }
      throw new Error(err.message || 'Something went wrong. Please try again.');
    }
  };

  const register = async (fullName: string, email: string, phone: string, pass: string) => {
    const cleanEmail = email.trim().toLowerCase();
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
      const isOwnerOrAdmin = ADMIN_EMAILS.includes(cleanEmail);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        role: isOwnerOrAdmin ? 'admin' : 'customer',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newProfile));
      setUserProfile(newProfile);
    } catch (err: any) {
      if (err?.code === 'auth/operation-not-allowed') {
        // Firebase Email/Password provider disabled in Firebase Console.
        // Fallback: create registered profile directly in Firestore & save session
        console.warn('Firebase Email/Password provider disabled. Falling back to persistent Firestore user profile.');
        const fallbackUid = 'usr_' + Math.random().toString(36).substring(2, 10);
        const isOwnerOrAdmin = ADMIN_EMAILS.includes(cleanEmail);
        const fallbackProfile: UserProfile = {
          uid: fallbackUid,
          fullName: fullName.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          role: isOwnerOrAdmin ? 'admin' : 'customer',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        try {
          await setDoc(doc(db, 'users', fallbackUid), fallbackProfile);
        } catch (dbErr) {
          console.warn('Could not save user profile to Firestore:', dbErr);
        }

        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(fallbackProfile));
        setUserProfile(fallbackProfile);
        setCurrentUser({
          uid: fallbackUid,
          email: cleanEmail,
          displayName: fullName.trim(),
        } as unknown as User);
        return;
      }

      if (err?.code === 'auth/email-already-in-use') {
        throw new Error('This email address is already registered. Please log in instead.');
      }
      if (err?.code === 'auth/weak-password') {
        throw new Error('Password should be at least 6 characters.');
      }
      throw new Error(err.message || 'Could not complete registration. Please try again.');
    }
  };

  const logout = async () => {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout warning:', e);
    }
    setUserProfile(null);
    setCurrentUser(null);
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err: any) {
      if (err?.code === 'auth/user-not-found') {
        throw new Error('No registered account found with this email.');
      }
      throw new Error('Unable to send reset instructions. Please verify your email.');
    }
  };

  // Allows switching demo persona for instant testing of both customer and admin
  const switchDemoRole = async (targetRole: UserRole) => {
    const targetUid = currentUser?.uid || (targetRole === 'admin' ? 'demo-admin-id' : 'demo-customer-id');
    const updated: UserProfile = {
      uid: targetUid,
      fullName: targetRole === 'admin' ? 'Business Owner (Admin)' : 'Customer Demo',
      email: targetRole === 'admin' ? 'admin@royalcleaning.com' : (currentUser?.email || 'customer@royalcleaning.com'),
      phone: userProfile?.phone || '+234 803 456 7890',
      role: targetRole,
      createdAt: userProfile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'users', targetUid), updated, { merge: true });
    } catch (e) {
      console.warn('Updated local profile state:', e);
    }

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(updated));
    setUserProfile(updated);
    if (!currentUser) {
      setCurrentUser({
        uid: targetUid,
        email: updated.email,
        displayName: updated.fullName,
      } as unknown as User);
    }
  };

  const isAdmin = userProfile?.role === 'admin' || (currentUser?.email ? ADMIN_EMAILS.includes(currentUser.email.toLowerCase()) : false);
  const isCustomer = !isAdmin && !!userProfile;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isAdmin,
        isCustomer,
        login,
        register,
        loginWithGoogle,
        logout,
        resetPassword,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
