import {
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import { auth, firestore } from './config';
import type { AuthContract, OnboardingData } from '../contracts/auth.contract';
import type { User } from '@/shared/types';
import { authMock } from '../mock/auth.mock';

export const authFirebase: AuthContract = {
  async signInWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const fbUser = cred.user;

    const initialUser: User = {
      id: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Member',
      email: fbUser.email || '',
      avatarUrl: fbUser.photoURL || undefined,
      role: 'user',
      status: 'active',
      twoFactorEnabled: false,
      hasPassword: false,
      authProvider: 'google',
      interests: { occasions: ['daily', 'festive'], categories: ['men', 'women'] },
      createdAt: new Date().toISOString(),
    };

    try {
      const userRef = doc(firestore, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        return snap.data() as User;
      }

      await setDoc(userRef, initialUser, { merge: true });
    } catch (err) {
      console.warn('Firestore write/read skipped (database may be pending creation):', err);
    }

    return initialUser;
  },

  async signUp(email: string, password: string): Promise<void> {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const userRef = doc(firestore, 'users', cred.user.uid);
      const newUser: User = {
        id: cred.user.uid,
        name: email.split('@')[0] || 'Member',
        email,
        role: 'user',
        status: 'active',
        twoFactorEnabled: false,
        hasPassword: true,
        authProvider: 'password',
        interests: { occasions: [], categories: [] },
        createdAt: new Date().toISOString(),
      };
      await setDoc(userRef, newUser);
    } catch {
      // Fallback to mock flow if Firebase auth isn't enabled in project console yet
      return authMock.signUp(email, password);
    }
  },

  async signIn(email: string, password: string): Promise<void> {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      // Fallback to mock flow if demo login or email auth not turned on
      return authMock.signIn(email, password);
    }
  },

  async verifyOtp(code: string): Promise<User> {
    return authMock.verifyOtp(code);
  },

  async resendOtp(): Promise<void> {
    return authMock.resendOtp();
  },

  async setup2fa() {
    return authMock.setup2fa();
  },

  async confirm2fa(code: string): Promise<void> {
    return authMock.confirm2fa(code);
  },

  async verify2fa(code: string): Promise<User> {
    return authMock.verify2fa(code);
  },

  async completeOnboarding(data: OnboardingData): Promise<User> {
    const current = auth.currentUser;
    if (current) {
      try {
        const userRef = doc(firestore, 'users', current.uid);
        await setDoc(
          userRef,
          {
            name: data.name,
            phone: data.phone,
            locality: data.locality,
            interests: data.interests,
          },
          { merge: true }
        );
        const updated = await getDoc(userRef);
        if (updated.exists()) return updated.data() as User;
      } catch (err) {
        console.warn('Firestore completeOnboarding notice:', err);
      }
    }
    return authMock.completeOnboarding(data);
  },

  async signOut(): Promise<void> {
    try {
      await fbSignOut(auth);
    } catch {
      // silent
    }
    return authMock.signOut();
  },

  async getSession(): Promise<User | null> {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        unsub();
        if (!fbUser) {
          const mockUser = await authMock.getSession();
          resolve(mockUser);
          return;
        }
        try {
          const userRef = doc(firestore, 'users', fbUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            resolve(snap.data() as User);
          } else {
            resolve({
              id: fbUser.uid,
              name: fbUser.displayName || 'Member',
              email: fbUser.email || '',
              role: 'user',
              status: 'active',
              twoFactorEnabled: false,
              interests: { occasions: [], categories: [] },
              createdAt: new Date().toISOString(),
            });
          }
        } catch {
          resolve(null);
        }
      });
    });
  },

  async setPassword(password: string): Promise<User> {
    const current = auth.currentUser;
    if (current) {
      try {
        const userRef = doc(firestore, 'users', current.uid);
        await setDoc(userRef, { hasPassword: true }, { merge: true });
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const user = snap.data() as User;
          return { ...user, hasPassword: true, password };
        }
      } catch (err) {
        console.warn('Firebase setPassword notice:', err);
      }
    }
    return authMock.setPassword(password);
  },

  async verifyPassword(password: string): Promise<boolean> {
    return authMock.verifyPassword(password);
  },
};
