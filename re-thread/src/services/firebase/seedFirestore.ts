import { doc, setDoc, getDocs, collection } from 'firebase/firestore';
import { firestore } from './config';
import { INITIAL_ARTICLES } from '../mock/seed/articles.seed';
import { db } from '../mock/db';
import type { User, Listing } from '@/shared/types';
import { log } from '@/shared/lib/logger';

export async function seedFirestoreIfEmpty(): Promise<boolean> {
  try {
    const listingsCol = collection(firestore, 'listings');
    const snap = await getDocs(listingsCol);

    if (!snap.empty) {
      log.info('firebase', 'Firestore already has data; skipping initial seed.');
      return false;
    }

    log.info('firebase', 'Firestore is empty, seeding catalog and demo users...');

    // 1. Seed Listings
    const listings = (db.get<Listing[]>('listings') ?? INITIAL_ARTICLES) as unknown as Listing[];
    for (const item of listings) {
      if (item && item.id) {
        await setDoc(doc(firestore, 'listings', item.id), item);
      }
    }

    // 2. Seed Users
    const users = db.get<User[]>('users') ?? [];
    for (const u of users) {
      await setDoc(doc(firestore, 'users', u.id), u);
    }

    log.info('firebase', `Seeded ${listings.length} listings and ${users.length} users to Cloud Firestore.`);
    return true;
  } catch (err) {
    log.warn('firebase', 'Could not seed Firestore (check network / security rules)', err);
    return false;
  }
}
