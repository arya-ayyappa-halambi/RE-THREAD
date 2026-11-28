import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { firestore } from './config';
import type { SellerContract, SellerDashboard, EarningsSummary, ReturnDecision } from '../contracts/seller.contract';
import type { SellerProfile, Listing, Order, RentalBooking } from '@/shared/types';
import { sellerMock } from '../mock/seller.mock';

export const sellerFirebase: SellerContract = {
  async dashboard(): Promise<SellerDashboard> {
    return sellerMock.dashboard();
  },

  async listings(): Promise<Listing[]> {
    return sellerMock.listings();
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
