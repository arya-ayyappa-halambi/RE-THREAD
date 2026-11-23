import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { selling, seller, aiCheck, db } from '@/services';
import type { SellerProfile, Order } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 8: Selling & Seller Dashboard Acceptance Criteria', () => {
  const meeraId = 'user-meera';

  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: new MockStorage(), writable: true });
  });

  beforeEach(() => {
    localStorage.clear();
    db.set('session', meeraId);
    db.set('listings', []);
    db.set('sellers', []);
    db.set('orders', []);
  });

  it('AI check returns pass for clean images and flagged with issues for problematic ones', async () => {
    const cleanFiles = [new File(['ok'], 'front.jpg', { type: 'image/jpeg' })];
    const passResult = await aiCheck.checkImages(cleanFiles);
    expect(passResult.status).toBe('pass');
    expect(passResult.issues).toHaveLength(0);

    const flaggedFiles = [
      new File(['bad'], 'front-blurry.jpg', { type: 'image/jpeg' }),
      new File(['bad'], 'tag-watermark.jpg', { type: 'image/jpeg' }),
    ];
    const flagResult = await aiCheck.checkImages(flaggedFiles);
    expect(flagResult.status).toBe('flagged');
    expect(flagResult.issues.length).toBeGreaterThanOrEqual(2);
    expect(flagResult.issues.some((i) => i.code === 'blurry')).toBe(true);
    expect(flagResult.issues.some((i) => i.code === 'watermark')).toBe(true);
  });

  it('locked dashboard when user has never listed or sold anything', async () => {
    const dash = await seller.dashboard();
    const myListings = await seller.listings();
    expect(dash.totalSales).toBe(0);
    expect(myListings).toHaveLength(0);
    // Locked condition: listings.length === 0 && dashboard.totalSales === 0
    const isLocked = myListings.length === 0 && dash.totalSales === 0;
    expect(isLocked).toBe(true);
  });

  it('createListing auto-creates seller profile and unlocks dashboard', async () => {
    const created = await selling.createListing({
      kind: 'sale',
      title: 'Handloom Silk Kurta',
      brand: 'FabIndia',
      size: 'M',
      price: 1299,
      mrp: 2999,
      images: ['/mock/silk-kurta.jpg'],
      returnPolicyEnabled: true,
      returnWindowDays: 3,
    });

    expect(created.id).toBeDefined();
    expect(created.title).toBe('Handloom Silk Kurta');
    expect(created.status).toBe('live');

    // Profile auto-created
    const profile = await seller.getProfile(`seller-${meeraId}`);
    expect(profile).toBeDefined();
    expect(profile.userId).toBe(meeraId);

    // Dashboard is now unlocked
    const myListings = await seller.listings();
    expect(myListings).toHaveLength(1);
    expect(myListings[0]?.id).toBe(created.id);
  });

  it('setStatus updates listing status to paused and back to live', async () => {
    const item = await selling.createListing({ kind: 'sale', title: 'Cotton Saree', price: 1500 });
    const paused = await selling.setStatus(item.id, 'paused');
    expect(paused.status).toBe('paused');
    const liveAgain = await selling.setStatus(item.id, 'live');
    expect(liveAgain.status).toBe('live');
  });

  it('orders and updateOrderStatus flow works for seller fulfillment', async () => {
    const sellerProfile: SellerProfile = {
      id: `seller-${meeraId}`,
      userId: meeraId,
      displayName: 'Meera Store',
      type: 'individual',
      bio: 'Preloved fashion',
      avatarUrl: '/avatars/meera.jpg',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      ratingAvg: 4.8,
      ratingCount: 12,
      salesCount: 1,
      memberSince: '2026',
      verification: { status: 'none' },
      boosted: false,
    };
    db.set('sellers', [sellerProfile]);

    const order: Order = {
      id: 'order-sell-1',
      code: 'RT-ORD-101',
      buyerId: 'buyer-priya',
      groups: [{
        sellerId: sellerProfile.id,
        listingIds: ['item-1'],
        delivery: 'courier',
      }],
      pricing: { items: 999, courier: 60, discount: 0, total: 1059 },
      address: {
        name: 'Priya', phone: '9876543210',
        line1: '100 Feet Rd', locality: 'Indiranagar', city: 'Bengaluru', pincode: '560038',
      },
      payment: 'upi',
      status: 'placed',
      timeline: [{ status: 'placed', at: '2026-02-01T10:00:00Z' }],
      createdAt: '2026-02-01T10:00:00Z',
    };
    db.set('orders', [order]);

    const sellerOrders = await seller.orders();
    expect(sellerOrders).toHaveLength(1);
    expect(sellerOrders[0]?.id).toBe('order-sell-1');

    const updated = await seller.updateOrderStatus('order-sell-1', 'shipped');
    expect(updated.status).toBe('shipped');
  });

  it('returnsQueue and decideReturn allows approving returns', async () => {
    const queue = await seller.returnsQueue();
    expect(Array.isArray(queue)).toBe(true);

    // Decide return on an order
    await expect(seller.decideReturn('order-test', { approved: true })).resolves.not.toThrow();
  });

  it('updateStore and applyForVerification updates store data and pending status', async () => {
    const sellerProfile: SellerProfile = {
      id: `seller-${meeraId}`,
      userId: meeraId,
      displayName: 'Meera Boutique',
      type: 'store',
      bio: 'Designer pieces',
      avatarUrl: '/avatars/meera.jpg',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      ratingAvg: 4.9,
      ratingCount: 20,
      salesCount: 15,
      memberSince: '2026',
      verification: { status: 'none' },
      boosted: false,
    };
    db.set('sellers', [sellerProfile]);

    const updated = await seller.updateStore({
      address: '42, 100ft Road, Indiranagar',
      gstin: '29ABCDE1234F1Z5',
    });
    expect(updated.store?.address).toBe('42, 100ft Road, Indiranagar');

    await seller.applyForVerification();
    const refreshed = await seller.getProfile(`seller-${meeraId}`);
    expect(refreshed.verification.status).toBe('pending');
  });

  it('createBundle creates bundle combo', async () => {
    const bundle = await selling.createBundle(['item-1', 'item-2'], 1800, 'Festive Set');
    expect(bundle.id).toBeDefined();
    expect(bundle.title).toBe('Festive Set');
    expect(bundle.bundlePrice).toBe(1800);
    expect(bundle.listingIds).toEqual(['item-1', 'item-2']);
  });
});
