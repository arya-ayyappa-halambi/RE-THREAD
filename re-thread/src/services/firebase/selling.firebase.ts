import { doc, setDoc } from 'firebase/firestore';
import { firestore } from './config';
import type { SellingContract, ListingDraftData } from '../contracts/selling.contract';
import type { Listing } from '@/shared/types';
import { sellingMock } from '../mock/selling.mock';

export const sellingFirebase: SellingContract = {
  async saveDraft(data: ListingDraftData): Promise<Listing> {
    return sellingMock.saveDraft(data);
  },

  async createListing(data: ListingDraftData): Promise<Listing> {
    const listing = await sellingMock.createListing(data);
    try {
      // Mirror newly created listing to Cloud Firestore
      await setDoc(doc(firestore, 'listings', listing.id), listing);
    } catch {
      // Non-blocking fallback
    }
    return listing;
  },

  async updateListing(id: string, data: Partial<ListingDraftData>): Promise<Listing> {
    const listing = await sellingMock.updateListing(id, data);
    try {
      await setDoc(doc(firestore, 'listings', id), listing, { merge: true });
    } catch {
      // Non-blocking fallback
    }
    return listing;
  },
  async setStatus(id: string, status: Listing['status']): Promise<Listing> {
    const listing = await sellingMock.setStatus(id, status);
    try {
      await setDoc(doc(firestore, 'listings', id), { status }, { merge: true });
    } catch {
      // Non-blocking fallback
    }
    return listing;
  },

  async createBundle(listingIds: string[], bundlePrice: number, title: string) {
    return sellingMock.createBundle(listingIds, bundlePrice, title);
  },
};
