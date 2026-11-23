import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { admin, seller, catalog, db } from '@/services';
import type { SellerProfile, Listing, Ticket } from '@/shared/types';
import { getSellerVerification } from '@/shared/lib/verification';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 10: Seller Profiles, Verification and Admin Acceptance Criteria', () => {
  const kavyaSeller: SellerProfile = {
    id: 'seller-kavya', userId: 'user-kavya', displayName: 'Kavya Sharma', type: 'individual',
    locality: 'HSR Layout', city: 'Bengaluru', ratingAvg: 4.9, ratingCount: 22,
    salesCount: 14, memberSince: '2024', verification: { status: 'auto' }, boosted: true,
  };

  const storeSeller: SellerProfile = {
    id: 'seller-thread-new', userId: 'user-store-owner', displayName: 'Thread Studio', type: 'store',
    locality: 'Indiranagar', city: 'Bengaluru', ratingAvg: 4.2, ratingCount: 5,
    salesCount: 6, memberSince: '2025', verification: { status: 'none' }, boosted: false,
    store: {
      address: '88, 12th Main, Indiranagar',
      gstin: '29AABCU9603R1ZM',
      licenseNo: 'KA-BLR-2024-8841',
      reachKm: 15,
      reachLocalities: ['Indiranagar', 'Koramangala'],
      hours: '10:00 AM - 9:00 PM',
      docs: [{ name: 'gst_certificate.pdf', url: '/docs/gst.pdf' }],
    },
  };

  const unverifiedListing: Listing = {
    id: 'list-store-1', code: 'RT-STR01', kind: 'sale', sellerId: storeSeller.id,
    title: 'Silk Nehru Jacket', description: 'Handcrafted Nehru jacket',
    category: 'men', type: 'jacket', brand: 'Thread Studio', size: 'L',
    condition: 'like-new', color: 'Gold', price: 2999, mrp: 5999,
    returnPolicy: { enabled: true, windowDays: 3 },
    tags: ['ethnic'], occasions: ['wedding'], images: ['/mock/jacket.jpg'],
    locality: 'Indiranagar', createdAt: '2026-02-01T00:00:00Z', popularity: 100,
    status: 'live',
  };

  const rivalListing: Listing = {
    id: 'list-rival-2', code: 'RT-RVL02', kind: 'sale', sellerId: 'seller-rival',
    title: 'Designer Kurta', description: 'Raw silk festive kurta',
    category: 'men', type: 'kurta', brand: 'Biba', size: 'M',
    condition: 'like-new', color: 'Navy', price: 2800, mrp: 4500,
    returnPolicy: { enabled: true, windowDays: 3 },
    tags: ['ethnic'], occasions: ['wedding'], images: ['/mock/kurta.jpg'],
    locality: 'Koramangala', createdAt: '2026-02-01T00:00:00Z', popularity: 110,
    status: 'live',
  };

  const rivalSeller: SellerProfile = {
    id: 'seller-rival', userId: 'user-rival', displayName: 'Rival Seller', type: 'individual',
    locality: 'Koramangala', city: 'Bengaluru', ratingAvg: 4.1, ratingCount: 4,
    salesCount: 3, memberSince: '2025', verification: { status: 'none' }, boosted: false,
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: new MockStorage(), writable: true });
  });

  beforeEach(() => {
    localStorage.clear();
    db.set('session', 'user-admin');
    db.set('sellers', [kavyaSeller, storeSeller, rivalSeller]);
    db.set('listings', [unverifiedListing, rivalListing]);
    db.set('tickets', []);
  });

  it("Kavya's badge is auto-verified based on sales threshold and high rating", () => {
    const verification = getSellerVerification(kavyaSeller);
    expect(verification.isVerified).toBe(true);
    expect(verification.type).toBe('auto-sales');
    expect(verification.label).toBe('Top-Rated Seller');
  });

  it('applying for verification places store into admin verification queue', async () => {
    // Seller switches to store owner and applies
    db.set('session', storeSeller.userId);
    await seller.applyForVerification();

    // Verify status became pending
    const profile = await seller.getProfile(storeSeller.id);
    expect(profile.verification.status).toBe('pending');

    // Admin checks verification queue
    db.set('session', 'user-admin');
    const queue = await admin.verificationQueue();
    expect(queue.some((s) => s.id === storeSeller.id)).toBe(true);

    const stats = await admin.stats();
    expect(stats.pendingVerifications).toBeGreaterThanOrEqual(1);
  });

  it('admin approval changes store badge to admin-verified and boosts ranking in search', async () => {
    // Before approval: rival (popularity 110) ranks higher than store (popularity 100)
    const beforeSearch = await catalog.search({ sort: 'recommended' });
    expect(beforeSearch.items[0]?.id).toBe(rivalListing.id);

    // Admin approves the store verification
    const approvedSeller = await admin.decideVerification(storeSeller.id, {
      approved: true,
      note: 'Trade licence and Indiranagar premises verified.',
    });

    expect(approvedSeller.verification.status).toBe('admin');
    expect(approvedSeller.boosted).toBe(true);

    const badge = getSellerVerification(approvedSeller);
    expect(badge.isVerified).toBe(true);
    expect(badge.type).toBe('admin');

    // After approval: store listing receives 1.3x boost (100 * 1.3 = 130 > 110)
    // and jumps to rank #1 in Recommended sort!
    const afterSearch = await catalog.search({ sort: 'recommended' });
    expect(afterSearch.items[0]?.id).toBe(unverifiedListing.id);
  });

  it('admin can review flagged listings and resolve escalated complaints', async () => {
    // 1. Flagged listing review
    const flaggedItem: Listing = {
      ...unverifiedListing,
      id: 'list-flagged-x',
      status: 'flagged',
    };
    db.set('listings', [flaggedItem]);

    const flaggedQueue = await admin.flaggedListings();
    expect(flaggedQueue.some((l) => l.id === 'list-flagged-x')).toBe(true);

    const approvedListing = await admin.decideListing('list-flagged-x', { approved: true });
    expect(approvedListing.status).toBe('live');

    // 2. Escalated complaint arbitration
    const disputeTicket: Ticket = {
      id: 'tkt-dispute-1',
      userId: 'user-buyer-1',
      sellerId: storeSeller.id,
      type: 'damaged',
      description: 'Garment arrived with oil stain.',
      photos: [],
      status: 'escalated',
      messages: [{ from: 'user', text: 'Please resolve stain dispute.', at: '2026-02-15T10:00:00Z' }],
    };
    db.set('tickets', [disputeTicket]);

    const complaints = await admin.complaints();
    expect(complaints.some((c) => c.id === 'tkt-dispute-1')).toBe(true);

    const resolved = await admin.resolveComplaint('tkt-dispute-1', {
      decision: 'Full refund processed to buyer',
      note: 'Seller agreed to cover return courier fee.',
    });
    expect(resolved.status).toBe('resolved');
    expect(resolved.messages.some((m) => m.from === 'admin')).toBe(true);
  });
});
