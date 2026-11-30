import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { firestore } from './config';
import type { SellerContract, SellerDashboard, EarningsSummary, ReturnDecision } from '../contracts/seller.contract';
import type { SellerProfile, Listing, Order, RentalBooking } from '@/shared/types';
import { AppError } from '@/shared/types';
import { sellerMock } from '../mock/seller.mock';
import { db } from '../mock/db';
import { useAuthStore } from '@/stores/auth.store';
import { log } from '@/shared/lib/logger';

export const sellerFirebase: SellerContract = {
  async dashboard(): Promise<SellerDashboard> {
    return sellerMock.dashboard();
  },

  async listings(): Promise<Listing[]> {
    const authUser = useAuthStore.getState().user;
    const session = db.get<string>('session') || authUser?.id;
    if (!session) throw new AppError('not-authenticated', 'Must be signed in.');

    // 1. Fetch deleted tombstones from local storage and Cloud Firestore
    const deletedSet = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    try {
      const delSnap = await getDocs(collection(firestore, 'deleted_listings'));
      if (!delSnap.empty) {
        delSnap.docs.forEach((d) => deletedSet.add(d.id));
      }
      db.set('deleted_listings', Array.from(deletedSet));
    } catch {
      // Continue
    }

    // 2. Fetch all listings from Cloud Firestore belonging to this seller
    let firestoreListings: Listing[] = [];
    try {
      const snap = await getDocs(collection(firestore, 'listings'));
      if (!snap.empty) {
        firestoreListings = snap.docs
          .map((d) => d.data() as Listing)
          .filter((l) => {
            if (!l || !l.id || deletedSet.has(l.id)) return false;
            if (l.sellerId === session) return true;
            if (authUser?.sellerProfileId && l.sellerId === authUser.sellerProfileId) return true;
            if (l.sellerId === `seller-${session}`) return true;
            if (session === 'user-kavya' && (l.sellerId === 'seller-kavya' || l.sellerId === 'seller-kavya-sharma')) return true;
            return false;
          });
      }
    } catch (err) {
      log.warn('sellerFirebase', 'Failed to fetch seller listings from Firestore', err);
    }

    // 3. Fallback to local mock if needed
    const mockListings = (await sellerMock.listings()).filter((l) => !deletedSet.has(l.id));

    // 4. Merge: Firestore items take complete precedence over mock items on same ID
    const mergedMap = new Map<string, Listing>();
    mockListings.forEach((l) => mergedMap.set(l.id, l));
    firestoreListings.forEach((l) => mergedMap.set(l.id, l));

    return Array.from(mergedMap.values()).filter((l) => !deletedSet.has(l.id));
  },

  async orders(): Promise<Order[]> {
    return sellerMock.orders();
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
    return sellerMock.updateOrderStatus(orderId, status);
  },

  async rentalsCalendar(): Promise<RentalBooking[]> {
    return sellerMock.rentalsCalendar();
  },

  async returnsQueue(): Promise<{ orderId: string; listingId: string; reason: string; requestedAt: string }[]> {
    return sellerMock.returnsQueue();
  },

  async earnings(): Promise<EarningsSummary> {
    return sellerMock.earnings();
  },

  async decideReturn(returnId: string, decision: ReturnDecision): Promise<void> {
    return sellerMock.decideReturn(returnId, decision);
  },

  async getProfile(id: string): Promise<SellerProfile> {
    try {
      // 1. Try fetching seller profile from Cloud Firestore
      const snap = await getDoc(doc(firestore, 'sellers', id));
      if (snap.exists()) {
        return snap.data() as SellerProfile;
      }

      // Check by userId
      const q = query(collection(firestore, 'sellers'), where('userId', '==', id));
      const querySnap = await getDocs(q);
      if (!querySnap.empty) {
        return querySnap.docs[0]!.data() as SellerProfile;
      }
    } catch {
      // Fallback to local db
    }
    return sellerMock.getProfile(id);
  },

  async updateStore(data: Partial<NonNullable<SellerProfile['store']>>): Promise<SellerProfile> {
    return sellerMock.updateStore(data);
  },

  async applyForVerification(): Promise<void> {
    return sellerMock.applyForVerification();
  },

  async topSellers(): Promise<SellerProfile[]> {
    return sellerMock.topSellers();
  },
};
