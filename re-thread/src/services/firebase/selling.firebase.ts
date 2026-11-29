import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { firestore, sanitizeForFirestore } from './config';
import type { SellingContract, ListingDraftData } from '../contracts/selling.contract';
import type { Listing, SellerProfile } from '@/shared/types';
import { sellingMock } from '../mock/selling.mock';
import { db } from '../mock/db';
import { ensureCloudImageUrl } from './imageStorage';
import { log } from '@/shared/lib/logger';

export const sellingFirebase: SellingContract = {
  async saveDraft(data: ListingDraftData): Promise<Listing> {
    return sellingMock.saveDraft(data);
  },

  async createListing(data: ListingDraftData): Promise<Listing> {
    const listing = await sellingMock.createListing(data);
    try {
      // 1. Ensure all images are hosted on public cloud URLs (Cloudinary / Firebase Storage)
      if (listing.images && listing.images.length > 0) {
        listing.images = await Promise.all(
          listing.images.map((img, idx) => ensureCloudImageUrl(img, listing.id, idx))
        );
      }

      // 2. Mirror seller profile to Cloud Firestore so buyers on other devices see boutique details
      const sellers = db.get<SellerProfile[]>('sellers') ?? [];
      const seller = sellers.find((s) => s.id === listing.sellerId || s.userId === listing.sellerId);
      if (seller) {
        await setDoc(doc(firestore, 'sellers', seller.id), sanitizeForFirestore(seller), { merge: true });
      }

      // 3. Mirror clean listing to Cloud Firestore
      await setDoc(doc(firestore, 'listings', listing.id), sanitizeForFirestore(listing));

      // 4. Update in local db as well with cloud URLs
      const localListings = db.get<Listing[]>('listings') ?? [];
      const idx = localListings.findIndex((l) => l.id === listing.id);
      if (idx !== -1) {
        localListings[idx] = listing;
        db.set('listings', localListings);
      }

      log.info('sellingFirebase', `✨ Successfully published listing ${listing.id} (${listing.code}) to Cloud Firestore!`);
    } catch (err) {
      log.error('sellingFirebase', 'Failed to mirror listing to Cloud Firestore', err);
    }
    return listing;
  },

  async updateListing(id: string, data: Partial<ListingDraftData>): Promise<Listing> {
    const listing = await sellingMock.updateListing(id, data);
    try {
      await setDoc(doc(firestore, 'listings', id), sanitizeForFirestore(listing), { merge: true });
    } catch (err) {
      log.warn('sellingFirebase', 'Failed to update listing in Firestore', err);
    }
    return listing;
  },

  async deleteListing(id: string): Promise<void> {
    // 1. Enforce permission check and delete from local mock db
    await sellingMock.deleteListing(id);

    // 2. Delete document from Cloud Firestore
    try {
      await deleteDoc(doc(firestore, 'listings', id));
      log.info('sellingFirebase', `✨ Successfully deleted listing ${id} from Cloud Firestore!`);
    } catch (err) {
      log.warn('sellingFirebase', 'Failed to delete listing from Firestore', err);
    }
  },

  async setStatus(id: string, status: Listing['status']): Promise<Listing> {
    const listing = await sellingMock.setStatus(id, status);
    try {
      await setDoc(doc(firestore, 'listings', id), { status }, { merge: true });
    } catch (err) {
      log.warn('sellingFirebase', 'Failed to update status in Firestore', err);
    }
    return listing;
  },

  async createBundle(listingIds: string[], bundlePrice: number, title: string) {
    return sellingMock.createBundle(listingIds, bundlePrice, title);
  },
};
