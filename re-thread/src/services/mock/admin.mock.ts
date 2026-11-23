import { AppError } from '@/shared/types';
import type {
  AdminContract,
  AdminStats,
  VerificationDecision,
  ListingDecision,
  ComplaintResolution,
} from '../contracts/admin.contract';
import type { SellerProfile, Listing, Ticket } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';

export const adminMock: AdminContract = {
  async stats(): Promise<AdminStats> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const listings = db.get<Listing[]>('listings') ?? [];
    const tickets = db.get<Ticket[]>('tickets') ?? [];

    const pendingVerifications = sellers.filter((s) => s.verification.status === 'pending').length;
    const flagged = listings.filter((l) => l.status === 'flagged' || l.status === 'pending-ai').length;
    const openComplaints = tickets.filter((t) => t.status === 'open' || t.status === 'escalated').length;

    return {
      pendingVerifications,
      flaggedListings: flagged,
      openComplaints,
    };
  },

  async verificationQueue(): Promise<SellerProfile[]> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    return sellers.filter((s) => s.verification.status === 'pending');
  },

  async decideVerification(sellerId: string, decision: VerificationDecision): Promise<SellerProfile> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const idx = sellers.findIndex((s) => s.id === sellerId);
    if (idx === -1) throw new AppError('not-found', `Seller ${sellerId} not found.`);

    const current = sellers[idx]!;
    const updated: SellerProfile = {
      ...current,
      verification: {
        status: decision.approved ? 'admin' : 'rejected',
        note: decision.note ?? (decision.approved ? 'Store verified by admin inspection.' : 'Verification rejected.'),
      },
      boosted: decision.approved,
    };

    sellers[idx] = updated;
    db.set('sellers', sellers);
    return updated;
  },

  async flaggedListings(): Promise<Listing[]> {
    await simulateLatency();
    const listings = db.get<Listing[]>('listings') ?? [];
    return listings.filter((l) => l.status === 'flagged' || l.status === 'pending-ai');
  },

  async decideListing(listingId: string, decision: ListingDecision): Promise<Listing> {
    await simulateLatency();
    const listings = db.get<Listing[]>('listings') ?? [];
    const idx = listings.findIndex((l) => l.id === listingId);
    if (idx === -1) throw new AppError('not-found', `Listing ${listingId} not found.`);

    const current = listings[idx]!;
    const updated: Listing = {
      ...current,
      status: decision.approved ? 'live' : 'paused',
    };

    listings[idx] = updated;
    db.set('listings', listings);
    return updated;
  },

  async complaints(): Promise<Ticket[]> {
    await simulateLatency();
    const tickets = db.get<Ticket[]>('tickets') ?? [];
    return tickets.filter((t) => t.status === 'escalated' || t.status === 'open');
  },

  async resolveComplaint(ticketId: string, resolution: ComplaintResolution): Promise<Ticket> {
    await simulateLatency();
    const tickets = db.get<Ticket[]>('tickets') ?? [];
    const idx = tickets.findIndex((t) => t.id === ticketId);
    if (idx === -1) throw new AppError('not-found', `Ticket ${ticketId} not found.`);

    const current = tickets[idx]!;
    const now = new Date().toISOString();
    const updated: Ticket = {
      ...current,
      status: 'resolved',
      messages: [
        ...current.messages,
        {
          from: 'admin',
          text: `Arbitration Resolution: ${resolution.decision}. ${resolution.note ?? ''}`.trim(),
          at: now,
        },
      ],
    };

    tickets[idx] = updated;
    db.set('tickets', tickets);
    return updated;
  },
};
