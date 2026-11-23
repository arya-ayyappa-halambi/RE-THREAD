import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { orders, seller, db } from '@/services';
import type { Listing, SellerProfile } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 6: Checkout and Orders Acceptance Criteria', () => {
  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MockStorage(),
      writable: true,
    });
  });
  const mockSellerId = 'seller-priya';
  const mockBuyerId = 'user-aarav';

  const mockListings: Listing[] = [
    {
      id: 'listing-1', code: 'RT-K001', kind: 'sale', description: 'FabIndia Kurta',
      occasions: ['festive'], popularity: 80, sellerId: mockSellerId, title: 'FabIndia Linen Kurta',
      category: 'men', type: 'kurta', tags: ['casual'], brand: 'FabIndia', size: 'M',
      condition: 'like-new', fabric: '100% Linen', color: 'Indigo', mrp: 2499, price: 899,
      status: 'live', images: ['/mock/kurta.jpg'], locality: 'Indiranagar',
      returnPolicy: { enabled: true, windowDays: 3 }, createdAt: '2026-01-01T00:00:00.000Z',
    },
    {
      id: 'listing-2', code: 'RT-J002', kind: 'sale', description: 'FabIndia Jacket',
      occasions: ['festive'], popularity: 90, sellerId: mockSellerId, title: 'FabIndia Nehru Jacket',
      category: 'men', type: 'jacket', tags: ['ethnic'], brand: 'FabIndia', size: 'M',
      condition: 'good', fabric: 'Raw Silk', color: 'Beige', mrp: 3999, price: 1499,
      status: 'live', images: ['/mock/jacket.jpg'], locality: 'Indiranagar',
      returnPolicy: { enabled: false, windowDays: 0 }, createdAt: '2026-01-02T00:00:00.000Z',
    },
  ];

  const mockSeller: SellerProfile = {
    id: mockSellerId, userId: mockSellerId, displayName: 'Priya Sharma', type: 'individual',
    locality: 'Indiranagar', city: 'Bengaluru', ratingAvg: 4.9, ratingCount: 15,
    salesCount: 42, memberSince: '2024', verification: { status: 'auto' }, boosted: true,
  };

  beforeEach(() => {
    db.set('session', mockBuyerId);
    db.set('listings', mockListings);
    db.set('sellers', [mockSeller]);
    db.set('orders', []);
  });

  it('calculates totals in quote() matching flat ₹70 courier below ₹999', async () => {
    const cart = [{ listingId: 'listing-1', sellerId: mockSellerId }];
    const delivery = [{ sellerId: mockSellerId, mode: 'courier' as const }];

    const quote = await orders.quote(cart, delivery);
    expect(quote.items).toBe(899);
    expect(quote.courier).toBe(70);
    expect(quote.total).toBe(969);
  });

  it('calculates free courier in quote() when subtotal >= ₹999', async () => {
    const cart = [{ listingId: 'listing-2', sellerId: mockSellerId }]; // 1499 >= 999
    const delivery = [{ sellerId: mockSellerId, mode: 'courier' as const }];

    const quote = await orders.quote(cart, delivery);
    expect(quote.items).toBe(1499);
    expect(quote.courier).toBe(0);
    expect(quote.total).toBe(1499);
  });

  it('calculates free delivery in quote() when meetup is selected', async () => {
    const cart = [{ listingId: 'listing-1', sellerId: mockSellerId }]; // 899 < 999
    const delivery = [
      {
        sellerId: mockSellerId,
        mode: 'meetup' as const,
        meetup: { place: 'Indiranagar Metro', slot: 'Evening' },
      },
    ];

    const quote = await orders.quote(cart, delivery);
    expect(quote.items).toBe(899);
    expect(quote.courier).toBe(0);
    expect(quote.total).toBe(899);
  });

  it('placed order totals match quote() breakdown and marks listings sold', async () => {
    const cart = [{ listingId: 'listing-1', sellerId: mockSellerId }];
    const delivery = [{ sellerId: mockSellerId, mode: 'courier' as const }];

    const quote = await orders.quote(cart, delivery);

    const order = await orders.placeOrder({
      cart,
      delivery,
      payment: 'upi',
      address: {
        name: 'Aarav Patel',
        phone: '+91 98450 12345',
        line1: 'Flat 402, Green Glen Layout',
        locality: 'Koramangala',
        city: 'Bengaluru',
        pincode: '560103',
      },
    });

    expect(order.pricing.items).toBe(quote.items);
    expect(order.pricing.courier).toBe(quote.courier);
    expect(order.pricing.total).toBe(quote.total);
    expect(order.status).toBe('placed');
    expect(order.timeline[0]?.status).toBe('placed');

    // Listing must now be marked sold
    const updatedListings = db.get<Listing[]>('listings');
    const soldListing = updatedListings?.find((l) => l.id === 'listing-1');
    expect(soldListing?.status).toBe('sold');
  });

  it('order appears in seller orders (acceptance criterion for Phase 6 & Phase 8)', async () => {
    const cart = [{ listingId: 'listing-1', sellerId: mockSellerId }];
    const delivery = [{ sellerId: mockSellerId, mode: 'courier' as const }];

    const placedOrder = await orders.placeOrder({
      cart,
      delivery,
      payment: 'upi',
    });

    // Switch session to the seller
    db.set('session', mockSellerId);

    const sellerOrders = await seller.orders();
    expect(sellerOrders.length).toBe(1);
    expect(sellerOrders[0]?.id).toBe(placedOrder.id);
    expect(sellerOrders[0]?.groups[0]?.sellerId).toBe(mockSellerId);
  });

  it('allows order cancellation and updates status and timeline', async () => {
    const cart = [{ listingId: 'listing-1', sellerId: mockSellerId }];
    const delivery = [{ sellerId: mockSellerId, mode: 'courier' as const }];

    const placedOrder = await orders.placeOrder({
      cart,
      delivery,
      payment: 'cod',
    });

    const cancelled = await orders.cancel(placedOrder.id);
    expect(cancelled.status).toBe('cancelled');

    const fetched = await orders.get(placedOrder.id);
    expect(fetched.status).toBe('cancelled');
  });
});
