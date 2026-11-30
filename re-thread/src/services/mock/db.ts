import { log } from '@/shared/lib/logger';
import { seedAll } from './seed';
import { autoInjectRefreshDrop } from '../catalog/inventoryEngine';

const NS = 'db';
const SEEDED_KEY = 'rt:seeded_v10_category_synced_photos';

/**
 * LocalStorage-backed in-memory database for mock services.
 * All data is stored under namespaced keys with the `rt:` prefix.
 */
export const db = {
  get<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(`rt:${key}`);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      log.error(NS, `get(${key}) failed`, err);
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(`rt:${key}`, JSON.stringify(value));
    } catch (err) {
      log.error(NS, `set(${key}) failed`, err);
    }
  },

  remove(key: string): void {
    try {
      localStorage.removeItem(`rt:${key}`);
    } catch (err) {
      log.error(NS, `remove(${key}) failed`, err);
    }
  },

  reset(preserveUserContent = true): void {
    try {
      let savedUserListings: any[] = [];
      let savedUsers: any[] = [];
      let savedSession: any = null;
      let savedDeleted: string[] = [];

      if (preserveUserContent) {
        savedDeleted = db.get<string[]>('deleted_listings') ?? [];
        const currentListings = db.get<any[]>('listings') ?? [];
        savedUserListings = currentListings.filter((l) =>
          !savedDeleted.includes(l.id) && (
            Boolean(l.isUserCreated) ||
            l.images?.some((img: string) => img.includes('cloudinary.com') || img.startsWith('blob:') || img.startsWith('data:')) ||
            (l.sellerId && !['seller-kavya', 'seller-priya', 'seller-rahul', 'seller-ananya', 'seller-rohan', 'seller-thread-co', 'seller-heritage-silk', 'seller-tuxedo-house', 'seller-festive-closet'].includes(l.sellerId) && !l.sellerId.endsWith('-boutique'))
          )
        );
        const currentUsers = db.get<any[]>('users') ?? [];
        savedUsers = currentUsers.filter((u) => u.id !== 'user-aarav' && u.id !== 'user-kavya' && u.id !== 'user-admin');
        savedSession = db.get('session');
      }

      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k?.startsWith('rt:')) keysToRemove.push(k);
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
      log.info(NS, 'db reset, re-seeding with updated catalog');
      seedAll();

      if (preserveUserContent) {
        if (savedUserListings.length > 0) {
          const freshListings = db.get<any[]>('listings') ?? [];
          db.set('listings', [...savedUserListings, ...freshListings]);
        }
        if (savedUsers.length > 0) {
          const freshUsers = db.get<any[]>('users') ?? [];
          db.set('users', [...savedUsers, ...freshUsers]);
        }
        if (savedSession) {
          db.set('session', savedSession);
        }
        if (savedDeleted.length > 0) {
          db.set('deleted_listings', savedDeleted);
          const all = db.get<any[]>('listings') ?? [];
          db.set('listings', all.filter((l) => !savedDeleted.includes(l.id)));
        }
      }

      localStorage.setItem(SEEDED_KEY, 'true');
    } catch (err) {
      log.error(NS, 'reset failed', err);
    }
  },

  isSeeded(): boolean {
    return localStorage.getItem(SEEDED_KEY) === 'true';
  },

  markSeeded(): void {
    localStorage.setItem(SEEDED_KEY, 'true');
  },
};

export function initDb(): void {
  if (!db.isSeeded()) {
    log.info(NS, 'New seed version detected – re-seeding database');
    db.reset(true);
  } else {
    log.debug(NS, 'Database already seeded');
  }

  // On every browser boot / refresh: inject 1 unique fresh arrival at the top for demo dynamism
  try {
    autoInjectRefreshDrop();
  } catch (err) {
    log.warn(NS, 'Refresh drop generation warning', err);
  }
}
