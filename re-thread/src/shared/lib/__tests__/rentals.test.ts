import { describe, it, expect, beforeEach, beforeAll } from 'vitest';
import { rentals, db } from '@/services';
import type { Listing } from '@/shared/types';

class MockStorage {
  private store: Record<string, string> = {};
  getItem(k: string) { return this.store[k] ?? null; }
  setItem(k: string, v: string) { this.store[k] = v; }
  removeItem(k: string) { delete this.store[k]; }
  clear() { this.store = {}; }
  get length() { return Object.keys(this.store).length; }
  key(i: number) { return Object.keys(this.store)[i] ?? null; }
}

describe('Phase 7: Rentals Acceptance Criteria', () => {
  const mockListingId = 'listing-rent-1';
  const mockRenterId = 'user-aarav';
  const mockSellerId = 'seller-kavya';

  const mockRentalListing: Listing = {
    id: mockListingId,
    code: 'RT-RENT-001',
    kind: 'rent',
    title: 'Sabyasachi Bridal Lehenga',
    description: 'Embroidered silk lehenga for weddings and gala events.',
    category: 'women',
    type: 'lehenga',
    tags: ['bridal', 'luxury'],
    brand: 'Sabyasachi',
    size: 'M',
    condition: 'like-new',
    fabric: 'Velvet Silk',
    color: 'Crimson',
    mrp: 120000,
    price: 6000,
    status: 'live',
    images: ['/mock/lehenga.jpg'],
    locality: 'Indiranagar',
    occasions: ['wedding'],
    popularity: 95,
    rental: {
      tiers: [
        { days: 3, price: 6000 },
        { days: 5, price: 9000 },
        { days: 7, price: 12000 },
      ],
      securityDeposit: 15000,
      lateFeePerDay: 500,
      ironedConfirmed: true,
      cleanedConfirmed: true,
      deliveryModes: ['courier', 'meetup'],
    },
    returnPolicy: { enabled: false, windowDays: 0 },
    createdAt: '2026-01-01T00:00:00.000Z',
    sellerId: mockSellerId,
  };

  beforeAll(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: new MockStorage(),
      writable: true,
    });
  });

  beforeEach(() => {
    db.set('session', mockRenterId);
    db.set('listings', [mockRentalListing]);
    db.set('rentals', []);
  });

  it('calculates rental quote with tier price, courier fee, and refundable deposit', async () => {
    const quote = await rentals.quote(mockListingId, '2026-06-01', 5, 'courier');
    expect(quote.pricing.items).toBe(9000);
    expect(quote.pricing.courier).toBe(70);
    expect(quote.pricing.deposit).toBe(15000);
    expect(quote.pricing.total).toBe(24070);
  });

  it('booking blocks taken dates and prevents overlapping reservations', async () => {
    // Book from 2026-07-10 for 3 days (blocked dates: 10, 11, 12)
    const booking = await rentals.book({
      listingId: mockListingId,
      startDate: '2026-07-10',
      tierDays: 3,
      delivery: 'courier',
    });
    expect(booking.status).toBe('confirmed');

    // getAvailability must include the blocked dates
    const blocked = await rentals.getAvailability(mockListingId);
    expect(blocked).toContain('2026-07-10');
    expect(blocked).toContain('2026-07-11');
    expect(blocked).toContain('2026-07-12');

    // Attempting overlapping booking must throw
    await expect(
      rentals.book({
        listingId: mockListingId,
        startDate: '2026-07-11',
        tierDays: 3,
        delivery: 'meetup',
      })
    ).rejects.toThrow();
  });

  it('advancing time past end date creates an accruing late fee', async () => {
    // Create an old booking that ended in the past
    const pastStart = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    const pastEnd = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();

    db.set('rentals', [
      {
        id: 'rental-overdue-1',
        listingId: mockListingId,
        renterId: mockRenterId,
        sellerId: mockSellerId,
        startDate: pastStart,
        endDate: pastEnd,
        tierDays: 5,
        delivery: 'courier',
        rent: 9000,
        deposit: 15000,
        courier: 70,
        status: 'active',
        qc: [],
        dues: [],
      },
    ]);

    const booking = await rentals.get('rental-overdue-1');
    expect(booking.status).toBe('overdue');
    expect(booking.dues.length).toBeGreaterThan(0);
    const lateFee = booking.dues.find((d) => d.kind === 'late-fee');
    expect(lateFee?.paid).toBe(false);
    expect(lateFee?.amount).toBeGreaterThanOrEqual(2000); // at least 4-5 days * 500
  });

  it('allows paying outstanding dues', async () => {
    db.set('rentals', [
      {
        id: 'rental-dues-test',
        listingId: mockListingId,
        renterId: mockRenterId,
        sellerId: mockSellerId,
        startDate: '2026-01-01',
        endDate: '2026-01-05',
        tierDays: 5,
        delivery: 'courier',
        rent: 9000,
        deposit: 15000,
        courier: 70,
        status: 'overdue',
        qc: [],
        dues: [{ kind: 'late-fee', amount: 1500, paid: false, accruedAt: '2026-01-08' }],
      },
    ]);

    const updated = await rentals.payDues('rental-dues-test');
    expect(updated.dues.every((d) => d.paid)).toBe(true);
  });

  it('QC stages can be completed in order, advancing rental status', async () => {
    const booking = await rentals.book({
      listingId: mockListingId,
      startDate: '2026-09-01',
      tierDays: 3,
      delivery: 'courier',
    });

    const checklist = { ironed: true, clean: true, noDamage: true, sizeMatches: true };

    // Stage 1: pre-delivery
    const s1 = await rentals.submitQc(booking.id, 'pre-delivery', { photos: [], checklist });
    expect(s1.status).toBe('in-transit');
    expect(s1.qc[0]?.stage).toBe('pre-delivery');
    expect(s1.qc[0]?.doneBy).toBe('seller');

    // Stage 2: post-delivery
    const s2 = await rentals.submitQc(booking.id, 'post-delivery', { photos: [], checklist });
    expect(s2.status).toBe('active');
    expect(s2.qc[1]?.stage).toBe('post-delivery');
    expect(s2.qc[1]?.doneBy).toBe('renter');

    // Stage 3: pre-pickup
    const s3 = await rentals.submitQc(booking.id, 'pre-pickup', { photos: [], checklist });
    expect(s3.status).toBe('picked-up');
    expect(s3.qc[2]?.stage).toBe('pre-pickup');

    // Stage 4: post-pickup
    const s4 = await rentals.submitQc(booking.id, 'post-pickup', { photos: [], checklist });
    expect(s4.status).toBe('closed');
    expect(s4.qc[3]?.stage).toBe('post-pickup');
    expect(s4.qc.length).toBe(4);
  });
});
