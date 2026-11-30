import { AppError } from '@/shared/types';
import type {
  AdminContract,
  AdminStats,
  VerificationDecision,
  ListingDecision,
  ComplaintResolution,
} from '../contracts/admin.contract';
import type { SellerProfile, Listing, Ticket, User } from '@/shared/types';
import { simulateLatency } from './latency';
import { db } from './db';

export const adminMock: AdminContract = {
  async stats(): Promise<AdminStats> {
    await simulateLatency();
    const sellers = db.get<SellerProfile[]>('sellers') ?? [];
    const listings = db.get<Listing[]>('listings') ?? [];
    const tickets = db.get<Ticket[]>('tickets') ?? [];
    const users = db.get<User[]>('users') ?? [];

    const pendingVerifications = sellers.filter((s) => s.verification.status === 'pending').length;
    const flagged = listings.filter((l) => l.status === 'flagged' || l.status === 'pending-ai').length;
    const openComplaints = tickets.filter((t) => t.status === 'open' || t.status === 'escalated').length;

    return {
      pendingVerifications,
      flaggedListings: flagged,
      openComplaints,
      totalUsers: users.length,
    };
  },

  async listUsers(filters?: { query?: string; role?: string; status?: string }): Promise<User[]> {
    await simulateLatency();
    let users = db.get<User[]>('users') ?? [];

    if (filters?.query) {
      const q = filters.query.toLowerCase();
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.locality && u.locality.toLowerCase().includes(q))
      );
    }

    if (filters?.role && filters.role !== 'all') {
      if (filters.role === 'seller') {
        users = users.filter((u) => Boolean(u.sellerProfileId));
      } else if (filters.role === 'admin') {
        users = users.filter((u) => u.role === 'admin');
      } else if (filters.role === 'buyer') {
        users = users.filter((u) => u.role === 'user' && !u.sellerProfileId);
      }
    }

    if (filters?.status && filters.status !== 'all') {
      users = users.filter((u) => (u.status ?? 'active') === filters.status);
    }

    return users;
  },

  async updateUserRole(userId: string, role: 'user' | 'admin'): Promise<User> {
    await simulateLatency();
    const users = db.get<User[]>('users') ?? [];
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new AppError('not-found', `User ${userId} not found.`);

    const updated: User = { ...users[idx]!, role };
    users[idx] = updated;
    db.set('users', users);
    return updated;
  },

  async toggleUserStatus(userId: string): Promise<User> {
    await simulateLatency();
    const users = db.get<User[]>('users') ?? [];
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new AppError('not-found', `User ${userId} not found.`);

    const currentStatus = users[idx]!.status ?? 'active';
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    const updated: User = { ...users[idx]!, status: newStatus };
    users[idx] = updated;
    db.set('users', users);
    return updated;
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
    const deleted = new Set<string>(db.get<string[]>('deleted_listings') ?? []);
    const listings = db.get<Listing[]>('listings') ?? [];
    return listings.filter((l) => !deleted.has(l.id) && (l.status === 'flagged' || l.status === 'pending-ai'));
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
