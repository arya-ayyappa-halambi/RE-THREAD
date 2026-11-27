import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 're-thread-189b2.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 're-thread-189b2',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 're-thread-189b2.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '192218741577',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:192218741577:web:b252dcc00ad88a540d3898',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-N83VSXL0V2',
};

export const isFirebaseEnabled =
  typeof window !== 'undefined' &&
  import.meta.env.MODE !== 'test' &&
  import.meta.env.VITE_USE_FIREBASE === 'true' &&
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const app = !getApps().length
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);
