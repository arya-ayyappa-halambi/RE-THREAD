import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/shared/types';
import { db } from '@/services/mock/db';

interface AuthState {
  user: User | null;
  setUser: (user: User | null) => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => {
        set({ user });
        if (user) {
          db.set('session', user.id);
        } else {
          db.remove('session');
        }
      },
      isAuthenticated: () => get().user !== null,
    }),
    { name: 'rt:auth', version: 1 }
  )
);

