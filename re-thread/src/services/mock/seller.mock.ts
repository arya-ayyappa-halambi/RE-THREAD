import { AppError } from '@/shared/types';
import type { SellerContract, SellerDashboard, EarningsSummary, ReturnDecision } from '../contracts/seller.contract';
import type { SellerProfile, Listing, Order, RentalBooking } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';

function getSellerContext() {
  const session = db.get<string>('session');
  if (!session) return null;
  const sellers = db.get<SellerProfile[]>('sellers') ?? [];
  const seller = sellers.find((s) => s.userId === session || s.id === session);
  return { session, seller, sellerId: seller?.id ?? session };
}

function matchesSeller(listing: Listing, ctx: { session: string; seller?: SellerProfile; sellerId: string }) {
  if (listing.sellerId === ctx.sellerId) return true;
  if (listing.sellerId === ctx.session) return true;
  if (ctx.seller && (listing.sellerId === ctx.seller.id || listing.sellerId === ctx.seller.userId)) return true;
  return false;
}

export const sellerMock: SellerContract = {
  async dashboard(): Promise<SellerDashboard> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx) throw new AppError('not-authenticated', 'Must be signed in.');

    const listings = db.get<Listing[]>('listings') ?? [];
    const myListings = listings.filter((l) => matchesSeller(l, ctx));
    const orders = await this.orders();
    const rentals = await this.rentalsCalendar();

    const activeListings = myListings.filter((l) => l.status === 'live').length;
    const activeRentals = rentals.filter((r) => r.status === 'active' || r.status === 'confirmed').length;
    const totalEarnings = orders.reduce((sum, o) => {
      const myItems = o.groups.filter((g) => g.sellerId === ctx.sellerId);
      return sum + myItems.length * 850;
    }, 0);

    const attentionItems: SellerDashboard['attentionItems'] = [];
    if (rentals.some((r) => r.qc.length === 0)) {
      attentionItems.push({ type: 'rental-qc-due', refId: 'rental-qc', message: 'Pre-delivery inspection pending for 1 rental booking.' });
    }
    if (myListings.some((l) => l.status === 'flagged')) {
      attentionItems.push({ type: 'ai-flagged', refId: 'flagged-item', message: '1 listing flagged during AI quality inspection.' });
    }

    return {
      totalSales: orders.length + (ctx.seller?.salesCount ?? 0),
      activeListings,
      activeRentals,
      totalEarnings,
      ratingAvg: ctx.seller?.ratingAvg ?? 5.0,
      recentOrders: orders.slice(0, 5),
      attentionItems,
    };
  },

  async listings(): Promise<Listing[]> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx) throw new AppError('not-authenticated', 'Must be signed in.');
    const listings = db.get<Listing[]>('listings') ?? [];
    return listings.filter((l) => matchesSeller(l, ctx));
  },

  async orders(): Promise<Order[]> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx) throw new AppError('not-authenticated', 'Must be signed in.');
    const orders = db.get<Order[]>('orders') ?? [];
    return orders.filter((o) =>
      o.groups.some((g) => g.sellerId === ctx.sellerId || g.sellerId === ctx.session),
    );
  },

  async updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
    await simulateLatency();
    const orders = db.get<Order[]>('orders') ?? [];
    const idx = orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new AppError('not-found', `Order ${orderId} not found.`);
    const order = orders[idx]!;
    const now = new Date().toISOString();
    const updated: Order = {
      ...order,
      status,
      timeline: [...order.timeline, { status, at: now }],
    };
    orders[idx] = updated;
    db.set('orders', orders);
    return updated;
  },

  async rentalsCalendar(): Promise<RentalBooking[]> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx) throw new AppError('not-authenticated', 'Must be signed in.');
    const rentals = db.get<RentalBooking[]>('rentals') ?? [];
    return rentals.filter((r) => r.sellerId === ctx.sellerId || r.sellerId === ctx.session);
  },

  async returnsQueue(): Promise<{ orderId: string; listingId: string; reason: string; requestedAt: string }[]> {
    await simulateLatency();
    const returns = db.get<{ orderId: string; listingId: string; reason: string; requestedAt: string }[]>('seller_returns');
    return returns ?? [
      { orderId: 'ord-ret-101', listingId: 'list-zara-top', reason: 'Size too tight around shoulders', requestedAt: '2026-02-18T10:00:00.000Z' },
    ];
  },

  async decideReturn(orderId: string, _decision: ReturnDecision): Promise<void> {
    await simulateLatency();
    const queue = await this.returnsQueue();
    db.set('seller_returns', queue.filter((q) => q.orderId !== orderId));
  },

  async earnings(): Promise<EarningsSummary> {
    await simulateLatency();
    return {
      totalPayout: 24500,
      pendingPayout: 3200,
      feeBreakdown: [
        { label: 'Sale Platform Fee (with Returns: 8%)', amount: 960 },
        { label: 'Standard Sale Fee (no returns: 12%)', amount: 1440 },
        { label: 'Rental Platform Fee (15%)', amount: 1350 },
      ],
      statement: [
        { date: '2026-02-15', description: 'Payout - Orders #RT-9821, #RT-9844', amount: 4800 },
        { date: '2026-02-01', description: 'Payout - Rental Sabyasachi Lehenga', amount: 5100 },
      ],
    };
  },

  async getProfile(id: string): Promise<SellerProfile> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const seller = sellers.find((s) => s.id === id || s.userId === id);
    if (!seller) throw new AppError('not-found', `Seller ${id} not found.`);
    return seller;
  },

  async updateStore(data: Partial<NonNullable<SellerProfile['store']>>): Promise<SellerProfile> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx || !ctx.seller) throw new AppError('not-authenticated', 'Seller profile required.');
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const idx = sellers.findIndex((s) => s.id === ctx.sellerId);
    const updated = {
      ...ctx.seller,
      store: {
        address: data.address ?? ctx.seller.store?.address ?? '12th Main, Indiranagar, Bengaluru',
        gstin: data.gstin ?? ctx.seller.store?.gstin ?? '29AABCU9603R1ZM',
        licenseNo: data.licenseNo ?? ctx.seller.store?.licenseNo ?? 'KA-BLR-2024-8841',
        reachKm: data.reachKm ?? 10,
        reachLocalities: data.reachLocalities ?? ['Indiranagar', 'Koramangala'],
        hours: data.hours ?? '10:00 AM - 8:00 PM',
        docs: data.docs ?? [],
      },
    };
    sellers[idx] = updated;
    db.set('sellers', sellers);
    return updated;
  },

  async applyForVerification(): Promise<void> {
    await simulateLatency();
    const ctx = getSellerContext();
    if (!ctx || !ctx.seller) throw new AppError('not-authenticated', 'Seller profile required.');
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const idx = sellers.findIndex((s) => s.id === ctx.sellerId);
    sellers[idx] = { ...ctx.seller, verification: { status: 'pending' } };
    db.set('sellers', sellers);
  },

  async topSellers(): Promise<SellerProfile[]> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    return [...sellers]
      .sort((a, b) => b.ratingAvg * b.salesCount - a.ratingAvg * a.salesCount)
      .slice(0, 6);
  },
};
