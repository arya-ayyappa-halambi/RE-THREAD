import { AppError } from '@/shared/types';
import type {
  SellerContract,
  SellerDashboard,
  EarningsSummary,
  ReturnDecision,
  ReturnQueueItem,
  StatementItem,
  StatementProductItem,
} from '../contracts/seller.contract';
import type { SellerProfile, Listing, Order, RentalBooking, Ticket } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';
import {
  PLATFORM_FEE_SALE_NO_RETURNS,
  PLATFORM_FEE_SALE_WITH_RETURNS,
  PLATFORM_FEE_RENTAL,
} from '@/config/constants';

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

  async returnsQueue(): Promise<ReturnQueueItem[]> {
    await simulateLatency();
    const returns = db.get<ReturnQueueItem[]>('seller_returns');
    return returns ?? [
      { orderId: 'ord-ret-101', listingId: 'list-zara-top', reason: 'Size too tight around shoulders', requestedAt: '2026-02-18T10:00:00.000Z', photos: [] },
    ];
  },

  async decideReturn(orderId: string, decision: ReturnDecision): Promise<void> {
    await simulateLatency();
    const queue = await this.returnsQueue();
    db.set('seller_returns', queue.filter((q) => q.orderId !== orderId));

    // Also update any matching ticket in database
    const tickets = db.get<Ticket[]>('tickets') ?? [];
    const updatedTickets = tickets.map((t) => {
      if (t.orderId === orderId) {
        return {
          ...t,
          status: (decision.approved ? 'resolved' : 'seller-responded') as Ticket['status'],
          returnRequest: t.returnRequest
            ? { ...t.returnRequest, status: (decision.approved ? 'approved' : 'rejected') as any }
            : undefined,
          messages: [
            ...t.messages,
            {
              from: 'seller' as const,
              text: `Seller Decision: ${decision.approved ? 'Approved' : 'Declined'} - ${decision.reason ?? ''}`,
              at: new Date().toISOString(),
            },
          ],
        };
      }
      return t;
    });
    db.set('tickets', updatedTickets);
  },

  async earnings(): Promise<EarningsSummary> {
    await simulateLatency();
    const ctx = getSellerContext();
    const allOrders = db.get<Order[]>('orders') ?? [];
    const allListings = db.get<Listing[]>('listings') ?? [];

    // Filter orders belonging to this seller
    const sellerOrders = allOrders.filter((o) =>
      o.groups.some((g) => !ctx || g.sellerId === ctx.sellerId || g.sellerId === ctx.session)
    );

    // Eligible orders: Dispatched ('shipped') or Completed ('delivered')
    const activePayoutOrders = sellerOrders.filter(
      (o) => o.status === 'shipped' || o.status === 'delivered'
    );

    // Dynamic fee aggregators
    let extraFee8 = 0;
    let extraFee12 = 0;
    let extraFee15 = 0;
    let liveDeliveredPayout = 0;
    let liveDispatchedPayout = 0;

    const dynamicStatements: StatementItem[] = [];

    // Process each dispatched or completed order
    activePayoutOrders.forEach((order) => {
      const myGroups = order.groups.filter(
        (g) => !ctx || g.sellerId === ctx.sellerId || g.sellerId === ctx.session
      );
      const myListingIds = myGroups.flatMap((g) => g.listingIds);

      const items: StatementProductItem[] = myListingIds.map((listingId) => {
        const listing = allListings.find((l) => l.id === listingId);
        const price = listing ? listing.price : Math.round(order.pricing.items / (myListingIds.length || 1));
        const kind = listing?.kind ?? 'sale';
        const returnsEnabled = listing?.returnPolicy?.enabled ?? true;

        const feeRate =
          kind === 'rent'
            ? PLATFORM_FEE_RENTAL
            : returnsEnabled
            ? PLATFORM_FEE_SALE_WITH_RETURNS
            : PLATFORM_FEE_SALE_NO_RETURNS;

        const feeAmount = Math.round(price * feeRate);
        const netPayout = price - feeAmount;

        if (kind === 'rent') {
          extraFee15 += feeAmount;
        } else if (returnsEnabled) {
          extraFee8 += feeAmount;
        } else {
          extraFee12 += feeAmount;
        }

        return {
          listingId,
          title: listing?.title ?? `Listing #${listingId.slice(0, 8)}`,
          images: listing?.images ?? [],
          brand: listing?.brand ?? 'RE-Thread Verified',
          size: listing?.size ?? 'M',
          condition: listing?.condition ?? 'like-new',
          code: listing?.code,
          kind,
          price,
          feeRate,
          feeAmount,
          netPayout,
        };
      });

      const orderGross = items.reduce((s, it) => s + it.price, 0);
      const orderFee = items.reduce((s, it) => s + it.feeAmount, 0);
      const orderNet = items.reduce((s, it) => s + it.netPayout, 0);

      const isDelivered = order.status === 'delivered';
      if (isDelivered) {
        liveDeliveredPayout += orderNet;
      } else {
        liveDispatchedPayout += orderNet;
      }

      dynamicStatements.push({
        id: `stmt-${order.id}`,
        orderId: order.id,
        orderCode: order.code ?? order.id,
        date: order.createdAt ? (order.createdAt.split('T')[0] ?? '2026-02-28') : '2026-02-28',
        description: isDelivered
          ? `Settled Payout - Order #${order.code ?? order.id}`
          : `Dispatched In-Transit - Order #${order.code ?? order.id}`,
        amount: orderNet,
        grossAmount: orderGross,
        platformFee: orderFee,
        status: isDelivered ? 'settled' : 'dispatched',
        items,
      });
    });

    // Base historical statements with enriched product details
    const baseStatements: StatementItem[] = [
      {
        id: 'stmt-hist-1',
        date: '2026-02-15',
        description: 'Payout - Orders #RT-9821, #RT-9844',
        amount: 4800,
        grossAmount: 5217,
        platformFee: 417,
        status: 'settled',
        items: [
          {
            listingId: 'listing-s-2',
            title: 'Zara Silk Slip Dress with Lace Trim',
            brand: 'Zara',
            size: 'S',
            condition: 'like-new',
            code: 'RT-9821',
            kind: 'sale',
            price: 2600,
            feeRate: 0.08,
            feeAmount: 208,
            netPayout: 2392,
            images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=700&h=933&q=85'],
          },
          {
            listingId: 'listing-s-3',
            title: 'FabIndia Chanderi Hand-Block Print Kurta',
            brand: 'FabIndia',
            size: 'M',
            condition: 'gently-used',
            code: 'RT-9844',
            kind: 'sale',
            price: 2617,
            feeRate: 0.08,
            feeAmount: 209,
            netPayout: 2408,
            images: ['https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=700&h=933&q=85'],
          },
        ],
      },
      {
        id: 'stmt-hist-2',
        date: '2026-02-01',
        description: 'Payout - Rental Sabyasachi Lehenga',
        amount: 5100,
        grossAmount: 6000,
        platformFee: 900,
        status: 'settled',
        items: [
          {
            listingId: 'listing-s-5',
            title: 'Sabyasachi Heritage Banarasi Floral Brocade Lehenga',
            brand: 'Sabyasachi',
            size: 'M',
            condition: 'like-new',
            code: 'RT-2026-092',
            kind: 'rent',
            price: 6000,
            feeRate: 0.15,
            feeAmount: 900,
            netPayout: 5100,
            images: ['https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=700&h=933&q=85'],
          },
        ],
      },
    ];

    // Combine live statements (newest first) and historical statements
    const allStatements = [...dynamicStatements, ...baseStatements];

    // Arithmetic consistency:
    const totalPayout = 24500 + liveDeliveredPayout;
    const pendingPayout = 3200 + liveDispatchedPayout;

    return {
      totalPayout,
      pendingPayout,
      feeBreakdown: [
        { label: 'Sale Platform Fee (with Returns: 8%)', amount: 960 + extraFee8 },
        { label: 'Standard Sale Fee (no returns: 12%)', amount: 1440 + extraFee12 },
        { label: 'Rental Platform Fee (15%)', amount: 1350 + extraFee15 },
      ],
      statement: allStatements,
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
