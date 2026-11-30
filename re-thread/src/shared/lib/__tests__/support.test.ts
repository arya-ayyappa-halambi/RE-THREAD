import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { support, seller, rentals, db } from '@/services';
import type { Order, Listing, RentalBooking, SellerProfile } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 9: Profile and Grievances Acceptance Criteria', () => {
  const buyerId = 'user-aarav';
  const sellerId = 'seller-kavya';

  const returnableListing: Listing = {
    id: 'list-returnable', code: 'RT-RET01', kind: 'sale', sellerId,
    title: 'FabIndia Linen Kurta', description: 'Handloom kurta with pockets',
    category: 'men', type: 'kurta', brand: 'FabIndia', size: 'M',
    condition: 'like-new', color: 'Blue', price: 999, mrp: 2499,
    returnPolicy: { enabled: true, windowDays: 3 },
    tags: ['ethnic'], occasions: ['festive'], images: ['/mock/kurta.jpg'],
    locality: 'Koramangala', createdAt: '2026-01-01T00:00:00Z', popularity: 80,
    status: 'live',
  };

  const noReturnListing: Listing = {
    id: 'list-no-return', code: 'RT-NORET02', kind: 'sale', sellerId,
    title: 'Zara Silk Party Dress', description: 'Final sale evening wear',
    category: 'women', type: 'dress', brand: 'Zara', size: 'S',
    condition: 'good', color: 'Black', price: 1999, mrp: 4999,
    returnPolicy: { enabled: false, windowDays: 0 },
    tags: ['party'], occasions: ['club'], images: ['/mock/dress.jpg'],
    locality: 'Indiranagar', createdAt: '2026-01-01T00:00:00Z', popularity: 70,
    status: 'live',
  };

  const returnableOrder: Order = {
    id: 'order-ret-1', code: 'RT-ORD-RET', buyerId,
    groups: [{ sellerId, listingIds: ['list-returnable'], delivery: 'courier' }],
    pricing: { items: 999, courier: 0, discount: 0, total: 999 },
    payment: 'upi', status: 'delivered', createdAt: '2026-02-10T10:00:00Z',
    timeline: [{ status: 'delivered', at: '2026-02-12T10:00:00Z' }],
  };

  const noReturnOrder: Order = {
    id: 'order-noret-2', code: 'RT-ORD-NORET', buyerId,
    groups: [{ sellerId, listingIds: ['list-no-return'], delivery: 'courier' }],
    pricing: { items: 1999, courier: 0, discount: 0, total: 1999 },
    payment: 'card', status: 'delivered', createdAt: '2026-02-10T10:00:00Z',
    timeline: [{ status: 'delivered', at: '2026-02-12T10:00:00Z' }],
  };

  const overdueRental: RentalBooking = {
    id: 'rental-overdue-1', listingId: 'list-suit', renterId: buyerId, sellerId,
    startDate: '2026-02-01', endDate: '2026-02-04', tierDays: 3,
    delivery: 'courier', rent: 1499, deposit: 2000, courier: 0,
    status: 'overdue', qc: [],
    dues: [{ kind: 'late-fee', amount: 600, paid: false, accruedAt: '2026-02-06T00:00:00Z' }],
  };

  const mockSeller: SellerProfile = {
    id: sellerId, userId: 'user-kavya', displayName: 'Kavya Sharma', type: 'individual',
    locality: 'HSR Layout', city: 'Bengaluru', ratingAvg: 4.9, ratingCount: 20,
    salesCount: 14, memberSince: '2024', verification: { status: 'auto' }, boosted: true,
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: new MockStorage(), writable: true });
  });

  beforeEach(() => {
    localStorage.clear();
    db.set('session', buyerId);
    db.set('listings', [returnableListing, noReturnListing]);
    db.set('orders', [returnableOrder, noReturnOrder]);
    db.set('rentals', [overdueRental]);
    db.set('sellers', [mockSeller]);
    db.set('tickets', []);
    db.set('seller_returns', []);
  });

  it('size complaint on a returns-enabled order allows requesting a return', async () => {
    const ticket = await support.createTicket({
      orderId: 'order-ret-1',
      type: 'size',
      description: 'Kurta chest is smaller than expected size M.',
      photos: ['/mock/kurta-size.jpg'],
      requestReturn: true,
    });

    expect(ticket.id).toBeDefined();
    expect(ticket.type).toBe('size');
    expect(ticket.returnRequest).toBeDefined();
    expect(ticket.returnRequest?.status).toBe('requested');

    // Return request enters seller returns queue
    const queue = await seller.returnsQueue();
    expect(queue.some((q) => q.orderId === 'order-ret-1')).toBe(true);
  });

  it('size complaint on a no-return order rejects return request with validation error', async () => {
    await expect(
      support.createTicket({
        orderId: 'order-noret-2',
        type: 'size',
        description: 'Dress waist is too tight.',
        photos: [],
        requestReturn: true,
      })
    ).rejects.toThrow('This seller does not accept returns for size/fit.');
  });

  it('quality/not-as-described complaint on no-return order can still be raised as direct grievance', async () => {
    const ticket = await support.createTicket({
      orderId: 'order-noret-2',
      type: 'quality',
      description: 'Fabric torn near zipper seam.',
      photos: ['/mock/tear.jpg'],
      requestReturn: false,
    });

    expect(ticket.id).toBeDefined();
    expect(ticket.type).toBe('quality');
    expect(ticket.status).toBe('open');
    expect(ticket.returnRequest).toBeUndefined();
  });

  it('allows message exchange in ticket thread and admin escalation', async () => {
    const ticket = await support.createTicket({
      orderId: 'order-ret-1',
      type: 'fit',
      description: 'Sleeve length does not match chart.',
      photos: [],
      requestReturn: false,
    });

    const withReply = await support.postMessage(ticket.id, 'Can seller verify measurements?');
    expect(withReply.messages.length).toBeGreaterThanOrEqual(2);
    expect(withReply.messages.some((m) => m.text.includes('verify measurements'))).toBe(true);

    const escalated = await support.escalate(ticket.id);
    expect(escalated.status).toBe('escalated');
    expect(escalated.messages.some((m) => m.from === 'admin')).toBe(true);
  });

  it('handles seller return decision and settles overdue rental dues', async () => {
    // 1. Return queue decision
    db.set('seller_returns', [{
      orderId: 'order-ret-1', listingId: 'list-returnable',
      reason: 'Size mismatch', requestedAt: '2026-02-12T00:00:00Z',
    }]);

    const initialQueue = await seller.returnsQueue();
    expect(initialQueue).toHaveLength(1);

    await seller.decideReturn('order-ret-1', { approved: true });
    const afterDecide = await seller.returnsQueue();
    expect(afterDecide.some((q) => q.orderId === 'order-ret-1')).toBe(false);

    // 2. Unpaid rental dues settlement
    const myRentals = await rentals.list();
    const hasOverdue = myRentals.some((r) => r.status === 'overdue' && r.dues.some((d) => !d.paid));
    expect(hasOverdue).toBe(true);

    const settled = await rentals.payDues('rental-overdue-1');
    expect(settled.dues.every((d) => d.paid)).toBe(true);
  });

  it('resolves item name and product_id for order-linked grievance tickets', async () => {
    const ticket = await support.createTicket({
      orderId: 'order-ret-1',
      type: 'quality',
      description: 'Minor thread pull observed on hemline.',
      photos: ['/mock/kurta.jpg'],
    });

    expect(ticket.orderId).toBe('order-ret-1');
    const orders = db.get<Order[]>('orders') ?? [];
    const matchedOrder = orders.find((o) => o.id === ticket.orderId);
    expect(matchedOrder).toBeDefined();

    const listingId = matchedOrder?.groups[0]?.listingIds[0];
    expect(listingId).toBe('list-returnable');

    const listings = db.get<Listing[]>('listings') ?? [];
    const listing = listings.find((l) => l.id === listingId);
    expect(listing?.title).toBe('FabIndia Linen Kurta');
    expect(listing?.id).toBe('list-returnable');
  });

  it('allows buyer to upload evidence photos which are viewable by seller to verify and resolve issues', async () => {
    const evidenceBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

    const ticket = await support.createTicket({
      orderId: 'order-ret-1',
      type: 'damaged',
      description: 'Fabric torn near side seam during transit.',
      photos: [evidenceBase64],
    });

    expect(ticket.photos).toHaveLength(1);
    expect(ticket.photos[0]).toBe(evidenceBase64);

    // Seller checks returns and grievances queue
    const queue = await seller.returnsQueue();
    const grievanceItem = queue.find((item) => item.orderId === 'order-ret-1');
    expect(grievanceItem).toBeDefined();
    expect(grievanceItem?.photos).toContain(evidenceBase64);
    expect(grievanceItem?.type).toBe('damaged');

    // Seller verifies evidence and rectifies issue
    await seller.decideReturn('order-ret-1', {
      approved: true,
      reason: 'Damage confirmed in uploaded photo. Refund approved.',
    });

    const updatedQueue = await seller.returnsQueue();
    expect(updatedQueue.some((item) => item.orderId === 'order-ret-1')).toBe(false);

    // Ticket reflects seller decision
    const resolvedTicket = await support.getTicket(ticket.id);
    expect(resolvedTicket.status).toBe('resolved');
    expect(resolvedTicket.messages.some((m) => m.from === 'seller' && m.text.includes('Damage confirmed'))).toBe(true);
  });
});
