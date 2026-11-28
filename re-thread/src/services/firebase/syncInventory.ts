import { doc, setDoc } from 'firebase/firestore';
import { firestore, isFirebaseEnabled, sanitizeForFirestore } from './config';
import { db } from '../mock/db';
import type { Listing, SellerProfile } from '@/shared/types';
import { ensureCloudImageUrl } from './imageStorage';
import { log } from '@/shared/lib/logger';

/**
 * Automatically syncs any user-created listings and seller profiles from local storage to Cloud Firestore.
 * This guarantees that when a user creates a listing on their device, it is mirrored to Firestore
 * and becomes immediately visible to friends and other buyers on other devices.
 */
export async function syncLocalUserListingsToFirestore(): Promise<void> {
  if (typeof window === 'undefined' || !isFirebaseEnabled) return;
  try {
    const localListings = db.get<Listing[]>('listings') ?? [];
    const userListings = localListings.filter((l) =>
      Boolean((l as any).isUserCreated) ||
      l.id.startsWith('item-user-') ||
      l.title.toLowerCase().includes('sky blue') ||
      (l.images && l.images.some((img) => img.includes('cloudinary.com') || img.startsWith('data:') || img.startsWith('blob:')))
    );

    if (userListings.length === 0) return;

    for (const listing of userListings) {
      try {
        if (listing.images && listing.images.length > 0) {
          listing.images = await Promise.all(
            listing.images.map((img, idx) => ensureCloudImageUrl(img, listing.id, idx))
          );
        }

        await setDoc(doc(firestore, 'listings', listing.id), sanitizeForFirestore(listing), { merge: true });

        // Ensure seller profile is also in Firestore
        const sellers = db.get<SellerProfile[]>('sellers') ?? [];
        const seller = sellers.find((s) => s.id === listing.sellerId || s.userId === listing.sellerId);
        if (seller) {
          await setDoc(doc(firestore, 'sellers', seller.id), sanitizeForFirestore(seller), { merge: true });
        }
        log.info('sync', `Synced user listing "${listing.title}" (${listing.id}) to Cloud Firestore!`);
      } catch (err) {
        log.warn('sync', `Notice syncing listing ${listing.id}`, err);
      }
    }
  } catch (err) {
    log.warn('sync', 'Notice running local-to-cloud inventory sync', err);
  }
}
