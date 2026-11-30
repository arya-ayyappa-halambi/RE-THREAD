import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { selling, seller, catalog, aiCheck, db } from '@/services';
import type { SellerProfile, Order, User } from '@/shared/types';
import { useAuthStore } from '@/stores/auth.store';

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

  describe('Listing Permissions: Seller & Admin Control with Price Protection', () => {
    const sellerUser: User = {
      id: 'seller-user-1',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      role: 'user',
      twoFactorEnabled: false,
      sellerProfileId: 'seller-seller-user-1',
      interests: { occasions: [], categories: [] },
      createdAt: new Date().toISOString(),
    };

    const adminUser: User = {
      id: 'admin-user-1',
      name: 'Admin Ramesh',
      email: 'admin@re-thread.in',
      role: 'admin',
      twoFactorEnabled: false,
      interests: { occasions: [], categories: [] },
      createdAt: new Date().toISOString(),
    };

    const strangerUser: User = {
      id: 'stranger-user-1',
      name: 'Unauthorized Stranger',
      email: 'stranger@example.com',
      role: 'user',
      twoFactorEnabled: false,
      interests: { occasions: [], categories: [] },
      createdAt: new Date().toISOString(),
    };

    it('allows seller to edit their own listing and change the price', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'Original Linen Kurta',
        price: 1000,
        brand: 'Fabindia',
      });

      expect(item.price).toBe(1000);

      // Seller edits title and changes price
      const updated = await selling.updateListing(item.id, {
        title: 'Updated Linen Kurta by Seller',
        price: 1350,
      });

      expect(updated.title).toBe('Updated Linen Kurta by Seller');
      expect(updated.price).toBe(1350);
    });

    it('allows admin to edit listing metadata BUT prevents admin from modifying another seller price', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'Boutique Silk Dress',
        price: 2400,
        brand: 'Zara',
      });

      // Switch session to Admin
      useAuthStore.getState().setUser(adminUser);
      db.set('session', adminUser.id);

      // Admin attempts to edit title, description AND force a price change to 999
      const adminUpdated = await selling.updateListing(item.id, {
        title: 'Admin Verified Silk Dress',
        description: 'Verified authentic quality silk dress.',
        price: 999, // Attempted price alteration
      });

      // Title & description should update, but price MUST remain protected at 2400
      expect(adminUpdated.title).toBe('Admin Verified Silk Dress');
      expect(adminUpdated.description).toBe('Verified authentic quality silk dress.');
      expect(adminUpdated.price).toBe(2400); // PRICE PRESERVED!
    });

    it('blocks unauthorized users from editing other sellers listings', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'Designer Jeans',
        price: 1800,
      });

      // Switch to stranger
      useAuthStore.getState().setUser(strangerUser);
      db.set('session', strangerUser.id);

      await expect(
        selling.updateListing(item.id, { title: 'Hacked Title' })
      ).rejects.toThrow();
    });

    it('allows admin to delete/remove another seller listing', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'Flagged Infringing Shirt',
        price: 500,
      });

      // Switch to admin
      useAuthStore.getState().setUser(adminUser);
      db.set('session', adminUser.id);

      await selling.deleteListing(item.id);

      const remaining = db.get<any[]>('listings') ?? [];
      expect(remaining.some((l) => l.id === item.id)).toBe(false);
    });

    it('allows seller to delete their own listing', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'My Old Jacket',
        price: 800,
      });

      await selling.deleteListing(item.id);

      const remaining = db.get<any[]>('listings') ?? [];
      expect(remaining.some((l) => l.id === item.id)).toBe(false);
    });

    it('does not throw an error when deleting a listing already removed or not in local db', async () => {
      useAuthStore.getState().setUser(adminUser);
      db.set('session', adminUser.id);

      await expect(selling.deleteListing('non-existent-id')).resolves.toBeUndefined();
    });

    it('records persistent tombstone in deleted_listings so deleted items never return on refresh', async () => {
      useAuthStore.getState().setUser(sellerUser);
      db.set('session', sellerUser.id);
      db.set('users', [sellerUser, adminUser, strangerUser]);

      const item = await selling.createListing({
        kind: 'sale',
        title: 'Temporary Party Dress',
        price: 1500,
      });

      // Verify item exists
      const foundBefore = await catalog.getListing(item.id);
      expect(foundBefore.id).toBe(item.id);

      // Delete the listing
      await selling.deleteListing(item.id);

      // Verify tombstone is recorded
      const deletedTombstones = db.get<string[]>('deleted_listings') ?? [];
      expect(deletedTombstones).toContain(item.id);

      // Simulate a browser refresh where seed or local storage might try to re-insert the listing
      db.set('listings', [item]); // Simulate stale local storage!

      // getListing must still reject it as deleted
      await expect(catalog.getListing(item.id)).rejects.toThrow();

      // search must exclude it completely
      const searchRes = await catalog.search({ q: 'Temporary Party Dress' });
      expect(searchRes.items.some((l) => l.id === item.id)).toBe(false);
    });
  });
});
