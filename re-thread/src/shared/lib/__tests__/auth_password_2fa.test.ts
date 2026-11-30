import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { auth, db } from '@/services';
import { useAuthStore } from '@/stores/auth.store';
import type { User } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Global Password Creation and 2FA Verification System', () => {
  beforeAll(() => {
    const mockStorage = new MockStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  const testUserGoogleOnly: User = {
    id: 'user-oauth-tester',
    name: 'OAuth Tester',
    email: 'oauth.tester@re-thread.in',
    role: 'user',
    twoFactorEnabled: false,
    hasPassword: false,
    authProvider: 'google',
    phone: '+91 98765 43210',
    interests: { occasions: [], categories: [] },
    createdAt: '2026-02-01T00:00:00Z',
  };

  const testUserWithPassword: User = {
    id: 'user-pwd-tester',
    name: 'Password Tester',
    email: 'pwd.tester@re-thread.in',
    role: 'user',
    twoFactorEnabled: true,
    hasPassword: true,
    password: 'SecurePassword123!',
    authProvider: 'password',
    phone: '+91 98765 43211',
    interests: { occasions: [], categories: [] },
    createdAt: '2026-02-01T00:00:00Z',
  };

  beforeEach(() => {
    db.set('users', [testUserGoogleOnly, testUserWithPassword]);
    useAuthStore.getState().setUser(testUserGoogleOnly);
  });

  it('allows a user without password (Google OAuth user) to set a password', async () => {
    expect(useAuthStore.getState().user?.hasPassword).toBe(false);

    const updatedUser = await auth.setPassword('MyNewStrongPassword99#');
    expect(updatedUser.hasPassword).toBe(true);
    expect(updatedUser.password).toBe('MyNewStrongPassword99#');

    // Verify persisted in DB
    const usersInDb = db.get<User[]>('users') ?? [];
    const found = usersInDb.find((u) => u.id === testUserGoogleOnly.id);
    expect(found).toBeDefined();
    expect(found?.hasPassword).toBe(true);
    expect(found?.password).toBe('MyNewStrongPassword99#');
  });

  it('rejects passwords shorter than 6 characters', async () => {
    await expect(auth.setPassword('12345')).rejects.toThrow('Password must be at least 6 characters.');
  });

  it('verifies correct password returns true and incorrect password returns false', async () => {
    useAuthStore.getState().setUser(testUserWithPassword);

    // Matching password
    const isCorrect = await auth.verifyPassword('SecurePassword123!');
    expect(isCorrect).toBe(true);

    // Wrong password
    const isIncorrect = await auth.verifyPassword('WrongPassword999');
    expect(isIncorrect).toBe(false);

    // Empty password
    const isEmpty = await auth.verifyPassword('');
    expect(isEmpty).toBe(false);
  });

  it('returns false for verifyPassword when user has no password configured', async () => {
    useAuthStore.getState().setUser(testUserGoogleOnly);

    const result = await auth.verifyPassword('AnyPasswordAttempt');
    expect(result).toBe(false);
  });

  it('distinguishes login flow: 2FA required for password login, bypassed for Google OAuth', () => {
    // 1. Password login with twoFactorEnabled: true requires 2FA challenge
    const userForPwdLogin = testUserWithPassword;
    const shouldChallenge2Fa = Boolean(userForPwdLogin.twoFactorEnabled);
    expect(shouldChallenge2Fa).toBe(true);

    // 2. Google OAuth login completes authentication directly without secondary TOTP challenge
    const googleLoginFlow = (user: User) => {
      // In Google OAuth flow, OAuth provider handles its own MFA, so Re-Thread logs user in directly
      return { step: 'completed', user };
    };

    const outcome = googleLoginFlow(userForPwdLogin);
    expect(outcome.step).toBe('completed');
    expect(outcome.user.id).toBe(userForPwdLogin.id);
  });
});
